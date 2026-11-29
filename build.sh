#!/bin/bash
set -euo pipefail

# Build the standalone server locally (the same output the Docker image ships).
# The build needs no database: pages are prerendered without data and the catalogue is read
# at request time. Point DATABASE_URI at a database when running .next/standalone/server.js.

npm run build
cp -r public .next/standalone/
cp -r .next/static .next/standalone/.next/
