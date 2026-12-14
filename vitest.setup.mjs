import 'next/dist/server/node-environment-baseline.js';
import { IncrementalCache } from 'next/dist/server/lib/incremental-cache/index.js';

globalThis.__incrementalCache = new IncrementalCache({
  dev: true,
  requestHeaders: {},
  previewProps: { previewModeId: 'vitest' }
});
