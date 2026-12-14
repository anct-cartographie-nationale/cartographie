export const meta = {
  name: 'review-increment',
  description:
    "Revue de conventions d'un incrément avant commit : convention-reviewer, puis vérification adversariale de ses constats pour écarter les faux positifs.",
  whenToUse:
    "Avant de committer un incrément, pour une revue fiabilisée. Args facultatif : { scope } (ex. 'origin/main...HEAD' ; par défaut, les changements non commités).",
  phases: [
    { title: 'Revue', detail: 'convention-reviewer sur le diff' },
    { title: 'Vérification', detail: 'contre-lecture adversariale des constats BLOCKER et WARN' }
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
          id: { type: 'string', description: 'ID de règle, ex. AR-6, DM-4' },
          severity: { type: 'string', enum: ['BLOCKER', 'WARN', 'INFO'] },
          target: { type: 'string', description: 'path:line ou path/' },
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

const scope = args && args.scope ? args.scope : 'les changements non commités (worktree et index)'

phase('Revue')
const revue = await agent(
  `Relis le périmètre suivant et rends tes constats au format structuré : ${scope}. ` +
    'Applique ta procédure : lis le référentiel, détecte, confirme en lisant, exclus strictement le §7.',
  { agentType: 'convention-reviewer', schema: CONSTATS, label: 'revue', phase: 'Revue' }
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
  `#${constat.index} — règle ${constat.id} (${constat.severity}) — cible ${constat.target} — constat : « ${constat.finding} »`

phase('Vérification')
const verifies = await parallel(
  lots.map((lot, numero) => () =>
    agent(
      'Contre-lecture adversariale de violations présumées des conventions du dépôt ' +
        '(référentiel : .claude/conventions/feature-architecture.md).\n' +
        'Pour chaque constat ci-dessous, lis la cible réelle et le texte de la règle citée, puis dis si la ' +
        'violation est RÉELLE. Réponds real:false pour un faux positif, un choix assumé du §7, une exception ' +
        "listée dans .alint.yml ou .dependency-cruiser/, une règle marquée « outil » que l'outil ne signale pas, " +
        'ou un point hors du périmètre. En cas de doute, real:false. Un verdict par constat, avec son index.\n\n' +
        lot.map(decrire).join('\n'),
      { schema: VERDICTS, label: `verification:${numero + 1}`, phase: 'Vérification' }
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
  log(`${nonVerifies.length} constat(s) sans verdict : gardés comme non vérifiés`)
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
