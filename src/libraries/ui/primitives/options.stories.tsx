import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { Options } from './options';

type Commune = { code: string; nom: string };

const communes: Commune[] = [
  { code: '18033', nom: 'Bourges' },
  { code: '18279', nom: 'Vierzon' },
  { code: '18197', nom: 'Saint-Amand-Montrond' }
];

const meta: Meta<typeof Options<Commune>> = {
  title: 'Librairies/UI/Primitives/Options',
  component: Options<Commune>,
  decorators: [
    (Story) => (
      <div className='relative h-72 p-4'>
        <Story />
      </div>
    )
  ],
  args: {
    items: communes,
    isOpen: true,
    selectedItem: null,
    highlightedItem: null,
    getMenuProps: () => ({ role: 'listbox', 'aria-label': 'Communes' }),
    getItemProps: () => ({ role: 'option', 'aria-selected': false }),
    itemToKey: ({ code }: Commune) => code,
    renderItem: ({ item }: { item: Commune }) => <span>{item.nom}</span>
  }
};

export default meta;

type Story = StoryObj<typeof Options<Commune>>;

export const Ouvertes: Story = { name: 'Ouvertes' };

export const Surlignee: Story = {
  name: 'Une option surlignée et une choisie',
  args: { highlightedItem: communes[1] ?? null, selectedItem: communes[0] ?? null }
};

export const AvecUneNotice: Story = {
  name: 'Avec une notice de recherche indisponible',
  args: { notice: 'Recherche momentanément indisponible : adresses' }
};
