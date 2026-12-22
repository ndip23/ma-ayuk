"use client";

import React, { useEffect, useState } from "react";
import { Audience, Category } from "@/data/products";
import { useStore } from "@/context/StoreContext";

interface Slide {
  id: string;
  headline: string;
  subtext: string;
  ctaLabel: string;
  audience: Audience;
  category: Category;
  image: string;
  badge: string;
}

const SLIDES: Slide[] = [
  {
    id: "wholesale",
    headline: "Buying for your shop?",
    subtext: "Wholesale prices drop automatically as quantity goes up.",
    ctaLabel: "See wholesale deals",
    audience: "All",
    category: "All",
    image: "/images/photos/womens-dresses-1.jpg",
    badge: "Up to 35% Off Bulk Orders",
  },
  {
    id: "dresses",
    headline: "Dresses in every color.",
    subtext:
      "Switch colors live on any dress—available in single pieces or 5+, 10+, and 20+ wholesale packs.",
    ctaLabel: "Shop dresses",
    audience: "Women",
    category: "Dresses",
    image: "/images/photos/womens-dresses-2.jpg",
    badge: "Women's Dresses",
  },
  {
    id: "shoes",
    headline: "Shoes for the whole family.",
    subtext:
      "Heels, leather slippers, men's sneakers, and kids' court shoes with fast delivery across Africa.",
    ctaLabel: "Shop shoes",
    audience: "All",
    category: "Shoes",
    image: "/images/photos/mens-shoes-1.jpg",
    badge: "Women · Men · Children",
  },
];

export function HeroCarousel() {
  const { setActiveAudience, setActiveCategory } = useStore();
  const [index, setIndex] = useState(0);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  // Automatic continuous carousel every 4 seconds
  useEffect(() => {
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % SLIDES.length);
    }, 4000);
    return () => clearInterval(timer);
  }, []);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ x: -py * 14, y: px * 16 });
  };

  const resetTilt = () => setTilt({ x: 0, y: 0 });

  const handleCta = (slide: Slide) => {
    setActiveAudience(slide.audience);
    setActiveCategory(slide.category);
    const el = document.getElementById("collection");
    el?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section className="relative bg-[#F5F1EB] border-b border-[#E2D8CA] overflow-hidden">
      {/* Sliding Track */}
      <div className="overflow-hidden">
        <div
          className="flex transition-transform duration-700 ease-in-out"
          style={{ transform: `translateX(-${index * 100}%)` }}
        >
          {SLIDES.map((slide) => (
            <div
              key={slide.id}
              className="w-full shrink-0 grid grid-cols-1 lg:grid-cols-12 min-h-[420px] lg:min-h-[480px]"
            >
              {/* Left: Clean Cream Editorial Panel */}
              <div className="lg:col-span-6 px-5 sm:px-14 lg:px-20 pt-10 pb-14 lg:py-16 flex flex-col justify-center items-start space-y-4 sm:space-y-5">
                <span className="text-[10px] sm:text-[11px] font-mono uppercase tracking-[0.16em] text-[#064E3B] font-semibold bg-[#E4EDE7] px-3 py-1 rounded-full">
                  {slide.badge}
                </span>

                <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-[#141414] leading-[1.08] max-w-md">
                  {slide.headline}
                </h1>

                <p className="text-sm sm:text-lg text-[#4A453E] max-w-md leading-relaxed">
                  {slide.subtext}
                </p>

                <div className="pt-1 sm:pt-2">
                  <button
                    type="button"
                    onClick={() => handleCta(slide)}
                    className="px-6 sm:px-7 py-3 sm:py-3.5 bg-[#1B6B2F] hover:bg-[#064E3B] text-white text-xs sm:text-sm font-semibold rounded-lg shadow-sm transition-colors cursor-pointer"
                  >
                    {slide.ctaLabel}
                  </button>
                </div>
              </div>

              {/* Right: 3D Interactive Studio Visual */}
              <div
                onMouseMove={handleMouseMove}
                onMouseLeave={resetTilt}
                className="lg:col-span-6 relative bg-[#064E3B] h-[300px] sm:h-[380px] lg:h-[480px] overflow-hidden flex items-center justify-center p-6 sm:p-10 perspective-1200"
              >
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(197,155,67,0.22)_0%,transparent_70%)] pointer-events-none" />
                <div
                  className="relative z-10 w-full h-full flex items-center justify-center preserve-3d transition-transform duration-200 ease-out"
                  style={{
                    transform: `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
                  }}
                >
                  <div className="w-full h-full flex items-center justify-center animate-float-3d">
                    <img
                      src={slide.image}
                      alt={slide.headline}
                      style={{ transform: "translateZ(36px)" }}
                      className="w-full h-full object-contain drop-shadow-[0_24px_32px_rgba(0,0,0,0.45)]"
                    />
                  </div>
                </div>
                {/* 3D Pedestal Shadow */}
                <div className="absolute bottom-5 w-44 h-4 rounded-full bg-black/35 blur-md pointer-events-none" />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Circular Prev / Next Arrows */}
      <button
        type="button"
        onClick={() =>
          setIndex((prev) => (prev - 1 + SLIDES.length) % SLIDES.length)
        }
        aria-label="Previous slide"
        className="hidden sm:flex absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/95 hover:bg-white text-[#141414] shadow-md items-center justify-center text-lg font-medium transition-transform hover:scale-105 cursor-pointer"
      >
        &lsaquo;
      </button>
      <button
        type="button"
        onClick={() => setIndex((prev) => (prev + 1) % SLIDES.length)}
        aria-label="Next slide"
        className="hidden sm:flex absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/95 hover:bg-white text-[#141414] shadow-md items-center justify-center text-lg font-medium transition-transform hover:scale-105 cursor-pointer"
      >
        &rsaquo;
      </button>

      {/* Bottom Indicator Dots */}
      <div className="absolute bottom-4 left-5 sm:left-14 lg:left-20 flex items-center gap-2 z-10">
        {SLIDES.map((s, i) => (
          <button
            key={s.id}
            type="button"
            onClick={() => setIndex(i)}
            aria-label={`Slide ${i + 1}`}
            className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
              i === index
                ? "w-7 bg-[#1B6B2F]"
                : "w-2 bg-[#C8BFB2] hover:bg-[#1B6B2F]/60"
            }`}
          />
        ))}
      </div>
    </section>
  );
}
