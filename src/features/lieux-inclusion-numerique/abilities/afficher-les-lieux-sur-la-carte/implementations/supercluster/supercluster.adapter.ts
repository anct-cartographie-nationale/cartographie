import Supercluster from 'mutable-supercluster';
import type { Lieu } from '../../domain/lieu';
import type { Regroupeur } from '../../domain/ports';

export const creerSupercluster = (): Regroupeur => new Supercluster<Lieu>({ radius: 50, maxZoom: 16, getId: ({ id }) => id });
