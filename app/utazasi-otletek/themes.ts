import type {Destination} from '../uticelok/discovery';

type Rule =
  | {kind:'budget';dailyCap:number;excludeCountries:string[]}
  | {kind:'curated';slugs:string[]}
  | {kind:'category';category:string}
  | {kind:'season';months:number[];preferred:string[]};

export type Theme = {
  slug:string; group:'style'|'season'; title:string; shortTitle:string; description:string;
  intro:string; selection:string; tips:[string,string,string]; photo:string; photoLabel:string;
  days:number; rule:Rule;
};
export const themeBase='/utazasi-otletek';
export const themes:Theme[]=[
  {
    slug:'kedvezo-koltsegu-europai-utazasok', group:'style', title:'Kedvező költségű európai utazások', shortTitle:'Kedvező árú utak',
    description:'Európai úti célok háromnapos helyi költségbecsléssel, legfeljebb 450 euró/fő felső becsléssel. Városnézés, útikalauzok és utazási tippek.',
    intro:'Egy rövid európai utazáshoz nem feltétlenül kell nagy költségkeret. Indulj ki a helyi szállás-, étkezési és közlekedési becslésekből, majd számold hozzá a választott indulási helyről elérhető jegyet.',
    selection:'Az úti célokat a TravelVia adatbázisában szereplő, legfeljebb 150 EUR/fő/nap felső helyi költségbecslés alapján választjuk ki. A háromnapos felső becslés így legfeljebb 450 EUR/fő. Az Egyesült Arab Emírségek és Törökország nem szerepelnek ebben az európai válogatásban.',
    tips:['Hasonlítsd össze a teljes oda-vissza utazási költséget, a poggyásszal és a reptéri transzferrel együtt.','Nézz meg több dátumot, és vizsgáld meg a szállás tömegközlekedési kapcsolatait.','Különíts el keretet a belépőjegyekre és a váratlan kiadásokra.'],
    photo:'rome',photoLabel:'Róma',days:3,rule:{kind:'budget',dailyCap:150,excludeCountries:['Egyesült Arab Emírségek','Törökország']}
  },
  {
    slug:'romantikus-hetvegek',group:'style',title:'Romantikus hétvégi utazások',shortTitle:'Romantikus hétvégék',
    description:'Párizs, Róma, Velence és további szerkesztői úti célok páros városnézéshez. Háromnapos helyi költségbecslés és útikalauzok.',
    intro:'Közös séták, történelmi utcák és nyugodt esték: a romantikus utazás élménye gyakran a kényelmes tempón és a jól megválasztott környéken múlik. Ezeket a városokat páros programok inspirációjaként gyűjtöttük össze.',
    selection:'Szerkesztői válogatás a TravelVia útikalauzaiból, hangulatos városi sétákhoz és páros élményekhez; nem népszerűségi rangsor.',
    tips:['A napi programok között hagyj időt a kötetlen sétákra.','A szállás környékét a tervezett esti programokhoz igazítsd.','Az éttermekhez és a népszerű látványosságokhoz ellenőrizd az előzetes foglalási lehetőséget.'],
    photo:'paris',photoLabel:'Párizs',days:3,rule:{kind:'curated',slugs:['parizs','roma','velence','szantorini','porto','brugge','firenze','lisszabon']}
  },
  {
    slug:'csaladi-nyaralasok',group:'style',title:'Családi nyaralások és városnézések',shortTitle:'Családi utazások',
    description:'Válogatott családi utazási ötletek városi és tengerparti programokkal, ötnapos helyi költségbecslésekkel és útikalauzokkal.',
    intro:'Családi utazásnál a változatos programok, a pihenőidő és a szállás elhelyezkedése egyaránt fontos. A válogatás városi és tengerparti lehetőségeket mutat be, amelyekből a család életkorához és érdeklődéséhez illő programot állíthatsz össze.',
    selection:'Szerkesztői válogatás különféle programlehetőségek alapján. A családi alkalmasságot, korhatárokat, gyermekárakat és akadálymentességet a szolgáltatónál kell ellenőrizni.',
    tips:['A tervezésnél számolj a gyermekek életkorával, alvás- és étkezési ritmusával.','Ellenőrizd a szobakapacitást, a gyermekfelszerelést és a belépési feltételeket.','A fejenkénti becslésből számolj családi kiinduló keretet, de az eltérő gyermekárakat külön ellenőrizd.'],
    photo:'barcelona',photoLabel:'Barcelona',days:5,rule:{kind:'curated',slugs:['barcelona','london','becs','valencia','rodosz','budapest','dubaj','antalya']}
  },
  {
    slug:'tengerparti-nyaralasok',group:'style',title:'Tengerparti nyaralások',shortTitle:'Tengerpart',
    description:'Görög, spanyol, horvát, francia és török tengerparti utazási ötletek. Hét nap helyi költségbecslése, szezon és útikalauzok.',
    intro:'A tengerparti utazás lehet pihenés, városnézés és helyi élmények kombinációja. A TravelVia tengerparti útikalauzai segítenek összevetni a javasolt utazási időszakokat és a helyi költségbecsléseket.',
    selection:'Az összes olyan úti cél, amely a TravelVia adatbázisában tengerparti kategóriában szerepel. A javasolt szezon nem garancia a fürdőzéshez megfelelő időjárásra.',
    tips:['Ellenőrizd a strand típusát, megközelíthetőségét és a szezonális szolgáltatásokat.','A csomagárban foglalt ellátást hasonlítsd össze az önálló étkezés költségével.','Számolj a szállás és a strand közötti utazási idővel, napvédelemmel és pihenőprogramokkal.'],
    photo:'santorini',photoLabel:'Szantorini',days:7,rule:{kind:'category',category:'tengerpart'}
  },
  {
    slug:'luxus-es-premium-utazasok',group:'style',title:'Luxus és prémium utazási ötletek',shortTitle:'Prémium élmények',
    description:'Prémium utazási inspiráció Dubajba, Párizsba, Milánóba és más városokba. Útikalauzok, szálláskeresés és tervezési szempontok.',
    intro:'A prémium utazásnál a kényelmes elhelyezkedés, a személyes élmények és a szolgáltatások minősége éppolyan fontos lehet, mint a látnivalók. Ezek a városok kiindulópontot adnak a magasabb komfortfokozatú utazás megtervezéséhez.',
    selection:'Szerkesztői inspiráció, nem luxusszállodák minősítése vagy élő prémium ajánlat. A kártyák általános helyi költségbecslést mutatnak, nem luxusárat; az emelt szintű szállás és programok jelentősen többe kerülhetnek.',
    tips:['A szállásnál ellenőrizd az aktuális szolgáltatáslistát, értékeléseket és szobatípust.','A privát transzfer, magasabb repülési osztály és különleges programok árát önállóan kalkuláld.','A foglalás előtt hasonlítsd össze a lemondási feltételeket és a teljes fizetendő árat.'],
    photo:'dubai',photoLabel:'Dubaj',days:5,rule:{kind:'curated',slugs:['dubaj','abu-dzabi','parizs','milano','nizza','zurich','szantorini','london']}
  },
  {
    slug:'tavaszi-utazasok',group:'season',title:'Tavaszi utazási ötletek',shortTitle:'Tavasz',
    description:'Március, április és május: válogatott úti célok a TravelVia ajánlott utazási időszakai alapján. Útikalauzok és szálláskeresés.',
    intro:'A tavasz jó alkalom lehet városnézésre és szabadtéri programokra, de az időjárás úti célonként eltér. A március–május közötti időszakhoz a TravelVia szezonjavaslataiból válogattunk.',
    selection:'Azokból a kalauzokból választunk, amelyek ajánlott időszaka legalább egy tavaszi hónappal átfed. Legfeljebb tizenkét úti cél jelenik meg.',
    tips:['Tervezz eső esetére is alternatív belső programot.','A tavaszi ünnepek és rendezvények idején ellenőrizd a nyitvatartást és a jegyárakat.','Nézd meg a hőmérsékletet az utazás hetére, ne csak a szezonális átlagot.'],
    photo:'athens',photoLabel:'Athén',days:3,rule:{kind:'season',months:[3,4,5],preferred:['roma','athen','barcelona','sevilla','firenze','lisszabon','praga','becs','napoly','isztambul','parizs','valencia']}
  },
  {
    slug:'nyari-utazasok',group:'season',title:'Nyári utazási ötletek',shortTitle:'Nyár',
    description:'Június, július és augusztus: városi, tengerparti és természeti útikalauzok a TravelVia szezonadataiból.',
    intro:'A nyári szabadság idején a tengerpart, a városnézés és a természetjárás is vonzó lehet. A kiválasztott úti céloknál a TravelVia ajánlott időszaka átfed a nyári hónapok valamelyikével.',
    selection:'Június–augusztus legalább egy hónapjával átfedő ajánlott időszak; legfeljebb tizenkét szerkesztőileg kiemelt úti cél. A nyári hónapok közül nem feltétlenül mindhárom ajánlott minden célhoz.',
    tips:['Hőség esetére tervezz árnyékos vagy beltéri programot.','A főszezonban időben hasonlítsd össze a szálláslehetőségeket.','A pontos időjárást, fürdőzési feltételeket és helyi programokat az utazás előtt ellenőrizd.'],
    photo:'santorini',photoLabel:'Szantorini',days:7,rule:{kind:'season',months:[6,7,8],preferred:['szantorini','rodosz','split','nizza','valencia','dubrovnik','stockholm','helsinki','bergen','salzburg','barcelona','edinburgh']}
  },
  {
    slug:'oszi-utazasok',group:'season',title:'Őszi utazási ötletek',shortTitle:'Ősz',
    description:'Szeptember, október és november: válogatott kulturális, városi és tengerparti úticélok az útikalauzok szezonjavaslatai alapján.',
    intro:'Az őszi utazás más tempót és hangulatot kínálhat, mint a nyári főszezon. Városi sétákhoz, kulturális programokhoz vagy tengerparti kiruccanáshoz a helyszínen ajánlott időszakot érdemes figyelembe venni.',
    selection:'Szeptember–november legalább egy hónapjával átfedő ajánlott időszak alapján összeállított, legfeljebb tizenkét célból álló válogatás.',
    tips:['Ne feltételezd, hogy minden helyen olcsóbb az utószezon; nézd meg a konkrét dátumokat.','Ellenőrizd a rövidebb nyitvatartást és a szezonális közlekedési lehetőségeket.','Válassz rugalmas programokat, ha változékony időjárás várható.'],
    photo:'istanbul',photoLabel:'Isztambul',days:3,rule:{kind:'season',months:[9,10,11],preferred:['isztambul','roma','athen','parizs','barcelona','firenze','pecs','porto','szantorini','salzburg','dubaj','abu-dzabi']}
  },
  {
    slug:'teli-utazasok',group:'season',title:'Téli utazási ötletek',shortTitle:'Tél',
    description:'December, január és február: a TravelVia meglévő szezonjavaslatai alapján válogatott téli utazási célok és útikalauzok.',
    intro:'Télen érdemes az adott úti célhoz illő időjárást és programokat keresni. A jelenlegi ötven útikalauz közül kevésben szerepel téli ajánlott időszak, így ez a válogatás szándékosan szűkebb.',
    selection:'A december–február legalább egy hónapjával átfedő ajánlott időszak alapján választunk. A jelenlegi adatbázisban Dubaj és Abu-Dzabi illeszkedik ehhez a feltételhez; nem teljes körű téli úti céllista.',
    tips:['A téli utazás előtt ellenőrizd az aktuális belépési feltételeket.','Az ünnepekhez kapcsolódó időpontoknál külön hasonlítsd össze a teljes árakat.','Mérlegeld az utazási időt, a poggyászt és a szálláshoz vezető transzfert.'],
    photo:'dubai',photoLabel:'Dubaj',days:5,rule:{kind:'season',months:[12,1,2],preferred:['dubaj','abu-dzabi']}
  },
];

