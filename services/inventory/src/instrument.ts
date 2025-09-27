import * as Sentry from '@sentry/nestjs';

const isProduction = process.env.NODE_ENV === 'production';
const isStaging = process.env.NODE_ENV === 'staging';

Sentry.init({
  dsn: process.env.SENTRY_DSN,
  environment: process.env.NODE_ENV,
  enabled: isProduction || isStaging,
  tracesSampleRate: isProduction ? 0.1 : 1.0,
});
