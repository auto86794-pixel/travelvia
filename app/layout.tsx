import "@fontsource-variable/manrope";
import "@fontsource-variable/source-serif-4";
import "@fontsource-variable/source-serif-4/wght-italic.css";
import "./style.css";
import Pwa from "./Pwa";
import type { Metadata } from "next";
import {seo,JsonLd,base} from "./seo";
export const metadata: Metadata = {
  metadataBase: new URL(base),
  manifest: "/manifest.webmanifest",
  appleWebApp: {capable:true, title:"TravelVia", statusBarStyle:"default"},
  icons: {apple:"/pwa/icon-180.png"},
  ...seo("TravelVia – Repülőjegykereső és utazástervező", "Ingyenes repülőjegykereső és utazástervező: útikalauzok, költségbecslés és utazási asszisztens Debrecenből, Budapestről vagy Bécsből.", "/"),
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="hu">
      <body>
        <JsonLd data={{"@context":"https://schema.org","@type":"WebSite",name:"TravelVia",url:base,inLanguage:"hu",publisher:{"@id":base+"/#organization"}}}/>
        <JsonLd data={{"@context":"https://schema.org","@type":"Organization","@id":base+"/#organization",name:"TravelVia",url:base}}/>
        {children}
        <Pwa/>
      </body>
    </html>
  );
}
