import React from "react";

const links = [
  { label: "Assistant", href: "#" },
  { label: "Products", href: "#" },
  { label: "Try-On", href: "#" },
];

export default function Navbar() {
  return (
    <header className="sticky top-0 z-40 border-b border-rose-100 bg-white/80 backdrop-blur">
      <nav className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-rose-400 to-orange-300 text-sm font-bold text-white">
            G
          </div>
          <div>
            <p className="font-display text-xl leading-none text-stone-900">GlowAI</p>
            <p className="text-[10px] uppercase tracking-[0.18em] text-rose-400">AI Makeup Assistant</p>
          </div>
        </div>

        <div className="hidden items-center gap-2 sm:flex">
          {links.map((link) => (
            <a
              key={link.label}
              href={link.href}
              className="rounded-full px-4 py-2 text-sm font-medium text-stone-600 transition hover:bg-rose-50 hover:text-rose-600"
            >
              {link.label}
            </a>
          ))}
        </div>
      </nav>
    </header>
  );
}
