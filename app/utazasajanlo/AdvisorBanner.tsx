import {ArrowUpRight,Compass} from 'lucide-react';
export default function AdvisorBanner(){
  return <section className="tv-advisor-banner" aria-labelledby="tv-advisor-banner-title">
    <div className="tv-advisor-banner-icon"><Compass size={29} aria-hidden="true"/></div>
    <div><h2 id="tv-advisor-banner-title">Melyik utazás fér bele a keretedbe?</h2><p>Válassz indulási helyet, dátumot és utazási stílust. Az ajánló az 50 útikalauz alapján segít választani; hasonlíts össze akár három úti célt.</p></div>
    <a className="tv-guide-main-link" href="/utazasajanlo">Ingyenes utazásajánló <ArrowUpRight size={17} aria-hidden="true"/></a>
  </section>;
}
