import { useEffect, useState } from 'react';
import { ActivePageView, Header } from './components/Header';
import { Hero } from './components/Hero';
import { ProductCatalog } from './components/ProductCatalog';
import { ProductCheckoutModal } from './components/ProductCheckoutModal';
import { CustomOrderStudio } from './components/CustomOrderStudio';
import { CraftsmanshipSection } from './components/CraftsmanshipSection';
import { OwnerAuthModal } from './components/OwnerAuthModal';
import { OwnerDashboard } from './components/OwnerDashboard';
import { INITIAL_PRODUCTS } from './data/initialProducts';
import { Product, ProductCategory, StoreSettings } from './types';
import { deleteDxfFileBlob, isProductFree } from './utils/dxfFiles';
import {
  addProductToCatalog,
  deleteProductFromCatalog,
  isAdminHash,
  loadProductsFromStorage,
  loadSettingsFromStorage,
  saveProductsToStorage,
  saveSettingsToStorage,
  updateProductInCatalog,
  updateProductPriceInCatalog,
} from './utils/whatsapp';

export default function App() {
  const [products, setProducts] = useState<Product[]>(() =>
    loadProductsFromStorage(
      typeof window !== 'undefined' ? window.localStorage : null,
      INITIAL_PRODUCTS
    )
  );
  const [settings, setSettings] = useState<StoreSettings>(() =>
    loadSettingsFromStorage(typeof window !== 'undefined' ? window.localStorage : null)
  );
  const [activeView, setActiveView] = useState<ActivePageView>('home');
  const [activeCategory, setActiveCategory] = useState<'All' | ProductCategory>('All');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [isOwnerUnlocked, setIsOwnerUnlocked] = useState(false);

  useEffect(() => {
    const checkHash = () => {
      if (isAdminHash(window.location.hash)) {
        if (!isOwnerUnlocked) {
          setShowAuthModal(true);
        }
      }
    };

    checkHash();
    window.addEventListener('hashchange', checkHash);
    return () => window.removeEventListener('hashchange', checkHash);
  }, [isOwnerUnlocked]);

  useEffect(() => {
    const canonicalUrl = `${window.location.origin}${window.location.pathname}`;
    let canonicalLink = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonicalLink) {
      canonicalLink = document.createElement('link');
      canonicalLink.rel = 'canonical';
      document.head.appendChild(canonicalLink);
    }
    canonicalLink.href = canonicalUrl;

    let ogUrlMeta = document.querySelector<HTMLMetaElement>('meta[property="og:url"]');
    if (!ogUrlMeta) {
      ogUrlMeta = document.createElement('meta');
      ogUrlMeta.setAttribute('property', 'og:url');
      document.head.appendChild(ogUrlMeta);
    }
    ogUrlMeta.content = canonicalUrl;

    const schemaPayload = {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Store',
          name: 'DXF Custom Files',
          description:
            'CNC Fiber Laser Cutting DXF Files, Metal Wall Decoration, Islamic Calligraphy, Jali Gates, and Free DXF Downloads.',
          url: canonicalUrl,
          areaServed: ['Gujar Khan', 'Rawalpindi', 'Pakistan', 'Worldwide'],
          telephone: '+923055330894',
        },
        {
          '@type': 'ItemList',
          name: 'Wall Decoration & CNC DXF Files Catalog',
          itemListElement: products.slice(0, 20).map((item, idx) => ({
            '@type': 'ListItem',
            position: idx + 1,
            item: {
              '@type': 'Product',
              name: item.title,
              category: item.category,
              description: item.description,
              image: item.imageUrl.startsWith('/')
                ? `${window.location.origin}${item.imageUrl}`
                : item.imageUrl,
              offers: {
                '@type': 'Offer',
                price: isProductFree(item) ? '0' : String(item.pricePkr),
                priceCurrency: 'PKR',
                availability: 'https://schema.org/InStock',
              },
            },
          })),
        },
      ],
    };

    let jsonLdScript = document.getElementById('dxf-schema-jsonld') as HTMLScriptElement | null;
    if (!jsonLdScript) {
      jsonLdScript = document.createElement('script');
      jsonLdScript.id = 'dxf-schema-jsonld';
      jsonLdScript.type = 'application/ld+json';
      document.head.appendChild(jsonLdScript);
    }
    jsonLdScript.textContent = JSON.stringify(schemaPayload);
  }, [products]);

  const persistProducts = (nextProducts: Product[]) => {
    setProducts(nextProducts);
    saveProductsToStorage(window.localStorage, nextProducts);
  };

  const handleUpdateSettings = (nextSettings: StoreSettings) => {
    setSettings(nextSettings);
    saveSettingsToStorage(window.localStorage, nextSettings);
  };

  const handleAddProduct = (newProduct: Product) => {
    persistProducts(addProductToCatalog(products, newProduct));
  };

  const handleUpdatePrice = (productId: string, newPricePkr: number) => {
    persistProducts(updateProductPriceInCatalog(products, productId, newPricePkr));
  };

  const handleUpdateProduct = (productId: string, updates: Partial<Product>) => {
    persistProducts(updateProductInCatalog(products, productId, updates));
  };

  const handleDeleteProduct = (productId: string) => {
    const target = products.find((p) => p.id === productId);
    if (target?.dxfFileId) {
      void deleteDxfFileBlob(target.dxfFileId);
    }
    persistProducts(deleteProductFromCatalog(products, productId));
  };

  const handleSecretTrigger = () => {
    if (isOwnerUnlocked) {
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    } else {
      setShowAuthModal(true);
    }
  };

  const handleAuthenticated = () => {
    setIsOwnerUnlocked(true);
    setShowAuthModal(false);
    setTimeout(() => {
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    }, 30);
  };

  const handleLogoutOwner = () => {
    setIsOwnerUnlocked(false);
    setShowAuthModal(false);
    if (isAdminHash(window.location.hash)) {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
  };

  const navigateHome = (sectionId?: string, categoryFilter?: 'All' | ProductCategory) => {
    if (categoryFilter) {
      setActiveCategory(categoryFilter);
    }
    setActiveView('home');
    setTimeout(() => {
      if (sectionId && sectionId !== 'top') {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }, 40);
  };

  const navigateCustomOrder = () => {
    setActiveView('custom-order');
    setTimeout(() => {
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    }, 20);
  };

  return (
    <div className="min-h-screen bg-[#09090b] text-[#e2e8f0]">
      <Header
        activeView={activeView}
        onNavigateHome={navigateHome}
        onNavigateCustomOrder={navigateCustomOrder}
      />

      <main>
        {isOwnerUnlocked && (
          <OwnerDashboard
            products={products}
            settings={settings}
            onAddProduct={handleAddProduct}
            onUpdatePrice={handleUpdatePrice}
            onUpdateProduct={handleUpdateProduct}
            onDeleteProduct={handleDeleteProduct}
            onUpdateSettings={handleUpdateSettings}
            onLogout={handleLogoutOwner}
          />
        )}

        <div className="border-b border-white/[0.06] bg-[#0e0e12]">
          <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-3 px-4 py-2.5 sm:px-6 lg:px-8">
            <div className="flex items-center gap-2" role="navigation" aria-label="Workspace switcher">
              <button
                type="button"
                onClick={() => navigateHome('top')}
                className={`btn-laser rounded-md px-3.5 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                  activeView === 'home'
                    ? 'bg-gradient-to-r from-[#f59e0b] to-[#ea580c] text-[#09090b] font-semibold'
                    : 'border border-white/10 bg-[#121216] text-[#94a3b8] hover:text-[#e2e8f0]'
                }`}
              >
                Ready Store (ریڈی ڈیزائنز)
              </button>
              <button
                type="button"
                onClick={navigateCustomOrder}
                className={`btn-laser rounded-md px-3.5 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                  activeView === 'custom-order'
                    ? 'bg-gradient-to-r from-[#f59e0b] to-[#ea580c] text-[#09090b] font-semibold'
                    : 'border border-white/10 bg-[#121216] text-[#94a3b8] hover:text-[#e2e8f0]'
                }`}
              >
                Custom Order (کسٹم آرڈر)
              </button>
            </div>
            <p className="hidden sm:block text-xs text-[#94a3b8]">
              Direct WhatsApp: <span className="font-mono text-[#e2e8f0]">03055330894</span>
            </p>
          </div>
        </div>

        {activeView === 'home' ? (
          <>
            <Hero
              onBrowseReadyClick={() => navigateHome('collection')}
              onOrderCustomClick={navigateCustomOrder}
              onMetalGatesClick={(cat) => navigateHome('collection', cat)}
            />

            <ProductCatalog
              products={products}
              activeCategory={activeCategory}
              onCategoryChange={setActiveCategory}
              onSelectProduct={(product) => setSelectedProduct(product)}
              onSwitchToCustomOrder={navigateCustomOrder}
            />

            <CraftsmanshipSection onSecretTripleClick={handleSecretTrigger} />
          </>
        ) : (
          <>
            <CustomOrderStudio
              settings={settings}
              onBackToStore={() => navigateHome('collection')}
            />
            <CraftsmanshipSection onSecretTripleClick={handleSecretTrigger} />
          </>
        )}
      </main>

      <ProductCheckoutModal
        product={selectedProduct}
        urgentFeePkr={settings.urgentFeePkr}
        onClose={() => setSelectedProduct(null)}
      />

      <OwnerAuthModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        onAuthenticated={handleAuthenticated}
      />
    </div>
  );
}
