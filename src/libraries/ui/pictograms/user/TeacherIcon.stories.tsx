import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { TeacherIcon } from './TeacherIcon';

const meta: Meta<typeof TeacherIcon> = {
  title: 'Librairies/UI/Pictogrammes/Formateur',
  component: TeacherIcon
};

export default meta;

type Story = StoryObj<typeof TeacherIcon>;

export const ParDefaut: Story = { name: 'Par défaut' };
