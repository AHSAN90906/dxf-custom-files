import React, { useEffect, useState } from 'react';
import {
  Check,
  Clock,
  Copy,
  ExternalLink,
  Minus,
  Plus,
  Share2,
  X,
  Zap,
} from 'lucide-react';
import { DeliverySpeed, Product } from '../types';
import {
  buildReadyOrderWhatsAppMessage,
  buildReadyOrderWhatsAppUrl,
  calculateReadyOrderTotal,
  formatPkr,
  validateReadyOrderInput,
  WHATSAPP_DISPLAY_NUMBER,
} from '../utils/whatsapp';
import {
  canShareImageWithText,
  copyImageToClipboard,
  shareImageAndText,
} from '../utils/whatsappMedia';
import { ProductVisual } from './ProductVisual';

interface ProductCheckoutModalProps {
  product: Product | null;
  urgentFeePkr: number;
  onClose: () => void;
}

export const ProductCheckoutModal: React.FC<ProductCheckoutModalProps> = ({
  product,
  urgentFeePkr,
  onClose,
}) => {
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedMaterial, setSelectedMaterial] = useState('');
  const [deliverySpeed, setDeliverySpeed] = useState<DeliverySpeed>('standard');
  const [quantity, setQuantity] = useState(1);
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [instructions, setInstructions] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [copiedSummary, setCopiedSummary] = useState(false);
  const [copiedPhoto, setCopiedPhoto] = useState(false);
  const [canNativeShare, setCanNativeShare] = useState(false);
  const [generatedUrl, setGeneratedUrl] = useState<string | null>(null);
  const [generatedMessage, setGeneratedMessage] = useState('');

  useEffect(() => {
    if (product) {
      setSelectedSize(product.sizes[0] ?? 'Custom Dimensions (Feet / Inches)');
      setSelectedMaterial(product.materials[0] ?? 'DXF File Only');
      setDeliverySpeed('standard');
      setQuantity(1);
      setErrors({});
      setGeneratedUrl(null);
      setGeneratedMessage('');
      setCopiedSummary(false);
      setCopiedPhoto(false);
      setCanNativeShare(false);
    }
  }, [product]);

  useEffect(() => {
    if (!product) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [product, onClose]);

  if (!product) return null;

  const isDxfOnly = selectedMaterial === 'DXF File Only';
  const effectiveQty = isDxfOnly ? 1 : quantity;
  const totalPrice = calculateReadyOrderTotal(
    product.pricePkr,
    effectiveQty,
    deliverySpeed,
    urgentFeePkr
  );
  const activePhotoSrc = product.imageUrl;

  const handleCopySummary = async () => {
    if (!generatedMessage) return;
    try {
      await navigator.clipboard.writeText(generatedMessage);
    } catch {
      // ignore
    }
    setCopiedSummary(true);
    setTimeout(() => setCopiedSummary(false), 2000);
  };

  const handleCopyPhoto = async () => {
    const ok = await copyImageToClipboard(activePhotoSrc);
    if (ok) {
      setCopiedPhoto(true);
      setTimeout(() => setCopiedPhoto(false), 2500);
    }
  };

  const handleNativeShare = async () => {
    if (!generatedMessage) return;
    await shareImageAndText(activePhotoSrc, generatedMessage, product.title);
  };

  const handleConfirmOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    const resolvedDesignImageUrl =
      typeof window !== 'undefined' && product.imageUrl.startsWith('/')
        ? `${window.location.origin}${product.imageUrl}`
        : product.imageUrl;

    const orderInput = {
      product,
      selectedSize,
      selectedMaterial,
      deliverySpeed,
      quantity: effectiveQty,
      designImageUrl: resolvedDesignImageUrl,
      customerName,
      customerPhone,
      instructions,
      urgentFeePkr,
    };

    const validation = validateReadyOrderInput(orderInput);
    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }

    setErrors({});
    const msg = buildReadyOrderWhatsAppMessage(orderInput);
    const waUrl = buildReadyOrderWhatsAppUrl(orderInput);
    setGeneratedMessage(msg);
    setGeneratedUrl(waUrl);

    const copied = await copyImageToClipboard(activePhotoSrc);
    setCopiedPhoto(copied);
    const shareable = await canShareImageWithText(activePhotoSrc);
    setCanNativeShare(shareable);

    const anchor = document.createElement('a');
    anchor.href = waUrl;
    anchor.target = '_blank';
    anchor.rel = 'noopener noreferrer';
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="checkout-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
    >
      <div className="animate-zoom-in relative max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-xl border border-white/12 bg-[#121216] shadow-2xl">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-white/[0.08] bg-[#121216]/95 px-6 py-4 backdrop-blur">
          <div>
            <p className="text-xs text-[#f59e0b]">
              {product.category} · <span className="font-mono">{product.format}</span>
            </p>
            <h2
              id="checkout-modal-title"
              className="font-display text-2xl font-semibold text-[#e2e8f0]"
            >
              {product.title}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close checkout dialog"
            className="btn-laser flex h-10 w-10 items-center justify-center rounded-md border border-white/10 bg-[#18181f] text-[#94a3b8] hover:border-[#f59e0b]/60 hover:text-[#e2e8f0] cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-8 p-6 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-5">
            <div className="aspect-[4/3] overflow-hidden rounded-lg border border-white/10 bg-[#e2e8f0]">
              <ProductVisual
                imageUrl={product.imageUrl}
                title={product.title}
                category={product.category}
              />
            </div>

            {product.urduTitle && (
              <p dir="rtl" className="font-urdu text-right text-base font-medium text-[#f59e0b]">
                {product.urduTitle}
              </p>
            )}
            <p className="text-xs leading-relaxed text-[#94a3b8]">{product.description}</p>

            <div className="space-y-4 border-t border-white/[0.08] pt-4">
              <div>
                <label
                  htmlFor="checkout-size"
                  className="block text-xs font-medium text-[#e2e8f0]"
                >
                  Dimensions / Pamaish (پیمائش)
                </label>
                <select
                  id="checkout-size"
                  value={selectedSize}
                  onChange={(e) => setSelectedSize(e.target.value)}
                  className="mt-1.5 w-full rounded-md border border-white/12 bg-[#18181f] px-3 py-2.5 text-sm text-[#e2e8f0] focus:border-[#f59e0b]"
                >
                  {product.sizes.map((size) => (
                    <option key={size} value={size}>
                      {size}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="checkout-material"
                  className="block text-xs font-medium text-[#e2e8f0]"
                >
                  Material / Format (میٹریل)
                </label>
                <select
                  id="checkout-material"
                  value={selectedMaterial}
                  onChange={(e) => setSelectedMaterial(e.target.value)}
                  className="mt-1.5 w-full rounded-md border border-white/12 bg-[#18181f] px-3 py-2.5 text-sm text-[#e2e8f0] focus:border-[#f59e0b]"
                >
                  {product.materials.map((mat) => (
                    <option key={mat} value={mat}>
                      {mat}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center justify-between pt-1">
                {!isDxfOnly ? (
                  <div data-testid="ready-quantity-control">
                    <span className="block text-xs text-[#94a3b8]">Quantity (تعداد)</span>
                    <div className="mt-1.5 inline-flex items-center rounded-md border border-white/12 bg-[#18181f]">
                      <button
                        type="button"
                        aria-label="Decrease quantity"
                        onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                        className="flex h-9 w-9 items-center justify-center text-[#94a3b8] hover:text-[#e2e8f0] cursor-pointer"
                      >
                        <Minus className="h-4 w-4" aria-hidden="true" />
                      </button>
                      <span
                        data-testid="order-quantity"
                        className="w-10 text-center font-mono text-sm font-medium text-[#e2e8f0] tabular-nums"
                      >
                        {quantity}
                      </span>
                      <button
                        type="button"
                        aria-label="Increase quantity"
                        onClick={() => setQuantity((q) => q + 1)}
                        className="flex h-9 w-9 items-center justify-center text-[#94a3b8] hover:text-[#e2e8f0] cursor-pointer"
                      >
                        <Plus className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                ) : (
                  <div>
                    <span className="block text-xs text-[#94a3b8]">Format</span>
                    <span className="mt-1 block font-mono text-xs text-[#f59e0b]">
                      Single Digital DXF File
                    </span>
                  </div>
                )}

                <div className="text-right">
                  <span className="block text-xs text-[#94a3b8]">Total Price (کل رقم)</span>
                  <span
                    data-testid="order-total-pkr"
                    className="mt-1 block font-mono text-xl font-semibold text-[#f59e0b] tabular-nums"
                  >
                    {formatPkr(totalPrice)}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-5 lg:col-span-7">
            {/* Delivery Speed Tier */}
            <div>
              <span className="block text-xs font-medium text-[#e2e8f0]">
                Delivery Speed (ڈیلیوری کی رفتار)
              </span>
              <div className="mt-2 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => setDeliverySpeed('standard')}
                  className={`btn-laser rounded-lg border p-3.5 text-left cursor-pointer ${
                    deliverySpeed === 'standard'
                      ? 'border-[#f59e0b] bg-[#f59e0b]/10'
                      : 'border-white/12 bg-[#18181f] hover:border-white/25'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#e2e8f0]">
                      <Clock className="h-3.5 w-3.5 shrink-0 text-[#94a3b8]" aria-hidden="true" />
                      Standard (10 Hours)
                    </span>
                    <span className="font-mono text-xs text-[#94a3b8] whitespace-nowrap shrink-0">
                      Base
                    </span>
                  </div>
                  <p dir="rtl" className="font-urdu mt-1 text-right text-xs text-[#94a3b8]">
                    10 گھنٹے میں تیار
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setDeliverySpeed('urgent')}
                  className={`btn-laser rounded-lg border p-3.5 text-left cursor-pointer ${
                    deliverySpeed === 'urgent'
                      ? 'border-[#ea580c] bg-[#ea580c]/15 shadow-[0_0_24px_-6px_rgba(234,88,12,0.5)]'
                      : 'border-white/12 bg-[#18181f] hover:border-[#f59e0b]/50'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#f59e0b]">
                      <Zap className="h-3.5 w-3.5 shrink-0 text-[#ea580c]" aria-hidden="true" />
                      4-Hour Express
                    </span>
                    <span className="font-mono text-xs font-semibold text-[#ea580c] whitespace-nowrap shrink-0">
                      {urgentFeePkr > 0 ? `+ ${formatPkr(urgentFeePkr)}` : 'Express'}
                    </span>
                  </div>
                  <p dir="rtl" className="font-urdu mt-1 text-right text-xs text-[#cbd5e1]">
                    4 گھنٹے میں فوری تیار
                  </p>
                </button>
              </div>
            </div>

            <div className="rounded-lg border border-white/10 bg-[#16161d] p-4">
              <p className="text-xs font-medium text-[#f59e0b]">
                Direct WhatsApp Order · واٹس ایپ پر براہِ راست آرڈر
              </p>
              <p className="mt-1 text-xs leading-relaxed text-[#94a3b8]">
                Order text and design picture go directly to{' '}
                <span className="font-mono text-[#e2e8f0]">{WHATSAPP_DISPLAY_NUMBER}</span> where we
                finalize details &amp; payment with you.
              </p>
            </div>

            {generatedUrl ? (
              <div
                data-testid="order-whatsapp-ready"
                className="space-y-4 rounded-lg border border-[#f59e0b]/45 bg-[#16161d] p-5"
              >
                <p className="font-display text-2xl font-semibold text-[#e2e8f0]">
                  Order Summary Ready for WhatsApp
                </p>

                <div className="flex items-center gap-3 rounded-md border border-white/10 bg-[#09090b] p-2.5">
                  <img
                    src={activePhotoSrc}
                    alt="Selected design for WhatsApp"
                    className="h-14 w-16 rounded object-cover shrink-0 bg-[#e2e8f0]"
                  />
                  <p className="text-xs text-[#cbd5e1]">
                    {copiedPhoto
                      ? 'Design photo copied — press Ctrl+V (Paste) in WhatsApp chat to send the image with your text.'
                      : 'Click "Copy Photo" below and paste (Ctrl+V) in WhatsApp chat with your order text.'}
                  </p>
                </div>

                <pre className="max-h-44 overflow-y-auto whitespace-pre-wrap rounded-md border border-white/10 bg-[#09090b] p-3 font-mono text-xs text-[#e2e8f0]">
                  {generatedMessage}
                </pre>

                <div className="flex flex-wrap items-center gap-2.5">
                  <a
                    href={generatedUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-laser inline-flex items-center gap-2 rounded-md bg-gradient-to-r from-[#f59e0b] to-[#ea580c] px-4 py-2.5 text-xs font-semibold text-[#09090b] whitespace-nowrap shrink-0"
                  >
                    Open WhatsApp ({WHATSAPP_DISPLAY_NUMBER})
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                  <button
                    type="button"
                    onClick={handleCopyPhoto}
                    className="btn-laser inline-flex items-center gap-1.5 rounded-md border border-[#f59e0b]/45 bg-[#1d1d24] px-3.5 py-2.5 text-xs font-medium text-[#f59e0b] cursor-pointer"
                  >
                    {copiedPhoto ? (
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    {copiedPhoto ? 'Photo Copied (Ctrl+V)' : 'Copy Photo'}
                  </button>
                  {canNativeShare && (
                    <button
                      type="button"
                      onClick={handleNativeShare}
                      className="inline-flex items-center gap-1.5 rounded-md border border-emerald-400/45 bg-emerald-500/15 px-3.5 py-2.5 text-xs font-medium text-emerald-300 cursor-pointer"
                    >
                      <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Share Photo + Text
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={handleCopySummary}
                    className="btn-laser rounded-md border border-white/15 bg-[#1d1d24] px-3.5 py-2.5 text-xs font-medium text-[#e2e8f0] cursor-pointer"
                  >
                    {copiedSummary ? 'Text Copied' : 'Copy Text'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setGeneratedUrl(null)}
                    className="text-xs text-[#94a3b8] underline underline-offset-4 hover:text-[#e2e8f0] cursor-pointer"
                  >
                    Edit Order
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleConfirmOrder} className="space-y-4" noValidate>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="ready-customer-name"
                      className="block text-xs font-medium text-[#e2e8f0]"
                    >
                      Your Name (آپ کا نام)
                    </label>
                    <input
                      id="ready-customer-name"
                      type="text"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="e.g. Usman Ali"
                      className="mt-1.5 w-full rounded-md border border-white/12 bg-[#18181f] px-3 py-2.5 text-sm text-[#e2e8f0] placeholder:text-[#64748b] focus:border-[#f59e0b]"
                    />
                    {errors.customerName && (
                      <p className="mt-1 text-xs text-rose-400">{errors.customerName}</p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="ready-customer-phone"
                      className="block text-xs font-medium text-[#e2e8f0]"
                    >
                      WhatsApp / Phone (فون نمبر)
                    </label>
                    <input
                      id="ready-customer-phone"
                      type="tel"
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder="e.g. 03001234567"
                      className="mt-1.5 w-full rounded-md border border-white/12 bg-[#18181f] px-3 py-2.5 font-mono text-sm text-[#e2e8f0] placeholder:text-[#64748b] focus:border-[#f59e0b]"
                    />
                    {errors.customerPhone && (
                      <p className="mt-1 text-xs text-rose-400">{errors.customerPhone}</p>
                    )}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="ready-instructions"
                    className="block text-xs font-medium text-[#e2e8f0]"
                  >
                    City / Delivery Address or Notes (شہر، پتہ یا ہدایات)
                  </label>
                  <textarea
                    id="ready-instructions"
                    rows={2}
                    value={instructions}
                    onChange={(e) => setInstructions(e.target.value)}
                    placeholder="City / delivery address, sheet gauge, or cutting notes..."
                    className="mt-1.5 w-full rounded-md border border-white/12 bg-[#18181f] px-3 py-2.5 text-sm text-[#e2e8f0] placeholder:text-[#64748b] focus:border-[#f59e0b]"
                  />
                </div>

                <button
                  type="submit"
                  className="btn-laser w-full rounded-md bg-gradient-to-r from-[#f59e0b] to-[#ea580c] px-5 py-3.5 text-xs sm:text-sm font-semibold text-[#09090b] whitespace-nowrap cursor-pointer"
                >
                  Confirm &amp; Send on WhatsApp · واٹس ایپ آرڈر
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
