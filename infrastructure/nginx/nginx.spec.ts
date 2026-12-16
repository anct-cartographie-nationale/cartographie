import { GenericContainer, getContainerRuntimeClient, type StartedTestContainer, Wait } from 'testcontainers';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

const environment = {
  HOSTNAME: '0.0.0.0',
  INCLUSION_NUMERIQUE_API_TOKEN: process.env.INCLUSION_NUMERIQUE_API_TOKEN ?? '',
  CACHE_RESET_TOKEN: process.env.CACHE_RESET_TOKEN ?? '',
  NEXT_PUBLIC_APP_NAME: process.env.NEXT_PUBLIC_APP_NAME ?? ''
};

const PORT = 8000;

const demarrer = (image: GenericContainer) =>
  image.withExposedPorts(PORT).withEnvironment(environment).withWaitStrategy(Wait.forHttp('/api/health', PORT)).start();

const codeDeSortie = async (container: StartedTestContainer): Promise<number> => {
  const { container: runtime } = await getContainerRuntimeClient();
  const { StatusCode } = await runtime.getById(container.getId()).wait();
  return StatusCode;
};

describe('Nginx reverse proxy', () => {
  let image: GenericContainer;
  let container: StartedTestContainer;
  let baseUrl: string;

  beforeAll(async () => {
    const dbipDate = new Date().toISOString().slice(0, 7);

    image = await GenericContainer.fromDockerfile('./', 'Dockerfile')
      .withBuildArgs({ DBIP_DATE: dbipDate })
      .build('cartographie-infra-test', { deleteOnExit: false });

    container = await demarrer(image);

    baseUrl = `http://${container.getHost()}:${container.getMappedPort(PORT)}`;
  });

  afterAll(async () => {
    await container?.stop();
  });

  describe('geo-restriction', () => {
    describe('pays autorisés', () => {
      it.each([
        { country: 'France', code: 'FR', ip: '193.252.19.3' },
        { country: 'Polynésie française', code: 'PF', ip: '202.3.224.1' },
        { country: 'Allemagne', code: 'DE', ip: '217.0.0.1' },
        { country: 'Andorre', code: 'AD', ip: '91.187.64.1' },
        { country: 'Belgique', code: 'BE', ip: '81.246.0.1' },
        { country: 'Espagne', code: 'ES', ip: '88.0.0.1' },
        { country: 'Italie', code: 'IT', ip: '79.0.0.1' },
        { country: 'Luxembourg', code: 'LU', ip: '158.64.0.1' },
        { country: 'Monaco', code: 'MC', ip: '88.209.64.1' },
        { country: 'Royaume-Uni', code: 'GB', ip: '86.0.0.1' },
        { country: 'Suisse', code: 'CH', ip: '178.195.0.1' },
        { country: 'États-Unis', code: 'US', ip: '8.8.8.8' },
        { country: 'Finlande', code: 'FI', ip: '91.152.0.1' }
      ])('autorise le trafic depuis $country ($code / $ip)', async ({ ip }) => {
        const response = await fetch(baseUrl, {
          headers: { 'X-Forwarded-For': ip }
        });

        expect(response.status).toBe(200);
      });

      // Les DOM-TOM (GP, MQ, GF, RE, YT, PM, NC, WF, BL, MF) utilisent
      // principalement des IP résolues comme FR par DB-IP Lite (ISP français).
      // Ils sont couverts par la whitelist FR.
    });

    describe('pays bloqués', () => {
      it.each([
        { country: 'Chine', code: 'CN', ip: '114.114.114.114' },
        { country: 'Russie', code: 'RU', ip: '77.88.8.8' },
        { country: 'Iran', code: 'IR', ip: '5.160.0.1' },
        { country: 'Brésil', code: 'BR', ip: '177.0.0.1' },
        { country: 'Inde', code: 'IN', ip: '49.44.0.1' },
        { country: 'Nigéria', code: 'NG', ip: '197.210.0.1' },
        { country: 'Viêt Nam', code: 'VN', ip: '14.160.0.1' },
        { country: 'Ukraine', code: 'UA', ip: '91.196.0.1' },
        { country: 'Pakistan', code: 'PK', ip: '39.32.0.1' },
        { country: 'Kazakhstan', code: 'KZ', ip: '95.56.0.1' },
        { country: 'Biélorussie', code: 'BY', ip: '93.84.0.1' }
      ])('bloque le trafic depuis $country ($code / $ip)', async ({ ip }) => {
        const response = await fetch(baseUrl, {
          headers: { 'X-Forwarded-For': ip }
        });

        expect(response.status).toBe(403);
      });
    });

    describe('anti-spoofing X-Forwarded-For', () => {
      it('bloque quand la dernière IP est dans un pays non autorisé', async () => {
        const response = await fetch(baseUrl, {
          headers: { 'X-Forwarded-For': '193.252.19.3, 114.114.114.114' }
        });

        expect(response.status).toBe(403);
      });

      it('autorise quand la dernière IP est dans un pays autorisé', async () => {
        const response = await fetch(baseUrl, {
          headers: { 'X-Forwarded-For': '114.114.114.114, 193.252.19.3' }
        });

        expect(response.status).toBe(200);
      });
    });
  });

  describe('privilèges', () => {
    it('ne fait tourner aucun processus en root', async () => {
      const { output } = await container.exec(['sh', '-c', 'ps -o user | tail -n +2 | sort -u']);

      expect(output.trim()).toBe('node');
    });

    it('ne laisse modifier ni l’application ni la configuration de CrowdSec', async () => {
      const { output } = await container.exec([
        'sh',
        '-c',
        'find /app /etc/crowdsec /etc/nginx -not -type l -not -path "/app/.next/cache*" \\( -user node -o -perm -o+w -o -group node -perm -g+w \\)'
      ]);

      expect(output.trim()).toBe('');
    });
  });

  describe('supervision', () => {
    it.each([
      { processus: 'crowdsec', pid: 'pidof crowdsec' },
      { processus: 'nginx', pid: 'cat /run/nginx/nginx.pid' },
      { processus: 'Next.js', pid: "ps -o pid,comm | awk '/next-server/ {print $1}'" }
    ])('arrête le conteneur en erreur quand $processus tombe', async ({ pid }) => {
      const surveille = await demarrer(image);
      const sortie = codeDeSortie(surveille);

      await surveille.exec(['sh', '-c', `kill -9 $(${pid})`]);

      await expect(sortie).resolves.toBe(1);
      await surveille.stop();
    });
  });

  describe('health check', () => {
    it('répond sans géo-restriction ni cache', async () => {
      const response = await fetch(`${baseUrl}/api/health`);

      expect(response.status).toBe(200);
      expect(response.headers.get('X-Cache-Status')).toBeNull();
    });
  });

  describe('cache', () => {
    it('retourne MISS puis HIT pour la même requête', async () => {
      const path = `/cache-test-${Date.now()}`;
      const headers = { 'X-Forwarded-For': '193.252.19.3' };

      const first = await fetch(`${baseUrl}${path}`, { headers });
      expect(first.headers.get('X-Cache-Status')).toBe('MISS');

      const second = await fetch(`${baseUrl}${path}`, { headers });
      expect(second.headers.get('X-Cache-Status')).toBe('HIT');
    });

    it('ne cache pas les requêtes bloquées par le géo-filter', async () => {
      const response = await fetch(baseUrl, {
        headers: { 'X-Forwarded-For': '114.114.114.114' }
      });

      expect(response.status).toBe(403);
      expect(response.headers.get('X-Cache-Status')).toBeNull();
    });

    it('crée des entrées cache distinctes par page', async () => {
      const headers = { 'X-Forwarded-For': '193.252.19.3' };

      const pageA = await fetch(`${baseUrl}/page-a-${Date.now()}`, { headers });
      expect(pageA.headers.get('X-Cache-Status')).toBe('MISS');

      const pageB = await fetch(`${baseUrl}/page-b-${Date.now()}`, { headers });
      expect(pageB.headers.get('X-Cache-Status')).toBe('MISS');
    });
  });

  describe('page 403 personnalisée', () => {
    it('affiche un message en français pour les requêtes bloquées', async () => {
      const response = await fetch(baseUrl, {
        headers: { 'X-Forwarded-For': '114.114.114.114' }
      });
      const body = await response.text();

      expect(body).toContain('lang="fr"');
      expect(body).toContain('Service non disponible depuis votre position');
      expect(body).toContain('territoire français');
    });
  });

  describe('compression', () => {
    it("compresse les réponses avec gzip quand le client l'accepte", async () => {
      const response = await fetch(baseUrl, {
        headers: {
          'X-Forwarded-For': '193.252.19.3',
          'Accept-Encoding': 'gzip'
        }
      });

      expect(response.headers.get('Content-Encoding')).toBe('gzip');
    });
  });

  describe('sécurité', () => {
    it('masque la version de Nginx dans le header Server', async () => {
      const response = await fetch(baseUrl, {
        headers: { 'X-Forwarded-For': '193.252.19.3' }
      });
      const server = response.headers.get('Server');

      expect(server).not.toMatch(/\d+\.\d+/);
    });

    it.each([
      { reponse: 'une page', chemin: '/', ip: '193.252.19.3', statut: 200 },
      { reponse: 'une page introuvable', chemin: '/adresse/inconnue/du/site/entier', ip: '193.252.19.3', statut: 404 },
      { reponse: 'un refus par pays', chemin: '/', ip: '114.114.114.114', statut: 403 },
      { reponse: 'l’état de santé', chemin: '/api/health', ip: '193.252.19.3', statut: 200 }
    ])('pose les en-têtes de sécurité sur $reponse', async ({ chemin, ip, statut }) => {
      const response = await fetch(`${baseUrl}${chemin}`, { headers: { 'X-Forwarded-For': ip } });

      expect(response.status).toBe(statut);
      expect(Object.fromEntries(response.headers)).toMatchObject({
        'strict-transport-security': 'max-age=63072000',
        'x-content-type-options': 'nosniff',
        'referrer-policy': 'strict-origin-when-cross-origin',
        'permissions-policy': 'camera=(), microphone=(), payment=(), usb=(), geolocation=(self)'
      });
    });

    it('laisse les autres sites afficher la carte en iframe', async () => {
      const response = await fetch(`${baseUrl}/?integration=iframe`, { headers: { 'X-Forwarded-For': '193.252.19.3' } });

      expect(response.status).toBe(200);
      expect(response.headers.get('X-Frame-Options')).toBeNull();
      expect(response.headers.get('Content-Security-Policy') ?? '').not.toContain('frame-ancestors');
    });

    it('ne dit pas quel logiciel produit les pages', async () => {
      const response = await fetch(baseUrl, { headers: { 'X-Forwarded-For': '193.252.19.3' } });

      expect(response.headers.get('X-Powered-By')).toBeNull();
    });

    it('limite le débit à 10 req/s par IP (429 au-delà du burst)', async () => {
      const headers = { 'X-Forwarded-For': '193.252.19.3' };
      const requests = Array.from({ length: 50 }, () =>
        fetch(`${baseUrl}/rate-limit-${Date.now()}-${Math.random()}`, { headers }).then((r) => r.status)
      );

      const statuses = await Promise.all(requests);
      const tooManyRequests = statuses.filter((s) => s === 429);

      expect(tooManyRequests.length).toBeGreaterThan(0);
    });
  });

  describe('CrowdSec', () => {
    it('le LAPI est accessible dans le container', async () => {
      const result = await container.exec(['wget', '-qO-', 'http://127.0.0.1:8080/health']);

      expect(result.exitCode).toBe(0);
    });

    it('le bouncer est configuré', async () => {
      const result = await container.exec(['cat', '/etc/crowdsec/bouncers/crowdsec-openresty-bouncer.conf']);

      expect(result.output).toContain('ENABLED=true');
      expect(result.output).toContain('API_URL=http://127.0.0.1:8080');
    });
  });
});
