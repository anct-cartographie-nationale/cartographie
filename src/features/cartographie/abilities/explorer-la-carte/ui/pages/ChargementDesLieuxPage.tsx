import { Button } from '@arckit/daisyui/primitives';
import { regions } from '@/libraries/collectivites';
import { contentId } from '@/libraries/ui/blocks';
import { LocationFranceIllustration } from '@/libraries/ui/pictograms';

export const ChargementDesLieuxPage = () => (
  <main id={contentId} className='flex flex-col justify-between h-full gap-16'>
    <div>
      <LocationFranceIllustration className='mb-6 mt-18' />
      <h1 className='mb-12 text-3xl text-base-title font-light'>
        <span className='font-bold'>Chargement des lieux...</span>
      </h1>
      <h2 className='font-bold uppercase text-xs text-base-title mb-3'>Filtrer par région</h2>
      <ul className='flex flex-wrap gap-1.5'>
        {regions.map(({ nom, code }) => (
          <li key={code} className='tag badge-primary badge-soft'>
            {nom}
          </li>
        ))}
      </ul>
    </div>
    <div className='pb-8'>
      <Button className='border-base-200' kind='btn-outline' color='btn-primary' disabled>
        <span className='loading loading-spinner loading-sm' />
        Chargement...
      </Button>
    </div>
  </main>
);
