import React, { useState } from 'react';
import {
  ArrowLeft,
  Check,
  Clock,
  Copy,
  ExternalLink,
  ImagePlus,
  Minus,
  Plus,
  Ruler,
  Send,
  Share2,
  Type,
  Zap,
} from 'lucide-react';
import {
  CustomDxfOrderInput,
  DeliverySpeed,
  MaterialOption,
  StoreSettings,
} from '../types';
import {
  buildCustomDxfOrderWhatsAppMessage,
  buildCustomDxfOrderWhatsAppUrl,
  validateCustomDxfOrderInput,
  WHATSAPP_DISPLAY_NUMBER,
} from '../utils/whatsapp';
import {
  canShareImageWithText,
  copyImageToClipboard,
  shareImageAndText,
} from '../utils/whatsappMedia';

interface CustomOrderStudioProps {
  settings: StoreSettings;
  onBackToStore: () => void;
}

const CUSTOM_CATEGORIES: Array<CustomDxfOrderInput['category']> = [
  'Wall Frame',
  'Calligraphy',
  'Jali Gate / Darwaza',
  'Custom Stencil',
  'Other Decoration',
];

const MATERIAL_OPTIONS: MaterialOption[] = [
  'DXF File Only',
  'MS (Mild Steel)',
  'GI/Silver',
  'Stainless Steel',
];

