export default {
  '*.{js,mjs,cjs,jsx,ts,mts,cts,tsx,css,svg}': 'biome check --write --no-errors-on-unmatched --files-ignore-unknown=true',
  '*.{md,json,xml,html,sh,yml,yaml}': 'biome format --write --no-errors-on-unmatched --files-ignore-unknown=true',
  'docs/decisions/*.md': () => 'pnpm --silent lint:adr'
};
