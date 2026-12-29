"use client";
import { useEffect, useState } from "react";
import Script from "next/script";
import {usePathname} from "next/navigation";
const enabled = process.env.NEXT_PUBLIC_TRAVELPAYOUTS_DRIVE_ENABLED === "true";
const url = process.env.NEXT_PUBLIC_TRAVELPAYOUTS_DRIVE_URL;
export default function Drive() {
  const pathname=usePathname();
  const [choice, setChoice] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    try {
      setChoice(localStorage.getItem("travelvia-marketing"));
    } catch {}
    setReady(true);
  }, []);
  function save(v: string) {
    try {
      localStorage.setItem("travelvia-marketing", v);
    } catch {}
    const revoke = choice === "yes" && v === "no";
    setChoice(v);
    setOpen(false);
    if (revoke) window.location.reload();
  }
  if (!enabled || !url || !ready || pathname==='/fiok' || pathname?.startsWith('/fiok/') || pathname==='/admin' || pathname?.startsWith('/admin/')) return null;
  return (
    <>
      {choice === "yes" && (
        <Script
          id="travelpayouts-drive"
          src={url}
          strategy="afterInteractive"
          data-cmp-ab="2"
        />
      )}
      {(choice === null || open) && (
        <aside
          role="dialog"
          aria-label="Marketing adatkezelés"
          style={{
            position: "fixed",
            bottom: 55,
            left: 16,
            right: 16,
            maxWidth: 560,
            zIndex: 9999,
            background: "#fff",
            color: "#103c45",
            padding: 20,
            borderRadius: 12,
            boxShadow: "0 4px 24px #0003",
          }}
        >
          <strong>Partneri ajánlatok és adatkezelés</strong>
          <p>
            A Travelpayouts külső marketing szkriptje partneri ajánlatokat
            jeleníthet meg és követheti a foglalásokhoz kapcsolódó aktivitást.
            Csak hozzájárulásoddal töltjük be. A beállítás bármikor módosítható.{" "}
            <a
              href="https://www.travelpayouts.com/privacy-policy"
              target="_blank"
              rel="noreferrer"
            >
              Partner adatvédelmi tájékoztatója
            </a>
          </p>
          <button onClick={() => save("yes")}>Engedélyezem</button>{" "}
          <button onClick={() => save("no")}>Elutasítom</button>
        </aside>
      )}
      <button
        style={{
          position: "fixed",
          bottom: 12,
          left: 12,
          zIndex: 9998,
          background: "#103c45",
          color: "#fff",
          padding: "8px 12px",
          borderRadius: 8,
        }}
        onClick={() => setOpen(!open)}
      >
        Adatvédelmi beállítások
      </button>
    </>
  );
}
