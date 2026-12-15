import { key } from 'piqure';
import type { Observable } from 'rxjs';
import type { LieuxAffiches } from '../domain/lieu';
import type { LieuxSurLaCarte } from '../domain/ports';

export const LIEUX_SUR_LA_CARTE = key<LieuxSurLaCarte<Observable<LieuxAffiches>>>('lieux-sur-la-carte');
