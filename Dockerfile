# To use this Dockerfile, you have to set `output: 'standalone'` in your next.config.mjs file.
# From https://github.com/vercel/next.js/blob/canary/examples/with-docker/Dockerfile

# Current Node.js 24 release (Payload 3.94 needs >= 24.22.3). Only its binary is used: the
# official build runs on any glibc >= 2.28.
FROM node:24-trixie-slim AS node-runtime

# Debian 11 (bullseye) on purpose: the production server runs a Docker Engine older than
# 20.10.10, whose seccomp profile rejects the clone3 syscall that glibc >= 2.34 (bookworm,
# trixie) uses to start threads, and Node aborts at startup (uv_thread_create). Bullseye's
# glibc 2.31 doesn't use clone3. Its node:24 image stopped at 24.20, hence the binary copy.
# Move back to a current Debian once the server's Docker is upgraded.
FROM node:24-bullseye-slim AS base
COPY --from=node-runtime /usr/local/bin/node /usr/local/bin/node

# Install dependencies only when needed
FROM base AS deps
# Check https://github.com/nodejs/docker-node/tree/b4117f9333da4138b03a546ec926ef50a31506c3#nodealpine to understand why libc6-compat might be needed.
WORKDIR /app

# Install dependencies based on the preferred package manager
COPY package.json .npmrc* yarn.lock* package-lock.json* pnpm-lock.yaml* ./
RUN \
  if [ -f yarn.lock ]; then yarn --frozen-lockfile; \
  elif [ -f package-lock.json ]; then npm ci; \
  elif [ -f pnpm-lock.yaml ]; then corepack enable pnpm && pnpm i --frozen-lockfile; \
  else echo "Lockfile not found." && exit 1; \
  fi


# Rebuild the source code only when needed
FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .

# Next.js collects completely anonymous telemetry data about general usage.
# Learn more here: https://nextjs.org/telemetry
# Uncomment the following line in case you want to disable telemetry during the build.
ENV NEXT_TELEMETRY_DISABLED=1
ENV DATABASE_URI="file:./cag.db"
# Do not use this secret in production, generate a new one using e.g. `openssl rand -hex 16` taking only the 24 first characters.
ENV PAYLOAD_SECRET="f01ad327b5c194ee11322b71"

RUN \
  if [ -f yarn.lock ]; then yarn run build; \
  elif [ -f package-lock.json ]; then npm run build; \
  elif [ -f pnpm-lock.yaml ]; then corepack enable pnpm && pnpm run build; \
  else echo "Lockfile not found." && exit 1; \
  fi

# Production image, copy all the files and run next
FROM base AS runner
WORKDIR /app

ENV NODE_ENV=production
# Reminder emails are due at 9:00 local time (service/loans/constants.ts), so the server runs
# on the association's time zone. Node ships its own time-zone data: no tzdata package needed.
ENV TZ=Europe/Paris
# Uncomment the following line in case you want to disable telemetry during runtime.
ENV NEXT_TELEMETRY_DISABLED=1
ENV DATABASE_URI="file:./cag.db"

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

# Remove this line if you do not have this folder
COPY --from=builder /app/public ./public

# Set the correct permission for prerender cache
RUN mkdir .next
RUN chown nextjs:nodejs .next

# Automatically leverage output traces to reduce image size
# https://nextjs.org/docs/advanced-features/output-file-tracing
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

RUN chmod 777 .next
RUN chmod 777 /app

USER nextjs

EXPOSE 3000

ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

# server.js is created by next build from the standalone output
# https://nextjs.org/docs/pages/api-reference/next-config-js/output
CMD [ "node", "server.js" ]
