export { Geolocate } from './abilities/controls';
export {
  Cartographie,
  DepartementsPage,
  RegionsPage
} from './abilities/map-view';
export { SearchAddress } from './abilities/search';
export { withLegacyDepartement, withLegacyDepartementOnly } from './middlewares/page/with-legacy-departement';
export { withLegacyId } from './middlewares/page/with-legacy-id';
export { withLegacyRegion } from './middlewares/page/with-legacy-region';
