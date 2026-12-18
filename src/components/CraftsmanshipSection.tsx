import React, { useRef } from 'react';
import { WHATSAPP_DISPLAY_NUMBER } from '../utils/whatsapp';

interface CraftsmanshipSectionProps {
  onSecretTripleClick: () => void;
}

export const CraftsmanshipSection: React.FC<CraftsmanshipSectionProps> = ({
  onSecretTripleClick,
}) => {
  const clickTimestampsRef = useRef<number[]>([]);

  const handleCopyrightClick = (e: React.MouseEvent<HTMLParagraphElement>) => {
    const now = Date.now();
    const recent = clickTimestampsRef.current.filter((ts) => now - ts < 900);
    recent.push(now);
    clickTimestampsRef.current = recent;

    if (e.detail >= 3 || recent.length >= 3) {
      clickTimestampsRef.current = [];
      onSecretTripleClick();
    }
  };

  return (
    <>
      <section
        id="craftsmanship"
        className="border-b border-white/[0.08] bg-[#09090b] py-16 sm:py-20"
      >
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-medium tracking-[0.16em] uppercase text-[#f59e0b]">
              CNC Laser Standards · لیزر کٹنگ معیار
            </p>
            <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-[#e2e8f0] sm:text-4xl [text-wrap:balance]">
              Built for Fiber Laser Shops, Gates &amp; Luxury Interiors
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            <div className="rounded-xl border border-white/10 bg-[#121216]/85 p-6 backdrop-blur-md">
              <p className="font-mono text-xs text-[#f59e0b]">01 · Closed Vector Polylines</p>
              <h3 className="mt-2 font-display text-xl font-semibold text-[#e2e8f0]">
                Clean .DXF / .CDR / .SVG Files
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#94a3b8]">
                Zero open paths or duplicate nodes. Scaled cleanly in Feet and Inches so your CNC
                fiber laser or plasma cutter starts immediately without cleanup.
              </p>
            </div>

            <div className="rounded-xl border border-white/10 bg-[#121216]/85 p-6 backdrop-blur-md">
              <p className="font-mono text-xs text-[#f59e0b]">02 · MS, GI &amp; Stainless Steel</p>
              <h3 className="mt-2 font-display text-xl font-semibold text-[#e2e8f0]">
                Darwaza, Jali Gates &amp; Wall Art
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#94a3b8]">
                Heavy-duty Mild Steel, rust-resistant GI/Silver, and 304 Stainless Steel fabrication
                available locally in Gujar Khan &amp; Rawalpindi.
              </p>
            </div>

            <div className="rounded-xl border border-white/10 bg-[#121216]/85 p-6 backdrop-blur-md">
              <p className="font-mono text-xs text-[#f59e0b]">03 · 10h Standard &amp; 4h Express</p>
              <h3 className="mt-2 font-display text-xl font-semibold text-[#e2e8f0]">
                Worldwide Digital Delivery
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#94a3b8]">
                Receive custom DXF conversions directly on WhatsApp in 10 hours standard—or choose
                Urgent 4-Hour Express for rush fabrication jobs.
              </p>
            </div>
          </div>
        </div>
      </section>

      <footer className="bg-[#08080a] py-10">
        <div className="mx-auto flex max-w-[1200px] flex-col items-start justify-between gap-4 px-4 sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <div>
            <p
              onClick={handleCopyrightClick}
              className="select-none text-xs text-[#94a3b8]"
            >
              © DXF Custom Files. All rights reserved.
            </p>
            <p className="mt-1 text-[11px] text-[#64748b]">
              Serving Gujar Khan, Rawalpindi &amp; Worldwide Digital Delivery
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs text-[#94a3b8]">
            <a href="#collection" className="hover:text-[#f59e0b]">
              Ready Designs
            </a>
            <a
              href={`https://wa.me/92${WHATSAPP_DISPLAY_NUMBER.slice(1)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="font-mono hover:text-[#f59e0b]"
            >
              WhatsApp: {WHATSAPP_DISPLAY_NUMBER}
            </a>
          </div>
        </div>
      </footer>
    </>
  );
};
