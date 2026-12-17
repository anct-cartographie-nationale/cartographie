'use client';

import { ButtonLink, Checkbox, Input } from '@arckit/daisyui/primitives';
import { type ReactNode, useId, useState } from 'react';
import { RiDownloadLine, RiExternalLinkLine, RiFileCopyLine } from 'react-icons/ri';
import { TrackerAction, TrackerCategory, trackEvent } from '@/configuration/telemetry/event-tracker';
import { ClipboardButton } from '@/libraries/ui/blocks';
import { ExternalLink, Tabs } from '@/libraries/ui/primitives';
import type { IntegrationUsage, Sortie, Vue } from '../../../../domain/integration-request';
import { buildIframeHtml } from '../../domain/iframe-html';
import { buildIntegrationUrl } from '../../domain/integration-url';
import type { Territoire } from '../../domain/territoire';
import { buildWebComponentHtml } from '../../domain/web-component-html';
import { useQrCode } from '../hooks/use-qr-code';
import {
  defaultTitre,
  erreursDePersonnalisation,
  integrationUsage,
  personnalisation as personnalisationOf,
  qrCodeFileName,
  webComponentColors
} from '../presenters/integration-output.presenter';

const WEB_COMPONENT_DOC_URL =
  'https://github.com/anct-cartographie-nationale/cartographie/blob/main/docs/integration-web-component.md';

type Output = 'url' | 'code' | 'qr-code';

const OUTPUTS: { value: Output; label: string; description: string }[] = [
  { value: 'url', label: 'Lien', description: 'Pour un site, une signature e-mail ou un document.' },
  { value: 'code', label: 'Code à intégrer', description: 'Pour afficher la carte dans une page de votre site.' },
  { value: 'qr-code', label: 'QR code', description: 'Pour une affiche, un flyer ou tout support imprimé.' }
];

type Code = Extract<Sortie, 'iframe' | 'web-component'>;

const CODES: { value: Code; label: string; description: string }[] = [
  {
    value: 'iframe',
    label: 'iframe',
    description:
      "Le plus simple : un seul bloc HTML à coller, sans script. La carte s'affiche dans un cadre isolé de votre site, sans personnalisation du titre, du logo ni des couleurs."
  },
  {
    value: 'web-component',
    label: 'Web component',
    description:
      "La carte s'intègre à votre page comme un élément natif et s'adapte à votre charte : titre, logo et couleur principale. Nécessite d'ajouter un script."
  }
];

type IntegrationOutputProps = {
  siteUrl: string;
  version: string;
  territoire: Territoire;
  vue: Vue;
  onUse: (usage: IntegrationUsage) => void;
};

const copyMessage = { success: 'Copié !', error: 'Impossible de copier' };

const CodeBlock = ({ children }: { children: string }) => (
  <pre className='bg-base-200 rounded-box p-4 text-sm whitespace-pre-wrap break-all'>
    <code>{children}</code>
  </pre>
);

const QrCodeOutput = ({
  url,
  fileName,
  territoire,
  onDownload
}: {
  url: string;
  fileName: string;
  territoire: Territoire;
  onDownload: () => void;
}) => {
  const { canvasRef, dataUrl } = useQrCode(url);

  return (
    <div className='flex flex-col items-start gap-3'>
      <canvas
        ref={canvasRef}
        role='img'
        aria-label={`QR code vers la cartographie des lieux d'inclusion numérique - ${territoire.nom}`}
        className='h-auto! max-w-full rounded-box border border-base-300 bg-white'
      />
      <ButtonLink href={dataUrl ?? '#'} download={fileName} color='btn-primary' disabled={dataUrl == null} onClick={onDownload}>
        <RiDownloadLine size={16} />
        Télécharger le QR code
      </ButtonLink>
    </div>
  );
};

const SortieLien = ({ url, copier }: { url: string; copier: () => void }) => (
  <div className='flex flex-col gap-3'>
    <CodeBlock>{url}</CodeBlock>
    <div className='flex flex-wrap gap-2'>
      <ClipboardButton color='btn-primary' target={url} message={copyMessage} onClick={copier}>
        <RiFileCopyLine size={16} />
        Copier le lien
      </ClipboardButton>
      <ButtonLink
        href={url}
        target='_blank'
        rel='noopener noreferrer'
        kind='btn-outline'
        color='btn-primary'
        className='h-auto min-h-10 shrink'
      >
        <RiExternalLinkLine size={16} />
        Ouvrir dans un nouvel onglet
      </ButtonLink>
    </div>
  </div>
);

