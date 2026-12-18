import React, { useMemo, useState } from 'react';
import { Check, Download, Search, Upload } from 'lucide-react';
import { Product, ProductCategory } from '../types';
import { isProductFree, searchAndRankProducts, triggerFreeDxfDownload } from '../utils/dxfFiles';
import { formatPkr } from '../utils/whatsapp';
import { ProductVisual } from './ProductVisual';

interface ProductCatalogProps {
  products: Product[];
  activeCategory: 'All' | ProductCategory;
  onCategoryChange: (cat: 'All' | ProductCategory) => void;
  onSelectProduct: (product: Product) => void;
  onSwitchToCustomOrder: () => void;
}

const CATEGORY_TABS: Array<{ id: 'All' | ProductCategory; label: string }> = [
  { id: 'All', label: 'All Designs' },
  { id: 'Free DXF Files', label: 'Free DXF Files (مفت فائلیں)' },
  { id: 'Wall Frames', label: 'Wall Frames (وال فریم)' },
  { id: 'Islamic Calligraphy', label: 'Islamic Calligraphy (خطاطی)' },
  { id: 'Jali Gates & Darwaza', label: 'Jali Gates & Darwaza (جالی اور دروازہ)' },
  { id: 'Animals & Nature', label: 'Animals & Nature' },
  { id: 'DXF Bundles', label: 'DXF Bundles' },
];

