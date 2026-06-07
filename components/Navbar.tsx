"use client";
import Link from "next/link";
import { useState } from "react";

export default function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <nav className="sticky top-0 z-50 border-b border-white/10 bg-gray-950/90 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 font-black text-xl">
          <div className="w-8 h-8 rounded-lg bg-indigo-500 flex items-center justify-center text-sm">
            🚗
          </div>
          <span className="text-white">
            KKT<span className="text-indigo-400">Carabam</span>
          </span>
        </Link>

        {/* Desktop Nav */}
        <div className="hidden md:flex items-center gap-6">
          <Link
            href="/"
            className="text-sm text-gray-400 hover:text-white transition-colors"
          >
            İlanlar
          </Link>
          <Link
            href="/galeriler"
            className="text-sm text-gray-400 hover:text-white transition-colors"
          >
            Galeriler
          </Link>
          <Link
            href="/ilan-ver"
            className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-sm font-semibold transition-colors text-white"
          >
            + İlan Ver
          </Link>
        </div>

        {/* Mobile */}
        <button
          className="md:hidden text-gray-400 hover:text-white"
          onClick={() => setOpen(!open)}
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            {open ? (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            ) : (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            )}
          </svg>
        </button>
      </div>

      {/* Mobile menu */}
      {open && (
        <div className="md:hidden border-t border-white/10 bg-gray-950 px-4 py-4 flex flex-col gap-3">
          <Link href="/" className="text-gray-400 hover:text-white" onClick={() => setOpen(false)}>İlanlar</Link>
          <Link href="/galeriler" className="text-gray-400 hover:text-white" onClick={() => setOpen(false)}>Galeriler</Link>
          <Link href="/ilan-ver" className="text-center px-4 py-2 rounded-lg bg-indigo-600 text-sm font-semibold text-white" onClick={() => setOpen(false)}>+ İlan Ver</Link>
        </div>
      )}
    </nav>
  );
}
