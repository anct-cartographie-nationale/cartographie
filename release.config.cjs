module.exports = {
  branches: ['main'],
  plugins: [
    '@semantic-release/commit-analyzer',
    '@semantic-release/release-notes-generator',
    '@semantic-release/changelog',
    [
      '@semantic-release/exec',
      {
        prepareCmd: 'node scripts/update-doc-version.js ${nextRelease.version}'
      }
    ],
    [
      '@semantic-release/npm',
      {
        npmPublish: true
      }
    ],
    [
      '@semantic-release/exec',
      {
        prepareCmd: 'bash scripts/commit-de-release.sh ${nextRelease.version}'
      }
    ],
    '@semantic-release/github'
  ]
};
