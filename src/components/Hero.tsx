import React from 'react';
import { ArrowRight, Sparkles, Upload } from 'lucide-react';
import { ProductCategory } from '../types';

interface HeroProps {
  onBrowseReadyClick: () => void;
  onOrderCustomClick: () => void;
  onMetalGatesClick: (category: ProductCategory) => void;
}

export const Hero: React.FC<HeroProps> = ({
  onBrowseReadyClick,
  onOrderCustomClick,
  onMetalGatesClick,
}) => {
  return (
    <section
      id="top"
      className="relative overflow-hidden border-b border-white/[0.08] bg-[#09090b]"
    >
      {/* Floating laser-beam ambient glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/3 h-80 w-80 rounded-full bg-[#f59e0b]/12 blur-[110px] animate-laser-glow"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 right-1/4 h-72 w-72 rounded-full bg-[#ea580c]/12 blur-[110px] animate-laser-glow"
      />

      <div className="relative mx-auto max-w-[1200px] px-4 py-10 sm:px-6 sm:py-14 lg:px-8 lg:py-16">
        <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12 lg:gap-12">
          <div className="flex flex-col justify-center lg:col-span-6 animate-fade-up">
            <p className="text-xs font-medium tracking-[0.16em] uppercase text-[#f59e0b]">
              Serving Gujar Khan, Rawalpindi &amp; Worldwide Digital Delivery
            </p>

            <h1 className="mt-4 font-display text-4xl font-semibold leading-[1.08] tracking-tight text-[#e2e8f0] sm:text-5xl lg:text-[3.35rem] [text-wrap:balance]">
              Precision CNC DXF Files &amp; Custom Laser Metal Art
            </h1>

            <p
              dir="rtl"
              className="font-urdu mt-3 text-right text-lg sm:text-xl font-medium text-[#f59e0b]"
            >
              کسٹم ڈی ایکس ایف فائلیں اور لیزر کٹ میٹل ڈیزائن
            </p>

            <p className="mt-3 max-w-xl text-sm sm:text-base leading-relaxed text-[#94a3b8]">
              Wall Frames, Islamic Calligraphy, Jali Gates &amp; Darwaza, and Custom 2D Laser
              Stencils engineered with clean closed polylines for fiber laser fabrication.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onBrowseReadyClick}
                className="btn-laser inline-flex items-center gap-2 rounded-md bg-gradient-to-r from-[#f59e0b] to-[#ea580c] px-5 py-3 text-xs sm:text-sm font-semibold text-[#09090b] whitespace-nowrap shrink-0 cursor-pointer"
              >
                Browse Ready DXF Files
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={onOrderCustomClick}
                className="btn-laser inline-flex items-center gap-2 rounded-md border border-[#f59e0b]/55 bg-[#121216]/90 px-5 py-3 text-xs sm:text-sm font-semibold text-[#f59e0b] whitespace-nowrap shrink-0 hover:bg-[#f59e0b]/15 cursor-pointer"
              >
                <Upload className="h-4 w-4" aria-hidden="true" />
                Order Custom DXF File
              </button>

              <button
                type="button"
                onClick={() => onMetalGatesClick('Jali Gates & Darwaza')}
                className="btn-laser inline-flex items-center gap-2 rounded-md border border-white/15 bg-[#121216]/90 px-5 py-3 text-xs sm:text-sm font-medium text-[#e2e8f0] whitespace-nowrap shrink-0 hover:border-[#ea580c]/70 hover:text-[#f59e0b] cursor-pointer"
              >
                <Sparkles className="h-4 w-4 text-[#ea580c]" aria-hidden="true" />
                Metal Art &amp; Gates
              </button>
            </div>
          </div>

          <div className="lg:col-span-6 animate-zoom-in">
            <div className="group relative h-72 sm:h-96 lg:h-full lg:min-h-[420px] overflow-hidden rounded-xl border border-white/10 bg-[#121216]">
              <img
                src="/src/assets/images/dxf_hero_laser_1797569772209.jpg"
                alt="CNC Fiber Laser cutting geometric steel fretwork with glowing amber beam"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
              />
              {/* Animated laser sweep overlay */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 w-24 bg-gradient-to-r from-transparent via-[#f59e0b]/25 to-transparent animate-laser-sweep"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#09090b]/80 via-transparent to-transparent"
              />
              <div className="pointer-events-none absolute bottom-4 left-5 right-5 flex flex-wrap items-center justify-between gap-2 text-xs text-[#e2e8f0]">
                <span>Wall Frames · Calligraphy · Jali Gates · 2D Stencils</span>
                <span className="font-mono text-[#f59e0b]">.DXF · .CDR · .SVG</span>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-10 grid grid-cols-2 gap-4 border-t border-white/[0.08] pt-8 sm:grid-cols-4 sm:gap-6">
          <div>
            <p className="text-xs text-[#94a3b8]">Ready &amp; Custom Files</p>
            <p className="mt-1 text-sm font-medium text-[#e2e8f0]">
              .DXF / .CDR / .SVG Formats
            </p>
          </div>
          <div>
            <p className="text-xs text-[#94a3b8]">Turnaround Speed</p>
            <p className="mt-1 font-mono text-sm font-medium text-[#f59e0b] tabular-nums">
              10h Standard · 4h Express
            </p>
          </div>
          <div>
            <p className="text-xs text-[#94a3b8]">Custom Pamaish</p>
            <p className="mt-1 text-sm font-medium text-[#e2e8f0]">
              Feet (فٹ) &amp; Inches (انچ)
            </p>
          </div>
          <div>
            <p className="text-xs text-[#94a3b8]">Fabrication Coverage</p>
            <p className="mt-1 text-sm font-medium text-[#e2e8f0]">
              Gujar Khan · Rawalpindi · Global
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
