import {ServiceSearch,type SearchProps} from '../ServiceSearch';
import {seo} from '../seo';
export const dynamic='force-dynamic';
export const metadata=seo('Programok és élmények | TravelVia','Programok és élmények úti cél és dátum szerint, foglalás a külső szolgáltatónál.','/programok');
export default function Page(props:SearchProps){return <ServiceSearch {...props} car={false}/>;}
