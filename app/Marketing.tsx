"use client";
import { usePathname } from "next/navigation";
import Drive from "./Drive";
export default function Marketing() {
  return usePathname().startsWith("/admin") ? null : <Drive />;
}