export const ProductCatalog: React.FC<ProductCatalogProps> = ({
  products,
  activeCategory,
  onCategoryChange,
  onSelectProduct,
  onSwitchToCustomOrder,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [downloadedId, setDownloadedId] = useState<string | null>(null);

  const filteredProducts = useMemo(
    () => searchAndRankProducts(products, searchQuery, activeCategory),
    [products, activeCategory, searchQuery]
  );

  const handleFreeDownload = async (product: Product) => {
    await triggerFreeDxfDownload(product);
    setDownloadedId(product.id);
    setTimeout(() => {
      setDownloadedId((current) => (current === product.id ? null : current));
    }, 2500);
  };

  return (
    <section id="collection" className="border-b border-white/[0.08] bg-[#09090b] py-16 sm:py-20">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-xs font-medium tracking-[0.16em] uppercase text-[#f59e0b]">
              Ready-to-Buy &amp; Free DXF Storefront · ریڈی میڈ اور مفت فائلیں
            </p>
            <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-[#e2e8f0] sm:text-4xl [text-wrap:balance]">
              CNC Laser DXF Files &amp; Metal Art Catalog
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative w-full sm:w-72">
              <label htmlFor="catalog-search" className="sr-only">
                Search designs
              </label>
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94a3b8]"
                aria-hidden="true"
              />
              <input
                id="catalog-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search wall decoration, gate, free DXF..."
                className="w-full rounded-md border border-white/10 bg-[#121216] py-2.5 pl-9 pr-3 text-sm text-[#e2e8f0] placeholder:text-[#64748b] transition-colors focus:border-[#f59e0b]"
              />
            </div>

            <button
              type="button"
              onClick={onSwitchToCustomOrder}
              className="btn-laser inline-flex items-center gap-2 rounded-md border border-[#f59e0b]/45 bg-[#121216] px-4 py-2.5 text-xs font-semibold text-[#f59e0b] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Upload className="h-3.5 w-3.5" aria-hidden="true" />
              Custom DXF Order
            </button>
          </div>
        </div>

        <div
          role="tablist"
          aria-label="Design categories"
          className="mt-8 flex flex-wrap items-center gap-2 border-b border-white/[0.08] pb-4"
        >
          {CATEGORY_TABS.map((tab) => {
            const isActive = activeCategory === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => onCategoryChange(tab.id)}
                className={`btn-laser rounded-md px-3.5 py-2 text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? 'bg-gradient-to-r from-[#f59e0b] to-[#ea580c] text-[#09090b] font-semibold'
                    : 'border border-white/[0.08] bg-[#121216] text-[#94a3b8] hover:border-[#f59e0b]/40 hover:text-[#e2e8f0]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {filteredProducts.length === 0 ? (
          <div className="mt-12 rounded-xl border border-white/[0.08] bg-[#121216]/85 px-6 py-14 text-center backdrop-blur-md">
            <p className="font-display text-2xl text-[#e2e8f0]">
              No matching designs in this category
            </p>
            <p className="mt-2 text-sm text-[#94a3b8]">
              Need a custom picture converted into a DXF file? Open our dedicated Custom Order
              Studio.
            </p>
            <button
              type="button"
              onClick={onSwitchToCustomOrder}
              className="btn-laser mt-5 inline-flex items-center gap-2 rounded-md bg-gradient-to-r from-[#f59e0b] to-[#ea580c] px-5 py-2.5 text-xs font-semibold text-[#09090b] cursor-pointer"
            >
              Open Custom DXF Order Studio
            </button>
          </div>
        ) : (
          <div
            data-testid="product-grid"
            className="mt-10 grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3"
          >
            {filteredProducts.map((product, index) => {
              const freeItem = isProductFree(product);
              const isDownloaded = downloadedId === product.id;

              return (
                <article
                  key={product.id}
                  style={{ animationDelay: `${Math.min(index * 60, 300)}ms` }}
                  className="group animate-fade-up flex flex-col overflow-hidden rounded-xl border border-white/10 bg-[#121216]/85 backdrop-blur-md transition-all duration-200 ease-out hover:-translate-y-1 hover:border-[#f59e0b]/55 hover:shadow-[0_12px_32px_-10px_rgba(245,158,11,0.22)]"
                >
                  {/* Clean contrasting 2D preview frame */}
                  <div className="relative aspect-[4/3] w-full overflow-hidden border-b border-white/[0.08] bg-[#e2e8f0]">
                    <ProductVisual
                      imageUrl={product.imageUrl}
                      title={product.title}
                      category={product.category}
                      className="transition-transform duration-300 ease-out group-hover:scale-[1.05]"
                    />
                    {freeItem && (
                      <span className="absolute top-3 left-3 rounded bg-[#09090b]/90 px-2.5 py-1 font-mono text-[11px] font-semibold tracking-wide text-[#f59e0b] border border-[#f59e0b]/50">
                        FREE DXF · مفت
                      </span>
                    )}
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      <div className="flex items-center gap-2 text-xs text-[#94a3b8]">
                        <span className="truncate">{product.category}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono text-[#f59e0b] shrink-0">{product.format}</span>
                      </div>

                      <h3 className="mt-2 font-display text-xl font-semibold leading-snug text-[#e2e8f0]">
                        {product.title}
                      </h3>

                      {product.urduTitle && (
                        <p dir="rtl" className="font-urdu mt-0.5 text-right text-sm text-[#cbd5e1]">
                          {product.urduTitle}
                        </p>
                      )}

                      <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#94a3b8]">
                        {product.description}
                      </p>
                    </div>

                    <div className="mt-5 flex items-center justify-between gap-3 border-t border-white/[0.08] pt-4">
                      {freeItem ? (
                        <>
                          <div className="min-w-0">
                            <span className="block font-mono text-base font-semibold text-emerald-400">
                              FREE · مفت
                            </span>
                            {product.dxfFileName && (
                              <span className="block truncate font-mono text-[10px] text-[#94a3b8]">
                                {product.dxfFileName}
                              </span>
                            )}
                          </div>

                          <button
                            type="button"
                            onClick={() => handleFreeDownload(product)}
                            className="btn-laser inline-flex items-center gap-1.5 rounded-md bg-gradient-to-r from-[#f59e0b] to-[#ea580c] px-3.5 py-2 text-xs font-semibold text-[#09090b] whitespace-nowrap shrink-0 cursor-pointer"
                          >
                            {isDownloaded ? (
                              <>
                                <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                                Downloaded!
                              </>
                            ) : (
                              <>
                                <Download className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                                Download Free DXF
                              </>
                            )}
                          </button>
                        </>
                      ) : (
                        <>
                          <span className="font-mono text-base font-semibold text-[#f59e0b] tabular-nums">
                            {formatPkr(product.pricePkr)}
                          </span>

                          <button
                            type="button"
                            onClick={() => onSelectProduct(product)}
                            className="btn-laser rounded-md bg-gradient-to-r from-[#f59e0b] to-[#ea580c] px-4 py-2 text-xs font-semibold text-[#09090b] whitespace-nowrap shrink-0 cursor-pointer"
                          >
                            Order Now / خریدیں
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};