export const CustomOrderStudio: React.FC<CustomOrderStudioProps> = ({
  onBackToStore,
}) => {
  const [category, setCategory] = useState<CustomDxfOrderInput['category']>('Wall Frame');
  const [material, setMaterial] = useState<MaterialOption>('DXF File Only');
  const [quantity, setQuantity] = useState(1);
  const [width, setWidth] = useState('4');
  const [height, setHeight] = useState('3');
  const [unit, setUnit] = useState<'Feet' | 'Inches'>('Feet');
  const [deliverySpeed, setDeliverySpeed] = useState<DeliverySpeed>('standard');
  const [customText, setCustomText] = useState('');
  const [referenceFileName, setReferenceFileName] = useState('');
  const [referencePreviewUrl, setReferencePreviewUrl] = useState<string | null>(null);
  const [instructions, setInstructions] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [copiedSummary, setCopiedSummary] = useState(false);
  const [copiedPhoto, setCopiedPhoto] = useState(false);
  const [canNativeShare, setCanNativeShare] = useState(false);
  const [whatsappUrl, setWhatsappUrl] = useState<string | null>(null);
  const [whatsappMessage, setWhatsappMessage] = useState('');

  const isDxfOnly = material === 'DXF File Only';

  const handlePhotoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) {
      setReferenceFileName('');
      setReferencePreviewUrl(null);
      return;
    }
    setReferenceFileName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setReferencePreviewUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleCopySummary = async () => {
    if (!whatsappMessage) return;
    try {
      await navigator.clipboard.writeText(whatsappMessage);
    } catch {
      // ignore
    }
    setCopiedSummary(true);
    setTimeout(() => setCopiedSummary(false), 2000);
  };

  const handleCopyPhoto = async () => {
    if (!referencePreviewUrl) return;
    const ok = await copyImageToClipboard(referencePreviewUrl);
    if (ok) {
      setCopiedPhoto(true);
      setTimeout(() => setCopiedPhoto(false), 2500);
    }
  };

  const handleNativeShare = async () => {
    if (!referencePreviewUrl || !whatsappMessage) return;
    await shareImageAndText(referencePreviewUrl, whatsappMessage, 'Custom DXF Order');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const input: CustomDxfOrderInput = {
      category,
      material,
      quantity: isDxfOnly ? 1 : quantity,
      width,
      height,
      unit,
      deliverySpeed,
      customText,
      referenceFileName,
      instructions,
      customerName,
      customerPhone,
    };

    const validation = validateCustomDxfOrderInput(input);
    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }

    setErrors({});
    const msg = buildCustomDxfOrderWhatsAppMessage(input);
    const url = buildCustomDxfOrderWhatsAppUrl(input);
    setWhatsappMessage(msg);
    setWhatsappUrl(url);

    if (referencePreviewUrl) {
      const copied = await copyImageToClipboard(referencePreviewUrl);
      setCopiedPhoto(copied);
      const shareable = await canShareImageWithText(referencePreviewUrl);
      setCanNativeShare(shareable);
    } else {
      setCopiedPhoto(false);
      setCanNativeShare(false);
    }

    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.target = '_blank';
    anchor.rel = 'noopener noreferrer';
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
  };

  return (
    <section
      id="custom-order-studio"
      data-testid="custom-order-studio"
      className="relative min-h-[78vh] overflow-hidden border-b border-white/[0.08] bg-[#09090b] py-12 sm:py-16"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 right-1/4 h-72 w-72 rounded-full bg-[#f59e0b]/10 blur-[110px]"
      />

      <div className="relative mx-auto max-w-[1160px] px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.08] pb-6">
          <div>
            <p className="text-xs font-medium tracking-[0.16em] uppercase text-[#f59e0b]">
              Custom DXF &amp; Laser Order Studio · کسٹم آرڈر اسٹوڈیو
            </p>
            <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-[#e2e8f0] sm:text-4xl [text-wrap:balance]">
              Turn Your Photo or Sketch Into a Precision CNC DXF File
            </h1>
            <p dir="rtl" className="font-urdu mt-1 text-right text-base text-[#f59e0b]">
              اپنی تصویر یا ڈیزائن بھیج کر کسٹم ڈی ایکس ایف فائل یا لیزر کٹ میٹل آرٹ بنوائیں
            </p>
          </div>

          <button
            type="button"
            onClick={onBackToStore}
            className="btn-laser inline-flex items-center gap-2 rounded-md border border-white/15 bg-[#121216] px-4 py-2.5 text-xs sm:text-sm font-medium text-[#e2e8f0] whitespace-nowrap shrink-0 hover:border-[#f59e0b]/60 hover:text-[#f59e0b] cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to Ready Storefront / ریڈی ڈیزائن دیکھیں
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12" noValidate>
          {/* Left Column: Design Specifications */}
          <div className="space-y-6 rounded-xl border border-white/10 bg-[#121216]/90 p-6 sm:p-7 backdrop-blur-md lg:col-span-7">
            <div>
              <h2 className="font-display text-2xl font-semibold text-[#e2e8f0]">
                01. Design, Text &amp; Dimensions (ڈیزائن، لکھائی اور پیمائش)
              </h2>
              <p className="mt-1 text-xs text-[#94a3b8]">
                Select category, upload your picture, enter size, and send directly on WhatsApp.
              </p>
            </div>

            {/* Category Selection */}
            <div>
              <span className="block text-xs font-medium text-[#e2e8f0]">
                Category Selection (کیٹیگری منتخب کریں)
              </span>
              <div className="mt-2 flex flex-wrap gap-2">
                {CUSTOM_CATEGORIES.map((cat) => {
                  const active = category === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCategory(cat)}
                      className={`btn-laser rounded-md px-3.5 py-2 text-xs font-medium cursor-pointer ${
                        active
                          ? 'bg-gradient-to-r from-[#f59e0b] to-[#ea580c] text-[#09090b] font-semibold'
                          : 'border border-white/12 bg-[#18181f] text-[#94a3b8] hover:border-[#f59e0b]/45 hover:text-[#e2e8f0]'
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Client Reference Photo Upload */}
            <div>
              <label
                htmlFor="custom-reference-photo"
                className="block text-xs font-medium text-[#e2e8f0]"
              >
                Reference Photo Upload / اپنی تصویر یا خاکہ منتخب کریں
              </label>
              <div className="mt-1.5 rounded-lg border border-dashed border-white/15 bg-[#17171d] p-4">
                <div className="flex items-center gap-2 text-xs text-[#f59e0b]">
                  <ImagePlus className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Select picture to send with your message on WhatsApp</span>
                </div>
                <input
                  id="custom-reference-photo"
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoSelect}
                  className="mt-3 block w-full text-xs text-[#94a3b8] file:mr-4 file:rounded-md file:border-0 file:bg-[#f59e0b]/20 file:px-4 file:py-2 file:text-xs file:font-semibold file:text-[#f59e0b] hover:file:bg-[#f59e0b] hover:file:text-[#09090b] cursor-pointer"
                />
                {referencePreviewUrl && (
                  <div className="mt-3 flex items-center gap-3 rounded-md border border-white/10 bg-[#09090b] p-2.5">
                    <img
                      src={referencePreviewUrl}
                      alt="Selected custom design reference"
                      className="h-16 w-20 rounded object-cover"
                    />
                    <div className="min-w-0">
                      <p className="truncate text-xs font-medium text-[#e2e8f0]">
                        {referenceFileName}
                      </p>
                      <p className="text-[11px] text-[#94a3b8]">
                        Ready to share or paste (Ctrl+V) in WhatsApp chat with your order text.
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Custom Text / Name in Design */}
            <div>
              <label
                htmlFor="custom-design-text"
                className="block text-xs font-medium text-[#e2e8f0]"
              >
                Custom Text / Name in Design (ڈیزائن میں لکھائی یا نام - اختیاری)
              </label>
              <div className="relative mt-1.5">
                <Type
                  className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#64748b]"
                  aria-hidden="true"
                />
                <input
                  id="custom-design-text"
                  type="text"
                  value={customText}
                  onChange={(e) => setCustomText(e.target.value)}
                  placeholder="e.g., Bismillah, House No. 45, Bhatti House..."
                  className="w-full rounded-md border border-white/12 bg-[#18181f] py-2.5 pl-9 pr-3 text-sm text-[#e2e8f0] placeholder:text-[#64748b] focus:border-[#f59e0b]"
                />
              </div>
            </div>

            {/* Dimensions / Pamaish */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label
                  htmlFor="custom-width"
                  className="block text-xs font-medium text-[#e2e8f0]"
                >
                  Width / چوڑائی ({unit})
                </label>
                <div className="relative mt-1.5">
                  <Ruler
                    className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#64748b]"
                    aria-hidden="true"
                  />
                  <input
                    id="custom-width"
                    type="number"
                    min="0.1"
                    step="any"
                    value={width}
                    onChange={(e) => setWidth(e.target.value)}
                    className="w-full rounded-md border border-white/12 bg-[#18181f] py-2.5 pl-9 pr-3 font-mono text-sm text-[#e2e8f0] tabular-nums focus:border-[#f59e0b]"
                  />
                </div>
                {errors.width && <p className="mt-1 text-xs text-rose-400">{errors.width}</p>}
              </div>

              <div>
                <label
                  htmlFor="custom-height"
                  className="block text-xs font-medium text-[#e2e8f0]"
                >
                  Height / اونچائی ({unit})
                </label>
                <input
                  id="custom-height"
                  type="number"
                  min="0.1"
                  step="any"
                  value={height}
                  onChange={(e) => setHeight(e.target.value)}
                  className="mt-1.5 w-full rounded-md border border-white/12 bg-[#18181f] px-3 py-2.5 font-mono text-sm text-[#e2e8f0] tabular-nums focus:border-[#f59e0b]"
                />
                {errors.height && <p className="mt-1 text-xs text-rose-400">{errors.height}</p>}
              </div>

              <div>
                <label htmlFor="custom-unit" className="block text-xs font-medium text-[#e2e8f0]">
                  Unit (اکائی)
                </label>
                <select
                  id="custom-unit"
                  value={unit}
                  onChange={(e) => setUnit(e.target.value as 'Feet' | 'Inches')}
                  className="mt-1.5 w-full rounded-md border border-white/12 bg-[#18181f] px-3 py-2.5 text-sm text-[#e2e8f0] focus:border-[#f59e0b]"
                >
                  <option value="Feet">Feet / فٹ</option>
                  <option value="Inches">Inches / انچ</option>
                </select>
              </div>
            </div>

            {/* Material + Quantity (Quantity hidden for DXF File Only) */}
            <div className={`grid grid-cols-1 gap-4 ${!isDxfOnly ? 'sm:grid-cols-2' : ''}`}>
              <div>
                <label htmlFor="custom-material" className="block text-xs font-medium text-[#e2e8f0]">
                  Sheet Gauge / Material (میٹریل یا صرف DXF فائل)
                </label>
                <select
                  id="custom-material"
                  value={material}
                  onChange={(e) => setMaterial(e.target.value as MaterialOption)}
                  className="mt-1.5 w-full rounded-md border border-white/12 bg-[#18181f] px-3 py-2.5 text-sm text-[#e2e8f0] focus:border-[#f59e0b]"
                >
                  {MATERIAL_OPTIONS.map((mat) => (
                    <option key={mat} value={mat}>
                      {mat}
                    </option>
                  ))}
                </select>
              </div>

              {!isDxfOnly && (
                <div data-testid="custom-quantity-control">
                  <span className="block text-xs font-medium text-[#e2e8f0]">
                    Quantity / Pieces (تعداد / پیس)
                  </span>
                  <div className="mt-1.5 inline-flex h-[42px] items-center rounded-md border border-white/12 bg-[#18181f]">
                    <button
                      type="button"
                      aria-label="Decrease pieces"
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      className="flex h-full w-10 items-center justify-center text-[#94a3b8] hover:text-[#e2e8f0] cursor-pointer"
                    >
                      <Minus className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <span
                      data-testid="custom-quantity-value"
                      className="w-12 text-center font-mono text-sm font-medium text-[#e2e8f0] tabular-nums"
                    >
                      {quantity}
                    </span>
                    <button
                      type="button"
                      aria-label="Increase pieces"
                      onClick={() => setQuantity((q) => q + 1)}
                      className="flex h-full w-10 items-center justify-center text-[#94a3b8] hover:text-[#e2e8f0] cursor-pointer"
                    >
                      <Plus className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Delivery Speed (No fixed price numbers shown) */}
            <div>
              <span className="block text-xs font-medium text-[#e2e8f0]">
                Delivery Speed (تیاری کا وقت منتخب کریں)
              </span>
              <div className="mt-2 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => setDeliverySpeed('standard')}
                  data-testid="tier-standard"
                  className={`btn-laser rounded-lg border p-4 text-left cursor-pointer ${
                    deliverySpeed === 'standard'
                      ? 'border-[#f59e0b] bg-[#f59e0b]/12'
                      : 'border-white/12 bg-[#18181f] hover:border-white/25'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#e2e8f0]">
                      <Clock className="h-4 w-4 shrink-0 text-[#94a3b8]" aria-hidden="true" />
                      Standard (10 Hours)
                    </span>
                  </div>
                  <p dir="rtl" className="font-urdu mt-1.5 text-right text-xs text-[#94a3b8]">
                    10 گھنٹے میں تیار
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setDeliverySpeed('urgent')}
                  data-testid="tier-urgent"
                  className={`btn-laser rounded-lg border p-4 text-left cursor-pointer ${
                    deliverySpeed === 'urgent'
                      ? 'border-[#ea580c] bg-[#ea580c]/15 shadow-[0_0_28px_-6px_rgba(234,88,12,0.55)]'
                      : 'border-white/12 bg-[#18181f] hover:border-[#f59e0b]/55'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#f59e0b]">
                      <Zap className="h-4 w-4 shrink-0 text-[#ea580c]" aria-hidden="true" />
                      Urgent (4 Hours)
                    </span>
                    <span className="rounded bg-gradient-to-r from-[#f59e0b] to-[#ea580c] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[#09090b] whitespace-nowrap shrink-0 shadow-[0_0_12px_rgba(245,158,11,0.65)]">
                      4-Hour Express
                    </span>
                  </div>
                  <div className="mt-1.5 flex items-center justify-between gap-2">
                    <span className="font-mono text-xs text-[#ea580c]">Priority Queue</span>
                    <span dir="rtl" className="font-urdu text-xs text-[#cbd5e1]">
                      4 گھنٹے میں فوری تیار
                    </span>
                  </div>
                </button>
              </div>
            </div>

            {/* Design Instructions */}
            <div>
              <label
                htmlFor="custom-instructions"
                className="block text-xs font-medium text-[#e2e8f0]"
              >
                Design Instructions / ہدایات
              </label>
              <textarea
                id="custom-instructions"
                rows={3}
                value={instructions}
                onChange={(e) => setInstructions(e.target.value)}
                placeholder="e.g., flat 2D black silhouette stencil, bold connected lines, single layer laser cut metal wall art..."
                className="mt-1.5 w-full rounded-md border border-white/12 bg-[#18181f] px-3 py-2.5 text-sm text-[#e2e8f0] placeholder:text-[#64748b] focus:border-[#f59e0b]"
              />
            </div>
          </div>

          {/* Right Column: Order Summary (No Auto Price) & Direct WhatsApp Submit */}
          <div className="space-y-6 lg:col-span-5">
            <div className="rounded-xl border border-white/10 bg-[#121216]/90 p-6 backdrop-blur-md">
              <h2 className="font-display text-2xl font-semibold text-[#e2e8f0]">
                02. Direct WhatsApp Quote
              </h2>
              <p className="mt-1 text-xs text-[#94a3b8]">
                Send your design details and photo directly to WhatsApp ({WHATSAPP_DISPLAY_NUMBER}).
                Price per piece is decided directly on WhatsApp.
              </p>

              <div
                data-testid="custom-quote-summary"
                className="mt-4 space-y-2 border-y border-white/[0.08] py-4 text-xs"
              >
                <div className="flex items-center justify-between text-[#94a3b8]">
                  <span>Category</span>
                  <span className="font-medium text-[#e2e8f0]">{category}</span>
                </div>
                <div className="flex items-center justify-between text-[#94a3b8]">
                  <span>Dimensions</span>
                  <span className="font-mono text-[#e2e8f0]">
                    {width || '—'} × {height || '—'} {unit}
                  </span>
                </div>
                <div className="flex items-center justify-between text-[#94a3b8]">
                  <span>Material</span>
                  <span className="font-medium text-[#e2e8f0]">{material}</span>
                </div>
                {!isDxfOnly && (
                  <div className="flex items-center justify-between text-[#94a3b8]">
                    <span>Quantity</span>
                    <span className="font-mono text-[#e2e8f0]">{quantity} Pieces</span>
                  </div>
                )}
                {customText.trim() && (
                  <div className="flex items-center justify-between gap-4 text-[#94a3b8]">
                    <span>Text in Design</span>
                    <span className="truncate font-medium text-[#f59e0b]">{customText.trim()}</span>
                  </div>
                )}
                <div className="pt-2 text-xs text-[#f59e0b]">
                  Price per piece decided directly on WhatsApp · قیمت کا فیصلہ پیس کے مطابق واٹس ایپ پر ہوگا
                </div>
              </div>

              {/* Customer Contact */}
              <div className="mt-5 space-y-4">
                <div>
                  <label
                    htmlFor="custom-customer-name"
                    className="block text-xs font-medium text-[#e2e8f0]"
                  >
                    Your Name (آپ کا نام)
                  </label>
                  <input
                    id="custom-customer-name"
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="e.g. Kamran Bhatti"
                    className="mt-1.5 w-full rounded-md border border-white/12 bg-[#18181f] px-3 py-2.5 text-sm text-[#e2e8f0] placeholder:text-[#64748b] focus:border-[#f59e0b]"
                  />
                  {errors.customerName && (
                    <p className="mt-1 text-xs text-rose-400">{errors.customerName}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="custom-customer-phone"
                    className="block text-xs font-medium text-[#e2e8f0]"
                  >
                    WhatsApp / Phone Number (واٹس ایپ نمبر)
                  </label>
                  <input
                    id="custom-customer-phone"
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

                <button
                  type="submit"
                  className="btn-laser inline-flex w-full items-center justify-center gap-2 rounded-md bg-gradient-to-r from-[#f59e0b] to-[#ea580c] px-4 py-3.5 text-xs sm:text-sm font-semibold text-[#09090b] whitespace-nowrap cursor-pointer"
                >
                  <Send className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Confirm &amp; Send on WhatsApp · واٹس ایپ آرڈر</span>
                </button>
              </div>

              {whatsappUrl && (
                <div
                  data-testid="custom-whatsapp-ready"
                  className="mt-5 space-y-3 rounded-lg border border-[#f59e0b]/45 bg-[#09090b] p-4"
                >
                  <p className="text-sm font-semibold text-[#f59e0b]">
                    Custom Order Ready for WhatsApp ({WHATSAPP_DISPLAY_NUMBER})
                  </p>

                  {referencePreviewUrl && (
                    <div className="flex items-center gap-3 rounded-md border border-white/10 bg-[#121216] p-2.5">
                      <img
                        src={referencePreviewUrl}
                        alt="Uploaded design preview for WhatsApp"
                        className="h-14 w-16 rounded object-cover shrink-0"
                      />
                      <div className="min-w-0 text-[11px] text-[#cbd5e1]">
                        <p className="font-semibold text-[#e2e8f0]">
                          {copiedPhoto
                            ? 'Photo copied to clipboard — press Ctrl+V (Paste) inside WhatsApp!'
                            : 'Click "Copy Photo" below and paste (Ctrl+V) inside WhatsApp chat.'}
                        </p>
                      </div>
                    </div>
                  )}

                  <pre className="max-h-40 overflow-y-auto whitespace-pre-wrap rounded border border-white/10 bg-[#121216] p-3 font-mono text-[11px] text-[#e2e8f0]">
                    {whatsappMessage}
                  </pre>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-laser inline-flex items-center gap-1.5 rounded-md bg-gradient-to-r from-[#f59e0b] to-[#ea580c] px-4 py-2 text-xs font-semibold text-[#09090b]"
                    >
                      Open WhatsApp Now
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                    {referencePreviewUrl && (
                      <button
                        type="button"
                        onClick={handleCopyPhoto}
                        className="inline-flex items-center gap-1.5 rounded-md border border-[#f59e0b]/45 bg-[#121216] px-3 py-2 text-xs font-medium text-[#f59e0b] cursor-pointer"
                      >
                        {copiedPhoto ? (
                          <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                        )}
                        {copiedPhoto ? 'Photo Copied (Ctrl+V)' : 'Copy Photo'}
                      </button>
                    )}
                    {canNativeShare && referencePreviewUrl && (
                      <button
                        type="button"
                        onClick={handleNativeShare}
                        className="inline-flex items-center gap-1.5 rounded-md border border-emerald-400/45 bg-emerald-500/15 px-3 py-2 text-xs font-medium text-emerald-300 cursor-pointer"
                      >
                        <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
                        Share Photo + Text
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={handleCopySummary}
                      className="rounded-md border border-white/15 px-3 py-2 text-xs text-[#e2e8f0] hover:border-[#f59e0b]/50 cursor-pointer"
                    >
                      {copiedSummary ? 'Text Copied' : 'Copy Text'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </form>
      </div>
    </section>
  );
};
