"use client";

import { useRef, useEffect } from "react";
import Image from "next/image";
import { useParallaxAnimation } from "@/components/Animations/useGSAPAnimations";
import gsap from "gsap";

interface HeroImageProps {
  src: string;
  month: string;
  year: number;
  accentColor: string;
}

const MONTHS_FULL: Record<string, string> = {
  january: "January", february: "February", march: "March", april: "April",
  may: "May", june: "June", july: "July", august: "August",
  september: "September", october: "October", november: "November", december: "December",
};

export default function HeroImage({ src, month, year, accentColor }: HeroImageProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const monthLabelRef = useRef<HTMLDivElement>(null);

  useParallaxAnimation(containerRef as React.RefObject<HTMLElement | null>);

  useEffect(() => {
    if (monthLabelRef.current) {
      gsap.fromTo(
        monthLabelRef.current,
        { opacity: 0, y: 20 },
        { opacity: 1, y: 0, duration: 0.5, delay: 0.1, ease: "power3.out" }
      );
    }
  }, [month, year]);

  return (
    <div
      ref={containerRef}
      className="relative w-full h-full overflow-hidden rounded-2xl md:rounded-3xl group cursor-default"
      style={{ minHeight: 260 }}
    >
      {/* Parallax image */}
      <div className="parallax-img absolute inset-0 will-change-transform scale-[1.08]">
        <Image
          src={src}
          alt={`${month} ${year} hero image`}
          fill
          className="object-cover transition-transform duration-700 group-hover:scale-105"
          priority
          sizes="(max-width: 768px) 100vw, 50vw"
        />
      </div>

      {/* Gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/10 via-transparent to-black/60 pointer-events-none" />

      {/* Spiral binding top */}
      <div className="absolute top-0 left-0 right-0 flex justify-center pt-1 z-20">
        <div className="flex gap-2.5">
          {Array.from({ length: 12 }).map((_, i) => (
            <div
              key={i}
              className="w-4 h-5 rounded-full border-2 border-white/50 bg-white/20 backdrop-blur-sm"
              style={{ boxShadow: "0 2px 4px rgba(0,0,0,0.3)" }}
            />
          ))}
        </div>
      </div>

      {/* Month label */}
      <div
        ref={monthLabelRef}
        className="absolute bottom-6 right-6 text-right z-10"
      >
        <div
          className="inline-block px-5 py-3 rounded-xl backdrop-blur-md"
          style={{ backgroundColor: accentColor + "cc" }}
        >
          <p className="text-white/90 text-xs font-semibold tracking-[0.2em] uppercase leading-none mb-1">
            {year}
          </p>
          <p className="text-white text-2xl font-black tracking-tight leading-none uppercase">
            {MONTHS_FULL[month.toLowerCase()] || month}
          </p>
        </div>
      </div>

      {/* Subtle vignette top corners */}
      <div className="absolute inset-0 pointer-events-none"
        style={{
          background: "radial-gradient(ellipse at top, transparent 40%, rgba(0,0,0,0.25) 100%)"
        }}
      />
    </div>
  );
}
