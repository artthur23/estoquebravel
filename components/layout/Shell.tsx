"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Car, Plus } from "lucide-react";

const NAV = [
  { href: "/estoque",     label: "Estoque" },
  { href: "/estoque/novo", label: "Novo carro" },
];

export function Shell({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen" style={{ backgroundColor: "#0f172a" }}>
      <header
        className="fixed top-0 left-0 right-0 z-50 flex items-center gap-4 px-6"
        style={{ height: "64px", backgroundColor: "#1e293b", borderBottom: "1px solid #334155" }}
      >
        {/* Logo */}
        <Link href="/estoque" className="flex items-center gap-3 shrink-0">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center"
            style={{ background: "linear-gradient(135deg, #5d87ff, #3b5fd6)" }}>
            <Car className="w-[18px] h-[18px] text-white" />
          </div>
          <div className="leading-none">
            <p className="text-[15px] font-black text-white tracking-wider">BRAVEL</p>
            <p className="text-[10px] font-semibold tracking-[0.2em] uppercase" style={{ color: "#5d87ff", marginTop: "3px" }}>
              Estoque
            </p>
          </div>
        </Link>

        {/* Nav */}
        <nav className="hidden sm:flex items-center gap-1 ml-6">
          {NAV.map(({ href, label }) => {
            const active = pathname === href || (href === "/estoque" && pathname.startsWith("/estoque/") && pathname !== "/estoque/novo");
            return (
              <Link key={href} href={href}
                className="px-3.5 py-2 rounded-lg text-[13px] font-medium transition-colors"
                style={{
                  backgroundColor: active ? "#5d87ff" : "transparent",
                  color: active ? "#fff" : "#94a3b8",
                }}
              >
                {label}
              </Link>
            );
          })}
        </nav>

        <div className="flex-1" />

        {/* Quick add */}
        <Link href="/estoque/novo"
          className="inline-flex items-center gap-1.5 text-[13px] font-semibold px-4 rounded-xl shrink-0 sm:hidden"
          style={{ height: "36px", background: "linear-gradient(135deg, #5d87ff, #3b5fd6)", color: "#fff" }}>
          <Plus className="w-4 h-4" />
        </Link>

        {/* Avatar */}
        <div className="w-8 h-8 rounded-full flex items-center justify-center shrink-0"
          style={{ background: "linear-gradient(135deg, #5d87ff, #3b5fd6)", boxShadow: "0 0 0 2px rgba(93,135,255,0.25)" }}>
          <span className="text-[11px] font-black text-white select-none">BV</span>
        </div>
      </header>

      <main style={{ paddingTop: "64px" }}>
        {children}
      </main>
    </div>
  );
}
