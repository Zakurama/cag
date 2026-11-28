// Payload refuses to start without a secret; tests never touch the real database or SMTP.
process.env.PAYLOAD_SECRET ??= 'test-secret';
// Reminders are scheduled in server-local time; production runs in a UTC container.
process.env.TZ = 'UTC';
