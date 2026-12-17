import 'maplibre-gl/dist/maplibre-gl.css';
import '@/styles/globals.css';
import type { Preview } from '@storybook/react-vite';
import { toast } from 'react-hot-toast';
import { configure } from 'storybook/test';

configure({ asyncUtilTimeout: 5000 });

const preview: Preview = {
  beforeEach: () => {
    toast.remove();
  },
  decorators: [
    (Story) => (
      <div className='h-dvh'>
        <Story />
      </div>
    )
  ],
  parameters: {
    layout: 'fullscreen',
    a11y: { test: 'error', config: { rules: [{ id: 'target-size', enabled: true }] } }
  }
};

export default preview;
