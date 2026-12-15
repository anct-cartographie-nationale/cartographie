import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { useMemo } from 'react';
import { expect } from 'storybook/test';
import { temoin } from '@/libraries/temoin';
import { Recus } from '@/libraries/temoin/components';
import { ExportButton } from './ExportButton';

const ExportTemoin = ({ href }: { href: string }) => {
  const etapes = useMemo(temoin<string>, []);

  return (
    <div className='p-4'>
      <ExportButton
        color='btn-primary'
        href={href}
        onExportStart={() => etapes.recevoir('début')}
        onExportComplete={() => etapes.recevoir('fin')}
        onExportError={(reponse) => etapes.recevoir(`erreur ${reponse.status}`)}
      >
        Exporter
      </ExportButton>
      <Recus de={etapes} libelle='Étapes de l’export' />
    </div>
  );
};

const meta: Meta<typeof ExportTemoin> = {
  title: 'Librairies/UI/Blocs/Bouton d’export',
  component: ExportTemoin,
  args: { href: 'data:text/csv,nom%0AM%C3%A9diath%C3%A8que%20de%20Bourges' }
};

export default meta;

type Story = StoryObj<typeof ExportTemoin>;

export const ParDefaut: Story = { name: 'Par défaut' };

export const ExportReussi: Story = {
  name: 'Exporter télécharge le fichier puis signale la fin',
  tags: ['interaction'],
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Exporter' }));

    await expect(await canvas.findByText('["début","fin"]')).toBeInTheDocument();
  }
};
