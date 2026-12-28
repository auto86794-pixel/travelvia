import "@fontsource-variable/manrope";
import "@fontsource-variable/source-serif-4";
import "@fontsource-variable/source-serif-4/wght-italic.css";
import Drive from "./Marketing";
import "./style.css";
import type { Metadata } from "next";
export const metadata: Metadata = {
  metadataBase: new URL("https://www.travelvia.hu"),
  title: "TravelVia – Utazz okosabban",
  description: "Utazástervezés Debrecenből, Budapestről és Bécsből.",
  alternates: { canonical: "/" },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="hu">
      <body>
        {children}
        <Drive />
      </body>
    </html>
  );
}
