import parse from 'html-react-parser';
import { Children, isValidElement, type ReactNode } from 'react';
import { passagesDeLaDescription } from '../presenters/description.presenter';

const BLOCS: ReadonlySet<unknown> = new Set(['p', 'ul', 'ol', 'h3']);

const estUnBloc = (noeud: ReactNode): boolean => isValidElement(noeud) && BLOCS.has(noeud.type);

type DescriptionProps = {
  description: string;
};

export const Description = ({ description }: DescriptionProps) => (
  <>
    <h2 className='text-xl text-base-title font-bold mb-4'>Description du lieu</h2>
    <div className='whitespace-pre-line [&_p]:mb-2 [&_h3]:font-bold [&_h3]:text-base-title [&_h3]:mt-4 [&_h3]:mb-2 [&_ul]:list-disc [&_ol]:list-decimal [&_ul]:pl-6 [&_ol]:pl-6 [&_ul]:mb-2 [&_ol]:mb-2 [&_a]:link'>
      {passagesDeLaDescription(estUnBloc)(Children.toArray(parse(description))).map(({ cle, enLigne, noeuds }) =>
        enLigne ? (
          <p key={cle} className='mb-0!'>
            {noeuds}
          </p>
        ) : (
          noeuds
        )
      )}
    </div>
  </>
);
