"use client";

import { useState } from "react";
import Link from "next/link";
import Logo from "@workspace/ui/components/logo";
import { Menu, X } from "lucide-react";

const navLinks = [
  { title: "Docs", url: "/docs" },
  { title: "Pricing", url: "/#pricing" },
];

export const Header = () => {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <>
      <nav
        aria-label="Main navigation"
        className="fixed inset-x-0 top-0 z-50 flex w-auto items-center justify-center px-5 py-4 text-black backdrop-blur-md transition-colors duration-200 md:px-10"
      >
        <div className="relative flex min-w-0 w-full max-w-6xl items-center justify-between">
          <Link
            href="/"
            aria-label="Penna home"
            onClick={() => setMenuOpen(false)}
          >
            <Logo />
          </Link>

          <div className="hidden items-center gap-7 text-sm font-medium md:flex">
            {navLinks.map((link) => (
              <Link
                key={link.title}
                href={link.url}
                className="text-black/65 transition-colors hover:text-black"
              >
                {link.title}
              </Link>
            ))}
            <Link
              href="/login"
              className="text-black/65 transition-colors hover:text-black"
            >
              Log in
            </Link>
            <Link
              href="/login"
              className="inline-flex h-10 items-center rounded-md bg-black px-4 text-sm font-medium text-white transition-colors hover:bg-black/80 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
            >
              Start free
            </Link>
          </div>

          <button
            type="button"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            aria-controls="mobile-navigation"
            onClick={() => setMenuOpen((open) => !open)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-md text-black transition-colors hover:bg-black/5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black md:hidden"
          >
            {menuOpen ? <X size={19} /> : <Menu size={19} />}
          </button>
        </div>
      </nav>

      {menuOpen && (
        <nav
          id="mobile-navigation"
          aria-label="Mobile navigation"
          className="fixed inset-x-0 top-[72px] z-40 max-h-[calc(100dvh-72px)] overflow-y-auto overscroll-contain bg-white px-5 pb-5 pt-3 shadow-md md:hidden"
        >
          <div className="mx-auto flex max-w-6xl flex-col">
            {navLinks.map((link) => (
              <Link
                key={link.title}
                href={link.url}
                onClick={() => setMenuOpen(false)}
                className="py-3 text-base text-black/75"
              >
                {link.title}
              </Link>
            ))}
            <Link
              href="/login"
              onClick={() => setMenuOpen(false)}
              className="py-3 text-base text-black/75"
            >
              Log in
            </Link>
            <Link
              href="/login"
              onClick={() => setMenuOpen(false)}
              className="mt-4 inline-flex h-11 items-center justify-center rounded-md bg-black text-base font-medium text-white"
            >
              Start free
            </Link>
          </div>
        </nav>
      )}
    </>
  );
};
