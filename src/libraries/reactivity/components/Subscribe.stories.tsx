import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { NEVER, of, throwError } from 'rxjs';
import { Subscribe } from './Subscribe';

const afficherLeNombre = (nombre: number) => <p>{nombre} lieux</p>;

const meta: Meta<typeof Subscribe<number>> = {
  title: 'Librairies/Réactivité/Abonnement',
  component: Subscribe<number>,
  args: { children: afficherLeNombre }
};

export default meta;

type Story = StoryObj<typeof Subscribe<number>>;

export const ValeurRecue: Story = { name: 'Valeur reçue', args: { to$: of(12) } };

export const EnAttente: Story = { name: 'En attente d’une valeur', args: { to$: NEVER, fallback: <p>Chargement…</p> } };

export const ValeurDeDepart: Story = { name: 'Valeur de départ', args: { to$: NEVER, startWith: 3 } };

export const FluxEnErreur: Story = {
  name: 'Flux en erreur',
  args: { to$: throwError(() => new Error('Service indisponible')), onError: ({ message }) => <p>{message}</p> }
};
