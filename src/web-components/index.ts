import '@/styles/globals.css';
import r2wc from '@r2wc/react-to-web-component';
import { Cartographie } from '@/features/cartographie/abilities/explorer-la-carte/ui/slots/Cartographie.slot';
import { provide } from '@/libraries/injection';
import { apiHttp } from './api';
import { App } from './app';
import { ATTRIBUTS } from './configuration';
import { CARTE, CARTOGRAPHIE_API } from './injection';

provide(CARTOGRAPHIE_API, apiHttp);
provide(CARTE, Cartographie);

customElements.define('cartographie-inclusion-numerique', r2wc(App, { props: ATTRIBUTS }));
