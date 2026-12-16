import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { useId, useMemo } from 'react';
import { expect } from 'storybook/test';
import { temoin } from '@/libraries/temoin';
import { Recus } from '@/libraries/temoin/components';
import { ComboBox } from './ComboBox';
import { Options } from './Options';

type Commune = { code: string; nom: string };

const communes: Commune[] = [
  { code: '18033', nom: 'Bourges' },
  { code: '18279', nom: 'Vierzon' },
  { code: '18197', nom: 'Saint-Amand-Montrond' }
];

const communesCommencantPar = async (saisie: string) => ({
  items: communes.filter(({ nom }) => nom.toLowerCase().startsWith(saisie.toLowerCase()))
});

const ChoixDUneCommune = () => {
  const choix = useMemo(temoin<Commune>, []);
  const champ = useId();

  return (
    <div className='relative h-72 p-4'>
      <ComboBox
        itemToString={(commune: Commune | null) => commune?.nom ?? ''}
        loadSuggestions={communesCommencantPar}
        onSelectedItemChange={choix.recevoir}
      >
        {({ getLabelProps, getInputProps, ...options }) => (
          <>
            <label htmlFor={champ} {...getLabelProps()}>
              Commune
            </label>
            <input id={champ} className='input' {...getInputProps()} />
            <Options
              {...options}
              itemToKey={({ code }: Commune) => code}
              renderItem={({ item }: { item: Commune }) => <span>{item.nom}</span>}
            />
          </>
        )}
      </ComboBox>
      <Recus de={choix} libelle='Communes choisies' />
    </div>
  );
};

const meta: Meta<typeof ChoixDUneCommune> = {
  title: 'Librairies/UI/Primitives/Liste de choix avec saisie',
  component: ChoixDUneCommune
};

export default meta;

type Story = StoryObj<typeof ChoixDUneCommune>;

export const Vide: Story = { name: 'Vide' };

export const ChoisirUneSuggestion: Story = {
  name: 'Saisir propose des suggestions, et en choisir une la transmet',
  tags: ['interaction'],
  play: async ({ canvas, userEvent }) => {
    await userEvent.type(canvas.getByRole('combobox', { name: 'Commune' }), 'vi');
    await userEvent.click(await canvas.findByRole('option', { name: 'Vierzon' }));

    await expect(canvas.getByLabelText('Communes choisies')).toHaveTextContent('[{"code":"18279","nom":"Vierzon"}]');
    await expect(canvas.getByRole('combobox', { name: 'Commune' })).toHaveValue('Vierzon');
  }
};

export const AuClavier: Story = {
  name: 'Les flèches parcourent les suggestions, Entrée choisit et le focus reste dans le champ',
  tags: ['interaction'],
  play: async ({ canvas, userEvent }) => {
    const champ = canvas.getByRole('combobox', { name: 'Commune' });
    await userEvent.type(champ, 'vi');
    const vierzon = await canvas.findByRole('option', { name: 'Vierzon' });
    await userEvent.keyboard('{ArrowDown}');
    await expect(champ).toHaveAttribute('aria-activedescendant', vierzon.id);
    await userEvent.keyboard('{Enter}');

    await expect(canvas.getByLabelText('Communes choisies')).toHaveTextContent('[{"code":"18279","nom":"Vierzon"}]');
    await expect(champ).toHaveFocus();
  }
};

export const EchapReferme: Story = {
  name: 'Échap referme les suggestions sans rien choisir',
  tags: ['interaction'],
  play: async ({ canvas, userEvent }) => {
    const champ = canvas.getByRole('combobox', { name: 'Commune' });
    await userEvent.type(champ, 'vi');
    await canvas.findByRole('option', { name: 'Vierzon' });
    await userEvent.keyboard('{Escape}');

    await expect(champ).toHaveAttribute('aria-expanded', 'false');
    await expect(champ).toHaveFocus();
    await expect(canvas.getByLabelText('Communes choisies')).toHaveTextContent('[]');
  }
};
