import type {Metadata} from 'next';
import {authorized} from './auth';
export const metadata:Metadata={robots:{index:false,follow:false},alternates:{canonical:null},openGraph:null,twitter:null};
const links=[['/admin/control','Vezérlőközpont'],['/admin','Tartalom és SEO'],['/admin/statistics','Felhasználók és statisztika'],['/admin/partners','Partnerek'],['/admin/partners/clicks','Kattintások'],['/admin/analytics','Pénzügyek'],['/admin/business','Üzleti elemzés'],['/admin/mail','E-mail']];
export default async function Layout({children}:{children:React.ReactNode}){return <>{await authorized()&&<nav className="tv-control-nav" aria-label="Admin navigáció">{links.map(([href,label])=><a key={href} href={href}>{label}</a>)}</nav>}{children}</>;}
