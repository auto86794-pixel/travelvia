import "@fontsource-variable/manrope";
import "@fontsource-variable/source-serif-4";
import "@fontsource-variable/source-serif-4/wght-italic.css";
import Drive from "./Drive";
import "./style.css";
import type { Metadata } from "next";
import {seo,JsonLd,base} from "./seo";
export const metadata: Metadata = {
  metadataBase: new URL("https://www.travelvia.hu"),
  ...seo("TravelVia – Repülőjegykereső és utazástervező", "Fedezz fel 50 úti célt, hasonlíts össze repülőjegyeket és tervezz utazást Debrecenből, Budapestről vagy Bécsből.", "/"),
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="hu">
      <body>
        <JsonLd data={{"@context":"https://schema.org","@type":"WebSite",name:"TravelVia",url:base,inLanguage:"hu"}}/>
        {children}
        <Drive />
      </body>
    </html>
  );
}
