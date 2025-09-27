import * as Sentry from '@sentry/nestjs';

const isProduction = process.env.NODE_ENV === 'production';

Sentry.init({
  dsn: process.env.SENTRY_DSN,
  environment: process.env.NODE_ENV,
  enabled: true,
  tracesSampleRate: isProduction ? 0.1 : 1.0,
});