const months=['január','február','március','április','május','június','július','augusztus','szeptember','október','november','december'];
const monthNumber=(s:string)=>months.indexOf(s.trim().toLocaleLowerCase('hu'))+1;
export function seasonMonths(season:string):number[]{
  const results=new Set<number>();
  for(const entry of season.split(',')){
    const parts=entry.trim().split(/[–—-]/);
    if(parts.length>2)continue;
    const a=monthNumber(parts[0]),b=parts.length===2?monthNumber(parts[1]):a;
    if(!a||!b)continue;
    let m=a;
    for(let n=0;n<12;n++){
      results.add(m);
      if(m===b)break;
      m=m%12+1;
    }
  }
  return [...results];
}
export function themeDestinations(all:Destination[],theme:Theme):Destination[]{
  const rule=theme.rule;
  if(rule.kind==='budget')return all.filter(d=>d.high<=rule.dailyCap&&!rule.excludeCountries.includes(d.country))
    .sort((a,b)=>a.high-b.high||a.low-b.low||a.name.localeCompare(b.name,'hu'));
  if(rule.kind==='category')return all.filter(d=>d.category===rule.category);
  if(rule.kind==='curated')return rule.slugs.flatMap(slug=>{const d=all.find(x=>x.slug===slug);return d?[d]:[]});
  const overlap=(d:Destination)=>seasonMonths(d.season).filter(m=>rule.months.includes(m)).length;
  const preference=(d:Destination)=>{const index=rule.preferred.indexOf(d.slug);return index<0?Number.MAX_SAFE_INTEGER:index};
  return all.filter(d=>overlap(d)>0).sort((a,b)=>preference(a)-preference(b)||overlap(b)-overlap(a)||a.high-b.high||a.name.localeCompare(b.name,'hu')).slice(0,12);
}
export function themeHref(theme:Pick<Theme,'slug'>){return themeBase+'/'+theme.slug;}
export function themesForDestination(all:Destination[],slug:string){return themes.filter(t=>themeDestinations(all,t).some(d=>d.slug===slug));}
