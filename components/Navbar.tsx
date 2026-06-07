"use client";
import Link from "next/link";
import { useState } from "react";

export default function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <nav style={{ background: "#FFFFFF", borderBottom: "1px solid #E2E8F0" }} className="sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">

        {/* Logo */}
        <Link href="/" className="flex items-center gap-2.5">
          <div style={{ background: "#DC2626" }} className="w-8 h-8 rounded-lg flex items-center justify-center text-white font-black text-sm">K</div>
          <span style={{ color: "#0F172A" }} className="font-black text-lg tracking-tight">
            KKT<span style={{ color: "#DC2626" }}>Carabam</span>
          </span>
        </Link>

        {/* Desktop Nav */}
        <div className="hidden md:flex items-center gap-1">
          <Link href="/" style={{ color: "#64748B" }} className="px-4 py-2 rounded-lg text-sm font-medium hover:bg-slate-50 hover:text-slate-900 transition-colors">
            İlanlar
          </Link>
          <Link href="/galeriler" style={{ color: "#64748B" }} className="px-4 py-2 rounded-lg text-sm font-medium hover:bg-slate-50 hover:text-slate-900 transition-colors">
            Galeriler
          </Link>
          <div style={{ width: "1px", background: "#E2E8F0" }} className="h-5 mx-2" />
          <Link
            href="/ilan-ver"
            style={{ background: "#DC2626", color: "white" }}
            className="px-5 py-2.5 rounded-lg text-sm font-semibold hover:opacity-90 transition-opacity"
          >
            + İlan Ver
          </Link>
        </div>

        {/* Mobile hamburger */}
        <button className="md:hidden p-2" onClick={() => setOpen(!open)} style={{ color: "#64748B" }}>
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            {open
              ? <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              : <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            }
          </svg>
        </button>
      </div>

      {/* Mobile menu */}
      {open && (
        <div style={{ borderTop: "1px solid #E2E8F0", background: "#FFFFFF" }} className="md:hidden px-4 py-3 space-y-1">
          <Link href="/" className="block px-3 py-2 rounded-lg text-sm text-slate-600 hover:bg-slate-50" onClick={() => setOpen(false)}>İlanlar</Link>
          <Link href="/galeriler" className="block px-3 py-2 rounded-lg text-sm text-slate-600 hover:bg-slate-50" onClick={() => setOpen(false)}>Galeriler</Link>
          <Link href="/ilan-ver" className="block px-3 py-2 rounded-lg text-sm font-semibold text-white text-center mt-2" style={{ background: "#DC2626" }} onClick={() => setOpen(false)}>+ İlan Ver</Link>
        </div>
      )}
    </nav>
  );
}
