"use client";

import React from "react";
import { CloseIcon } from "./Icons";

interface SizeGuideModalProps {
  open: boolean;
  onClose: () => void;
}

export function SizeGuideModal({ open, onClose }: SizeGuideModalProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-[#1A1410]/50 backdrop-blur-[2px]"
        onClick={onClose}
      />

      <div className="relative z-10 w-full max-w-lg bg-[#FBF8F3] border border-[#E2D8CA] rounded-lg shadow-2xl overflow-hidden">
        <div className="px-6 py-4 bg-[#064E3B] text-white flex items-center justify-between">
          <div>
            <h3 className="font-serif text-lg font-medium">
              MA AYUK Size &amp; Fit Guide
            </h3>
            <p className="text-[11px] font-mono text-[#C59B43]">
              Women &middot; Men &middot; Children
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 text-white/80 hover:text-white cursor-pointer"
            aria-label="Close size guide"
          >
            <CloseIcon className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6 max-h-[75vh] overflow-y-auto text-xs">
          {/* Apparel Table */}
          <div className="space-y-2">
            <h4 className="font-semibold uppercase tracking-[0.14em] text-[#064E3B]">
              Dresses &amp; Tailoring (cm / inches)
            </h4>
            <div className="overflow-x-auto border border-[#E2D8CA] bg-white">
              <table className="w-full text-left font-mono text-[11px]">
                <thead className="bg-[#F3ECE1] text-[#1A1410]">
                  <tr>
                    <th className="px-3 py-2">Size</th>
                    <th className="px-3 py-2">Chest</th>
                    <th className="px-3 py-2">Waist</th>
                    <th className="px-3 py-2">Hip</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F0E8DC]">
                  <tr>
                    <td className="px-3 py-2 font-semibold">XS</td>
                    <td className="px-3 py-2">82 cm / 32&quot;</td>
                    <td className="px-3 py-2">66 cm / 26&quot;</td>
                    <td className="px-3 py-2">90 cm / 35&quot;</td>
                  </tr>
                  <tr>
                    <td className="px-3 py-2 font-semibold">S</td>
                    <td className="px-3 py-2">88 cm / 34.5&quot;</td>
                    <td className="px-3 py-2">72 cm / 28.5&quot;</td>
                    <td className="px-3 py-2">96 cm / 38&quot;</td>
                  </tr>
                  <tr>
                    <td className="px-3 py-2 font-semibold">M</td>
                    <td className="px-3 py-2">94 cm / 37&quot;</td>
                    <td className="px-3 py-2">78 cm / 31&quot;</td>
                    <td className="px-3 py-2">102 cm / 40&quot;</td>
                  </tr>
                  <tr>
                    <td className="px-3 py-2 font-semibold">L</td>
                    <td className="px-3 py-2">102 cm / 40&quot;</td>
                    <td className="px-3 py-2">86 cm / 34&quot;</td>
                    <td className="px-3 py-2">110 cm / 43&quot;</td>
                  </tr>
                  <tr>
                    <td className="px-3 py-2 font-semibold">XL</td>
                    <td className="px-3 py-2">110 cm / 43&quot;</td>
                    <td className="px-3 py-2">94 cm / 37&quot;</td>
                    <td className="px-3 py-2">118 cm / 46.5&quot;</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Shoes & Kids */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-3.5 bg-white border border-[#E2D8CA] space-y-1.5">
              <h4 className="font-semibold uppercase tracking-[0.12em] text-[#064E3B]">
                Footwear (EU)
              </h4>
              <p className="text-[#6E6259] leading-relaxed">
                Women: <strong>36–41</strong> (true to EU size). Men:{" "}
                <strong>40–45</strong>. Kids: <strong>28–35</strong>. If between
                sizes, size up.
              </p>
            </div>
            <div className="p-3.5 bg-white border border-[#E2D8CA] space-y-1.5">
              <h4 className="font-semibold uppercase tracking-[0.12em] text-[#064E3B]">
                Children (Age)
              </h4>
              <p className="text-[#6E6259] leading-relaxed">
                <strong>4Y</strong> (3–4 yrs), <strong>6Y</strong> (5–6 yrs),{" "}
                <strong>8Y</strong> (7–8 yrs), <strong>10Y</strong> (9–10 yrs),{" "}
                <strong>12Y</strong> (11–12 yrs).
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
