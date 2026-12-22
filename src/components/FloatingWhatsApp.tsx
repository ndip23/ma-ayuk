"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { getWhatsAppUrl, useStore } from "@/context/StoreContext";

export function FloatingWhatsApp() {
  const pathname = usePathname();
  const { itemCount, formatPrice, total } = useStore();

  if (pathname?.startsWith("/admin")) {
    return null;
  }

  const message =
    itemCount > 0
      ? `Hello MA AYUK! I have ${itemCount} item(s) in my bag (Total: ${formatPrice(
          total
        )}) and would like assistance with my order.`
      : `Hello MA AYUK! I'm browsing your store and would like to ask about an item.`;

  return (
    <a
      href={getWhatsAppUrl(message)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with MA AYUK on WhatsApp"
      className="fixed bottom-5 right-5 z-50 group flex items-center gap-2.5 bg-[#25D366] hover:bg-[#1EBE57] text-white px-4 py-3 rounded-full shadow-[0_10px_25px_rgba(0,0,0,0.22)] transition-all duration-300 hover:scale-105"
    >
      <svg
        className="w-6 h-6 shrink-0 fill-current"
        viewBox="0 0 32 32"
        aria-hidden="true"
      >
        <path d="M16.01 2.67c-7.36 0-13.34 5.98-13.34 13.34 0 2.35.61 4.64 1.78 6.66L2.6 29.4l6.9-1.81a13.28 13.28 0 0 0 6.51 1.7c7.36 0 13.34-5.98 13.34-13.34S23.37 2.67 16.01 2.67Zm0 24.4a11.04 11.04 0 0 1-5.63-1.54l-.4-.24-4.1 1.07 1.1-3.99-.26-.41a11.06 11.06 0 0 1-1.7-5.95c0-6.11 4.97-11.08 11.08-11.08 6.11 0 11.08 4.97 11.08 11.08 0 6.11-4.97 11.06-11.17 11.06Zm6.07-8.29c-.33-.17-1.97-.97-2.27-1.08-.31-.11-.53-.17-.75.17-.22.33-.86 1.08-1.05 1.3-.19.22-.39.25-.72.08-.33-.17-1.4-.52-2.67-1.65-.99-.88-1.65-1.97-1.85-2.3-.19-.33-.02-.51.15-.68.15-.15.33-.39.5-.58.17-.19.22-.33.33-.55.11-.22.06-.42-.03-.58-.08-.17-.75-1.81-1.03-2.48-.27-.65-.55-.56-.75-.57h-.64c-.22 0-.58.08-.89.42-.31.33-1.17 1.14-1.17 2.78 0 1.64 1.19 3.22 1.36 3.44.17.22 2.35 3.59 5.69 5.03.8.34 1.42.55 1.9.7.8.25 1.52.22 2.1.13.64-.1 1.97-.81 2.25-1.59.28-.78.28-1.45.19-1.59-.08-.14-.3-.22-.63-.39Z" />
      </svg>
      <span className="hidden sm:inline text-xs font-semibold tracking-wide">
        WhatsApp Order
      </span>
    </a>
  );
}
