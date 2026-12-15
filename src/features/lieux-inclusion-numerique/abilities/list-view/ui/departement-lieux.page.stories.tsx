import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect } from 'storybook/test';
import { provide } from '@/libraries/injection';
import { hoveredLieu$ } from '@/libraries/map';
import { hoverLieu } from '@/libraries/map/streams/hovered-lieu.stream';
import { Subscribe } from '@/libraries/reactivity';
import { MAP_CONFIG } from '@/shared/injection';
import { DepartementLieuxPage } from './departement-lieux.page';
import { centreValDeLoire, cher, lieuxExemples, maintenantDesExemples, plusieursPages, premierePage } from './lieux.exemples';

const meta: Meta<typeof DepartementLieuxPage> = {
  title: 'Pages/Lieux/Lieux d’un département',
  component: DepartementLieuxPage,
  decorators: [
    (Story) => {
      provide(MAP_CONFIG, {});
      return <Story />;
    }
  ],
  args: {
    region: centreValDeLoire,
    departement: cher,
    exportHref: 'data:text/csv,nom%0AM%C3%A9diath%C3%A8que',
    maintenant: maintenantDesExemples
  }
};

export default meta;

type Story = StoryObj<typeof DepartementLieuxPage>;

export const QuelquesLieux: Story = {
  name: 'Quelques lieux',
  args: { paginated: premierePage(lieuxExemples) }
};

export const PlusieursPages: Story = {
  name: 'Plusieurs pages',
  args: { paginated: plusieursPages(lieuxExemples) }
};

export const SurvolerUnLieu: Story = {
  name: 'Survoler un lieu de la liste le désigne à la carte',
  tags: ['interaction'],
  args: { paginated: premierePage(lieuxExemples) },
  decorators: [
    (Story) => (
      <>
        <Story />
        <Subscribe to$={hoveredLieu$}>{(lieuId) => <output aria-label='Lieu désigné à la carte'>{lieuId}</output>}</Subscribe>
      </>
    )
  ],
  play: async ({ canvas, userEvent }) => {
    await userEvent.hover(canvas.getByRole('heading', { name: 'France services de Vierzon' }));

    await expect(await canvas.findByLabelText('Lieu désigné à la carte')).toHaveTextContent('france-services-de-vierzon');
  }
};

export const LieuDesigneParLaCarte: Story = {
  name: 'Un lieu survolé sur la carte est mis en avant dans la liste',
  tags: ['interaction'],
  args: { paginated: premierePage(lieuxExemples) },
  decorators: [
    (Story) => (
      <>
        <button type='button' className='btn' onClick={() => hoverLieu('france-services-de-vierzon')}>
          Survoler Vierzon sur la carte
        </button>
        <Story />
      </>
    )
  ],
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Survoler Vierzon sur la carte' }));

    await expect(canvas.getByRole('heading', { name: 'France services de Vierzon' }).closest('.card')).toHaveClass(
      'ring-primary'
    );
  }
};
