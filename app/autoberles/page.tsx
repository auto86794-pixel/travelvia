import {ServiceSearch,type SearchProps} from '../ServiceSearch';
import {seo} from '../seo';
export const dynamic='force-dynamic';
export const metadata=seo('Autóbérlés | TravelVia','Autóbérlés úti cél és dátum szerint, foglalás a külső szolgáltatónál.','/autoberles');
export default function Page(props:SearchProps){return <ServiceSearch {...props} car={true}/>;}
