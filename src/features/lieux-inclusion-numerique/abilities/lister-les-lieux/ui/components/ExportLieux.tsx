'use client';

import toast from 'react-hot-toast';
import { RiCloseCircleLine, RiDownloadFill } from 'react-icons/ri';
import { TrackerAction, TrackerCategory, trackEvent } from '@/configuration/telemetry/event-tracker';
import { ExportButton } from '@/libraries/ui/blocks/export-button';
import { lignesDuMessageDErreur, messageDExport } from '../presenters/export.presenter';

type ExportLieuxProps = {
  href: string;
  lieuxCount: number;
};

export const ExportLieux = ({ href, lieuxCount }: ExportLieuxProps) => (
  <ExportButton
    color='btn-primary'
    kind='btn-outline'
    className='border-base-200'
    href={href}
    onExportStart={() => {
      trackEvent({
        category: TrackerCategory.EXPORT,
        action: TrackerAction.EXPORT_START,
        name: String(lieuxCount)
      });
      toast.success(messageDExport(lieuxCount), { icon: <RiDownloadFill size='1.25rem' />, duration: 6000 });
    }}
    onExportError={async (response: Response) => {
      const lignes = lignesDuMessageDErreur(await response.text());

      return toast.error(
        <div>
          {lignes.map(({ texte, retourALaLigne }) => (
            <span key={texte}>
              {texte}
              {retourALaLigne && <br />}
            </span>
          ))}
        </div>,
        {
          icon: <RiCloseCircleLine size='1.25rem' />,
          duration: 10_000
        }
      );
    }}
  >
    Exporter
    <RiDownloadFill />
  </ExportButton>
);
