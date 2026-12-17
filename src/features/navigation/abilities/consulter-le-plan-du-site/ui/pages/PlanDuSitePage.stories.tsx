import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, within } from 'storybook/test';
import { planDuSite } from '../../domain/plan-du-site';
import { PlanDuSitePage } from './PlanDuSitePage';

const meta: Meta<typeof PlanDuSitePage> = {
  title: 'Pages/Navigation/Plan du site',
  component: PlanDuSitePage,
  args: {
    rubriques: planDuSite({
      pages: [
        { chemin: '/', titre: 'Carte de France' },
        { chemin: '/accessibilite', titre: "Déclaration d'accessibilité" },
        { chemin: '/integrer', titre: 'Intégrer la cartographie' },
        { chemin: '/lieux', titre: 'Liste des lieux - France' },
        { chemin: '/mentions-legales', titre: 'Mentions légales' }
      ],
      regions: [
        { nom: 'Bretagne', slug: 'bretagne', departements: ['22', '29'] },
        { nom: 'Corse', slug: 'corse', departements: ['2A'] }
      ],
      departements: [
        { code: '22', nom: "Côtes-d'Armor", slug: 'cotes-d-armor' },
        { code: '29', nom: 'Finistère', slug: 'finistere' },
        { code: '2A', nom: 'Corse-du-Sud', slug: 'corse-du-sud' }
      ]
    })
  }
};

export default meta;

type Story = StoryObj<typeof PlanDuSitePage>;

export const PlanDuSite: Story = { name: 'Plan du site' };

export const DepartementsSousLeurRegion: Story = {
  name: 'Les départements sont rangés sous leur région',
  tags: ['interaction'],
  play: async ({ canvas }) => {
    const bretagne = canvas.getByRole('link', { name: 'Bretagne' }).closest('li') as HTMLElement;

    await expect(within(bretagne).getByRole('link', { name: 'Finistère' })).toHaveAttribute('href', '/bretagne/finistere');
    await expect(within(bretagne).queryByRole('link', { name: 'Corse-du-Sud' })).not.toBeInTheDocument();
  }
};
