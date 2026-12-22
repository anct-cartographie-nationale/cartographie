export const dynamic = 'force-static';

export const GET = () =>
  new Response(`Contact: mailto:security@incubateur.anct.gouv.fr
Policy: https://github.com/anct-cartographie-nationale/cartographie/blob/main/SECURITY.md
Preferred-Languages: fr, en
Canonical: https://cartographie.societenumerique.gouv.fr/.well-known/security.txt
Expires: 2027-12-01T00:00:00.000Z
`);
