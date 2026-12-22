"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

export function Footer() {
  const pathname = usePathname();

  if (pathname?.startsWith("/admin")) {
    return null;
  }
  return (
    <footer className="bg-[#064E3B] text-[#FBF8F3] mt-auto border-t-4 border-[#C59B43]">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 py-16 grid grid-cols-1 md:grid-cols-12 gap-12">
        <div className="md:col-span-5 space-y-4">
          <p className="font-serif text-xl font-semibold tracking-[0.24em] uppercase text-[#FBF8F3]">
            MA AYUK
          </p>
          <p className="text-sm text-[#C7BBAE] max-w-sm leading-relaxed">
            Woven in heritage, tailored for today. A contemporary African
            fashion house celebrating West &amp; Central African textiles,
            leathercraft, and modern silhouettes.
          </p>
          <p className="text-[11px] font-mono uppercase tracking-[0.18em] text-[#C59B43] pt-2">
            Douala &middot; Lagos &middot; Accra &middot; Nairobi
          </p>
        </div>

        <div className="md:col-span-2 space-y-3">
          <p className="text-[11px] uppercase tracking-[0.2em] font-semibold text-[#C59B43]">
            Departments
          </p>
          <ul className="space-y-2.5 text-sm text-[#C7BBAE]">
            <li>
              <Link href="/#collection" className="hover:text-white transition-colors">
                Women
              </Link>
            </li>
            <li>
              <Link href="/#collection" className="hover:text-white transition-colors">
                Men
              </Link>
            </li>
            <li>
              <Link href="/#collection" className="hover:text-white transition-colors">
                Children
              </Link>
            </li>
            <li>
              <Link href="/#collection" className="hover:text-white transition-colors">
                Dresses &amp; Shoes
              </Link>
            </li>
          </ul>
        </div>

        <div className="md:col-span-2 space-y-3">
          <p className="text-[11px] uppercase tracking-[0.2em] font-semibold text-[#C59B43]">
            Client Care
          </p>
          <ul className="space-y-2.5 text-sm text-[#C7BBAE]">
            <li>
              <Link href="/checkout" className="hover:text-white transition-colors">
                Dispatch &amp; Returns
              </Link>
            </li>
            <li>
              <Link href="/#philosophy" className="hover:text-white transition-colors">
                Size &amp; Fit Guide
              </Link>
            </li>
            <li>
              <Link href="/#philosophy" className="hover:text-white transition-colors">
                Fabric Care
              </Link>
            </li>
            <li>
              <a
                href="mailto:concierge@maayuk.com"
                className="hover:text-white transition-colors"
              >
                WhatsApp &amp; Studio
              </a>
            </li>
            <li>
              <Link href="/admin" className="text-[#C59B43] hover:text-white transition-colors">
                Boutique Panel
              </Link>
            </li>
          </ul>
        </div>

        <div className="md:col-span-3 space-y-3">
          <p className="text-[11px] uppercase tracking-[0.2em] font-semibold text-[#C59B43]">
            WhatsApp &amp; Dispatch
          </p>
          <p className="text-xs text-[#C7BBAE] leading-relaxed">
            Same-day rider delivery in Douala, Yaound&eacute; &amp; Lagos.
            Prices in live FCFA &amp; NGN. Orders confirmed directly on WhatsApp.
          </p>
          <p className="text-[11px] font-mono text-[#8C7A6B] pt-2">
            concierge@maayuk.com
          </p>
        </div>
      </div>

      <div className="border-t border-[#2E251F] px-4 sm:px-8 py-6">
        <div className="max-w-[1440px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] uppercase tracking-[0.18em] text-[#8C7A6B]">
          <span>&copy; 2026 MA AYUK Studio. All Rights Reserved.</span>
          <span className="font-mono text-[#C59B43]">
            Contemporary African Fashion
          </span>
        </div>
      </div>
    </footer>
  );
}