const ChoixDuCode = ({ code, choisir }: { code: Code; choisir: (code: Code) => void }) => (
  <fieldset className='fieldset'>
    <legend className='sr-only'>Type de code</legend>
    <div className='flex flex-col gap-3'>
      {CODES.map(({ value, label, description }) => (
        <label key={value} className='flex items-start gap-3 cursor-pointer'>
          <input
            type='radio'
            name='code'
            className='radio radio-primary mt-0.5'
            value={value}
            checked={code === value}
            onChange={() => choisir(value)}
          />
          <span className='flex flex-col'>
            <span className='font-medium'>{label}</span>
            <span className='text-sm'>{description}</span>
          </span>
        </label>
      ))}
    </div>
  </fieldset>
);

const CodeIframe = ({ iframeHtml, copier }: { iframeHtml: string; copier: () => void }) => (
  <>
    <CodeBlock>{iframeHtml}</CodeBlock>
    <div className='flex flex-wrap items-center gap-4'>
      <ClipboardButton color='btn-primary' target={iframeHtml} message={copyMessage} onClick={copier}>
        <RiFileCopyLine size={16} />
        Copier le code
      </ClipboardButton>
    </div>
  </>
);

const CouleurPrincipale = ({
  ids,
  hasCustomColor,
  colorPrimary,
  setHasCustomColor,
  setColorPrimary
}: {
  ids: { colorPrimary: string; customColor: string };
  hasCustomColor: boolean;
  colorPrimary: string;
  setHasCustomColor: (hasCustomColor: boolean) => void;
  setColorPrimary: (colorPrimary: string) => void;
}) => (
  <div className='sm:col-span-2 flex flex-wrap items-center gap-4'>
    <label htmlFor={ids.customColor} className='flex items-center gap-2 cursor-pointer'>
      <Checkbox
        id={ids.customColor}
        color='checkbox-primary'
        checked={hasCustomColor}
        onChange={(e) => setHasCustomColor(e.target.checked)}
      />
      Utiliser ma couleur principale
    </label>
    {hasCustomColor && (
      <div className='flex items-center gap-2'>
        <label htmlFor={ids.colorPrimary} className='sr-only'>
          Couleur principale
        </label>
        <input
          id={ids.colorPrimary}
          type='color'
          className='h-10 w-14 cursor-pointer rounded-field border border-base-300 bg-transparent'
          value={colorPrimary}
          onChange={(e) => setColorPrimary(e.target.value)}
        />
        <span className='font-mono text-sm'>{colorPrimary}</span>
      </div>
    )}
  </div>
);

const MessageDErreur = ({ id, children }: { id: string; children: string | undefined }) =>
  children == null ? null : (
    <p id={id} className='text-sm text-error-content mt-1'>
      {children}
    </p>
  );

const CodeWebComponent = ({
  appName,
  logoUrl,
  hasCustomColor,
  colorPrimary,
  erreurs,
  webComponentHtml,
  setAppName,
  setLogoUrl,
  setHasCustomColor,
  setColorPrimary,
  copier
}: {
  appName: string;
  logoUrl: string;
  hasCustomColor: boolean;
  colorPrimary: string;
  erreurs: ReturnType<typeof erreursDePersonnalisation>;
  webComponentHtml: string;
  setAppName: (appName: string) => void;
  setLogoUrl: (logoUrl: string) => void;
  setHasCustomColor: (hasCustomColor: boolean) => void;
  setColorPrimary: (colorPrimary: string) => void;
  copier: () => void;
}) => {
  const ids = {
    appName: useId(),
    appNameErreur: useId(),
    logoUrl: useId(),
    logoUrlErreur: useId(),
    colorPrimary: useId(),
    customColor: useId()
  };

  return (
    <>
      <div className='grid gap-4 sm:grid-cols-2'>
        <div>
          <label htmlFor={ids.appName} className='mb-1 block'>
            Titre affiché dans la barre de navigation
          </label>
          <Input
            id={ids.appName}
            className='w-full'
            value={appName}
            aria-invalid={erreurs.titre != null}
            aria-describedby={erreurs.titre && ids.appNameErreur}
            onChange={(e) => setAppName(e.target.value)}
          />
          <MessageDErreur id={ids.appNameErreur}>{erreurs.titre}</MessageDErreur>
        </div>
        <div>
          <label htmlFor={ids.logoUrl} className='mb-1 block'>
            Adresse de votre logo
          </label>
          <Input
            id={ids.logoUrl}
            className='w-full'
            type='url'
            placeholder='https://mon-site.fr/logo.png'
            value={logoUrl}
            aria-invalid={erreurs.logoUrl != null}
            aria-describedby={erreurs.logoUrl && ids.logoUrlErreur}
            onChange={(e) => setLogoUrl(e.target.value)}
          />
          <MessageDErreur id={ids.logoUrlErreur}>{erreurs.logoUrl}</MessageDErreur>
        </div>
        <CouleurPrincipale
          ids={ids}
          hasCustomColor={hasCustomColor}
          colorPrimary={colorPrimary}
          setHasCustomColor={setHasCustomColor}
          setColorPrimary={setColorPrimary}
        />
      </div>
      <CodeBlock>{webComponentHtml}</CodeBlock>
      <div className='flex flex-wrap items-center gap-4'>
        <ClipboardButton
          color='btn-primary'
          target={webComponentHtml}
          message={copyMessage}
          disabled={erreurs.titre != null || erreurs.logoUrl != null}
          onClick={copier}
        >
          <RiFileCopyLine size={16} />
          Copier le code
        </ClipboardButton>
        <ExternalLink href={WEB_COMPONENT_DOC_URL} target='_blank' color='link-primary' className='text-sm'>
          Guide d'intégration du web component
        </ExternalLink>
      </div>
    </>
  );
};

