export const meta = {
  name: 'review-increment',
  description:
    'Conventions review of an increment before commit: convention-reviewer, then an adversarial check of its findings to rule out false positives.',
  whenToUse:
    "Before committing an increment, for a more reliable review. Optional args: { scope } (e.g. 'origin/main...HEAD'; by default, the uncommitted changes).",
  phases: [
    { title: 'Review', detail: 'convention-reviewer on the diff' },
    { title: 'Verification', detail: 'adversarial second reading of the BLOCKER and WARN findings' }
  ]
}

const CONSTATS = {
  type: 'object',
  additionalProperties: false,
  properties: {
    scope: { type: 'string' },
    findings: {
      type: 'array',
      items: {
        type: 'object',
        additionalProperties: false,
        properties: {
          id: { type: 'string', description: 'Rule ID, e.g. AR-6, DM-4' },
          severity: { type: 'string', enum: ['BLOCKER', 'WARN', 'INFO'] },
          target: { type: 'string', description: 'path:line or path/' },
          finding: { type: 'string' },
          fix: { type: 'string' }
        },
        required: ['id', 'severity', 'target', 'finding', 'fix']
      }
    }
  },
  required: ['findings']
}

const VERDICTS = {
  type: 'object',
  additionalProperties: false,
  properties: {
    verdicts: {
      type: 'array',
      items: {
        type: 'object',
        additionalProperties: false,
        properties: {
          index: { type: 'integer' },
          real: { type: 'boolean' },
          reason: { type: 'string' }
        },
        required: ['index', 'real', 'reason']
      }
    }
  },
  required: ['verdicts']
}

const TAILLE_DU_LOT = 8

const scope = args && args.scope ? args.scope : 'the uncommitted changes (worktree and index)'

phase('Review')
const revue = await agent(
  `Review the following scope and return your findings in the structured format: ${scope}. ` +
    'Apply your procedure: read the conventions reference, detect, confirm by reading, strictly exclude §7.',
  { agentType: 'convention-reviewer', schema: CONSTATS, label: 'review', phase: 'Review' }
)

const constats = (revue && revue.findings) || []
const aVerifier = constats.filter((constat) => constat.severity !== 'INFO')
const informations = constats.filter((constat) => constat.severity === 'INFO')

const lots = aVerifier.reduce(
  (acc, constat, index) =>
    index % TAILLE_DU_LOT === 0
      ? [...acc, [{ ...constat, index }]]
      : [...acc.slice(0, -1), [...acc[acc.length - 1], { ...constat, index }]],
  []
)

const decrire = (constat) =>
  `#${constat.index} — rule ${constat.id} (${constat.severity}) — target ${constat.target} — finding: "${constat.finding}"`

phase('Verification')
const verifies = await parallel(
  lots.map((lot, numero) => () =>
    agent(
      'Adversarial second reading of presumed violations of the repository conventions ' +
        '(conventions reference: .claude/conventions/feature-architecture.md).\n' +
        'For each finding below, read the actual target and the text of the cited rule, then say whether the ' +
        'violation is REAL. Answer real:false for a false positive, a deliberate choice from §7, an exception ' +
        'listed in .alint.yml or .dependency-cruiser/, a rule marked "tool" that the tool does not report, ' +
        'or a point outside the scope. When in doubt, real:false. One verdict per finding, with its index.\n\n' +
        lot.map(decrire).join('\n'),
      { schema: VERDICTS, label: `verification:${numero + 1}`, phase: 'Verification' }
    ).then((resultat) =>
      lot.map((constat) => ({
        ...constat,
        verdict: ((resultat && resultat.verdicts) || []).find((verdict) => verdict.index === constat.index)
      }))
    )
  )
)

const juges = verifies.filter(Boolean).flat()
const confirmes = juges.filter((constat) => constat.verdict && constat.verdict.real)
const ecartes = juges
  .filter((constat) => constat.verdict && !constat.verdict.real)
  .map((constat) => ({ id: constat.id, target: constat.target, reason: constat.verdict.reason }))
const nonVerifies = aVerifier.filter((_, index) => !juges.some((juge) => juge.index === index && juge.verdict))

if (nonVerifies.length > 0) {
  log(`${nonVerifies.length} finding(s) without a verdict: kept as unverified`)
}

return {
  scope: (revue && revue.scope) || scope,
  counts: {
    blocker: confirmes.filter((constat) => constat.severity === 'BLOCKER').length,
    warn: confirmes.filter((constat) => constat.severity === 'WARN').length,
    info: informations.length,
    ecartes: ecartes.length,
    nonVerifies: nonVerifies.length
  },
  confirmes,
  nonVerifies,
  informations,
  ecartes
}
