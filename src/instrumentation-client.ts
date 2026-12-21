import { config } from 'zod/v4/core';
import { register as registerErrorReporter } from '@/configuration/telemetry/error-reporter/client';
import { register as registerEventTracker } from '@/configuration/telemetry/event-tracker/register';

config({ jitless: true });
registerErrorReporter();
registerEventTracker();
