import { Fragment } from 'react';
import {
  getComment,
  type JourneeAffichee,
  parseWeekOsmOpeningHours,
  semaineAffichee
} from '../../presenter/opening-hours.presenter';

type TimeTableProps = {
  osmOpeningHours: string;
  maintenant: Date;
  fuseauHoraire: string;
};

const DemiJournee = ({ horaires }: { horaires: string | undefined }) =>
  horaires ? <td>{horaires}</td> : <td className='text-neutral'>Fermé</td>;

const Journee = ({ journee }: { journee: JourneeAffichee }) =>
  journee.type === 'demi-journees' ? (
    <>
      <DemiJournee horaires={journee.matin} />
      <td className='px-4'>/</td>
      <DemiJournee horaires={journee.apresMidi} />
    </>
  ) : (
    journee.plages.map((plage, index) => (
      <Fragment key={plage}>
        {index > 0 && <td className='px-4'>/</td>}
        <td className='flex gap-1'>{plage}</td>
      </Fragment>
    ))
  );

export const TimeTable = ({ osmOpeningHours, maintenant, fuseauHoraire }: TimeTableProps) => {
  const weekOpeningHours = parseWeekOsmOpeningHours(maintenant, fuseauHoraire)(osmOpeningHours);
  const comment: string | undefined = getComment(osmOpeningHours);

  return (
    weekOpeningHours != null && (
      <>
        <table className='my-2'>
          <tbody className='flex flex-col gap-2'>
            {semaineAffichee(weekOpeningHours).map(({ jour, journee }) => (
              <tr key={jour} className='flex'>
                <td className='font-bold w-24'>{jour}</td>
                <Journee journee={journee} />
              </tr>
            ))}
          </tbody>
        </table>
        {comment && <p className='text-xs text-neutral'>{comment}</p>}
      </>
    )
  );
};
