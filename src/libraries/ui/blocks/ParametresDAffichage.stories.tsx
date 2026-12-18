import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, screen, waitFor } from 'storybook/test';
import { ParametresDAffichage } from './ParametresDAffichage';

const oublierLeTheme = () => {
  localStorage.removeItem('theme');
  window.dispatchEvent(new StorageEvent('storage', { key: 'theme', newValue: null }));
};

const meta: Meta<typeof ParametresDAffichage> = {
  title: 'Librairies/UI/Blocs/Paramètres d’affichage',
  component: ParametresDAffichage,
  decorators: [
    (Story) => (
      <div className='p-4 text-xs'>
        <Story />
      </div>
    )
  ],
  beforeEach: () => {
    oublierLeTheme();
    return oublierLeTheme;
  }
};

export default meta;

type Story = StoryObj<typeof ParametresDAffichage>;

type Scenario = Parameters<NonNullable<Story['play']>>[0];

const boutonDOuverture = ({ canvas }: Scenario) => canvas.getByRole('button', { name: 'Paramètres d’affichage' });

const ouvrir = async (scenario: Scenario) => {
  await scenario.userEvent.click(boutonDOuverture(scenario));
  return screen.findByRole('dialog', { name: 'Paramètres d’affichage' });
};

export const Ferme: Story = { name: 'Fermé' };

export const Ouvert: Story = {
  name: 'Ouvert',
  play: async (scenario) => {
    await ouvrir(scenario);
  }
};

export const ThemeSombre: Story = {
  name: 'Choisir le thème sombre l’applique, et fermer rend le focus au bouton d’ouverture',
  tags: ['interaction'],
  play: async (scenario) => {
    const fenetre = await ouvrir(scenario);
    await expect(fenetre).toContainElement(document.activeElement as HTMLElement);
    await expect(screen.getByRole('radio', { name: /Système/ })).toBeChecked();

    await scenario.userEvent.click(screen.getByText('Thème sombre'));

    await expect(screen.getByRole('radio', { name: 'Thème sombre' })).toBeChecked();
    await waitFor(() => expect(document.documentElement).toHaveAttribute('data-theme', 'dark'));
    await expect(localStorage.getItem('theme')).toBe('dark');

    await scenario.userEvent.click(screen.getByRole('button', { name: 'Fermer' }));

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    await waitFor(() => expect(boutonDOuverture(scenario)).toHaveFocus());
  }
};

export const AuClavier: Story = {
  name: 'Les flèches du clavier changent de thème dans le groupe',
  tags: ['interaction'],
  play: async (scenario) => {
    await ouvrir(scenario);
    screen.getByRole('radio', { name: /Système/ }).focus();
    await scenario.userEvent.keyboard('{ArrowUp}');

    await expect(screen.getByRole('radio', { name: 'Thème sombre' })).toBeChecked();
    await waitFor(() => expect(document.documentElement).toHaveAttribute('data-theme', 'dark'));
  }
};
