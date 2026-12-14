import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { CarteSansTuiles } from './carte-sans-tuiles';
import { DropdownControls } from './dropdown-controls';

const meta: Meta<typeof DropdownControls> = {
  title: 'Librairies/UI/Carte/Menu de contrôles',
  component: DropdownControls,
  decorators: [
    (Story) => (
      <CarteSansTuiles>
        <Story />
      </CarteSansTuiles>
    )
  ],
  args: {
    position: 'bottom-left',
    trigger: 'Les indicateurs',
    items: {
      fragiliteNumerique: (
        <button type='button' className='btn btn-ghost'>
          Fragilité numérique
        </button>
      )
    }
  }
};

export default meta;

type Story = StoryObj<typeof DropdownControls>;

export const ParDefaut: Story = { name: 'Par défaut' };