const SortieCode = ({
  code,
  choisir,
  iframe,
  children
}: {
  code: Code;
  choisir: (code: Code) => void;
  iframe: ReactNode;
  children: ReactNode;
}) => (
  <div className='flex flex-col gap-4'>
    <ChoixDuCode code={code} choisir={choisir} />
    {code === 'iframe' ? iframe : children}
  </div>
);

const suivreLaSortie = (sortie: Sortie) =>
  trackEvent({
    category: TrackerCategory.EMBED,
    action: sortie === 'qr-code' ? TrackerAction.EMBED_QR_DOWNLOAD : TrackerAction.EMBED_COPY,
    name: sortie
  });

const OngletsDeSortie = ({
  output,
  choisir,
  contenus
}: {
  output: Output;
  choisir: (output: Output) => void;
  contenus: Record<Output, ReactNode>;
}) => (
  <Tabs
    label='Forme de l’intégration'
    value={output}
    onChange={choisir}
    tabs={OUTPUTS.map(({ value, label, description }) => ({
      value,
      label,
      content: (
        <>
          <p className='text-sm'>{description}</p>
          {contenus[value]}
        </>
      )
    }))}
  />
);

export const IntegrationOutput = ({ siteUrl, version, territoire, vue, onUse }: IntegrationOutputProps) => {
  const [output, setOutput] = useState<Output>('url');
  const [code, setCode] = useState<Code>('iframe');
  const [appName, setAppName] = useState(defaultTitre(territoire));
  const [logoUrl, setLogoUrl] = useState('');
  const [hasCustomColor, setHasCustomColor] = useState(false);
  const [colorPrimary, setColorPrimary] = useState('#000000');

  const url = buildIntegrationUrl({ siteUrl, territoire, vue });
  const iframeHtml = buildIframeHtml({ siteUrl, territoire, vue });
  const personnalisation = personnalisationOf({ territoire, appName, logoUrl, hasCustomColor, colorPrimary });
  const webComponentHtml = buildWebComponentHtml({
    siteUrl,
    version,
    territoire,
    vue,
    appName: personnalisation.titre,
    logoUrl,
    ...webComponentColors(personnalisation)
  });

  const use = (sortie: Sortie) => () => {
    suivreLaSortie(sortie);
    onUse(integrationUsage(sortie, { lien: url, iframeHtml, webComponentHtml, personnalisation }));
  };

  const contenus: Record<Output, ReactNode> = {
    url: <SortieLien url={url} copier={use('lien')} />,
    'qr-code': (
      <QrCodeOutput url={url} fileName={qrCodeFileName(territoire)} territoire={territoire} onDownload={use('qr-code')} />
    ),
    code: (
      <SortieCode code={code} choisir={setCode} iframe={<CodeIframe iframeHtml={iframeHtml} copier={use('iframe')} />}>
        <CodeWebComponent
          appName={appName}
          logoUrl={logoUrl}
          hasCustomColor={hasCustomColor}
          colorPrimary={colorPrimary}
          erreurs={erreursDePersonnalisation(personnalisation)}
          webComponentHtml={webComponentHtml}
          setAppName={setAppName}
          setLogoUrl={setLogoUrl}
          setHasCustomColor={setHasCustomColor}
          setColorPrimary={setColorPrimary}
          copier={use('web-component')}
        />
      </SortieCode>
    )
  };

  return <OngletsDeSortie output={output} choisir={setOutput} contenus={contenus} />;
};
