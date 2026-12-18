import React from 'react';
import { ProductCategory } from '../types';

export type ActivePageView = 'home' | 'custom-order';

interface HeaderProps {
  activeView: ActivePageView;
  onNavigateHome: (sectionId?: string, categoryFilter?: 'All' | ProductCategory) => void;
  onNavigateCustomOrder: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeView,
  onNavigateHome,
  onNavigateCustomOrder,
}) => {
  return (
    <header className="sticky top-0 z-40 border-b border-white/[0.08] bg-[#09090b]/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={() => onNavigateHome('top', 'All')}
          className="font-display text-xl sm:text-2xl font-semibold tracking-tight text-[#e2e8f0] whitespace-nowrap shrink-0 transition-colors hover:text-[#f59e0b] cursor-pointer"
        >
          DXF Custom Files
        </button>

        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#94a3b8]"
        >
          <button
            type="button"
            onClick={() => onNavigateHome('collection', 'All')}
            className={`whitespace-nowrap shrink-0 transition-colors hover:text-[#f59e0b] cursor-pointer ${
              activeView === 'home' ? 'text-[#e2e8f0]' : ''
            }`}
          >
            Ready Designs
          </button>
          <button
            type="button"
            onClick={() => onNavigateHome('collection', 'Free DXF Files')}
            className="whitespace-nowrap shrink-0 transition-colors hover:text-[#f59e0b] cursor-pointer"
          >
            Free DXF Files
          </button>
          <button
            type="button"
            onClick={() => onNavigateHome('collection', 'Jali Gates & Darwaza')}
            className="whitespace-nowrap shrink-0 transition-colors hover:text-[#f59e0b] cursor-pointer"
          >
            Metal Art &amp; Gates
          </button>
          <button
            type="button"
            onClick={onNavigateCustomOrder}
            className={`whitespace-nowrap shrink-0 transition-colors hover:text-[#f59e0b] cursor-pointer ${
              activeView === 'custom-order' ? 'text-[#f59e0b] font-semibold' : ''
            }`}
          >
            Custom Order
          </button>
          <button
            type="button"
            onClick={() => onNavigateHome('craftsmanship')}
            className="whitespace-nowrap shrink-0 transition-colors hover:text-[#f59e0b] cursor-pointer"
          >
            Craftsmanship
          </button>
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onNavigateCustomOrder}
            className="btn-laser rounded-md bg-gradient-to-r from-[#f59e0b] to-[#ea580c] px-4 py-2 text-xs sm:text-sm font-semibold text-[#09090b] whitespace-nowrap shrink-0 cursor-pointer"
          >
            Order Custom DXF
          </button>
        </div>
      </div>
    </header>
  );
};
