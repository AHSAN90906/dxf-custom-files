import React, { useState } from 'react';
import {
  Download,
  FileCode2,
  LogOut,
  Plus,
  Save,
  SlidersHorizontal,
  Trash2,
  Upload,
} from 'lucide-react';
import { MaterialOption, Product, ProductCategory, StoreSettings } from '../types';
import { isProductFree, saveDxfFileBlob } from '../utils/dxfFiles';
import { formatPkr } from '../utils/whatsapp';
import { ProductVisual } from './ProductVisual';

interface OwnerDashboardProps {
  products: Product[];
  settings: StoreSettings;
  onAddProduct: (product: Product) => void;
  onUpdatePrice: (productId: string, newPricePkr: number) => void;
  onUpdateProduct: (productId: string, updates: Partial<Product>) => void;
  onDeleteProduct: (productId: string) => void;
  onUpdateSettings: (nextSettings: StoreSettings) => void;
  onLogout: () => void;
}

const CATEGORIES: ProductCategory[] = [
  'Wall Frames',
  'Islamic Calligraphy',
  'Jali Gates & Darwaza',
  'Animals & Nature',
  'DXF Bundles',
  'Free DXF Files',
];

const ALL_MATERIALS: MaterialOption[] = [
  'DXF File Only',
  'MS (Mild Steel)',
  'GI/Silver',
  'Stainless Steel',
];

function compressImageToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image file'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file'));
      img.onload = () => {
        const maxWidth = 900;
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const width = Math.round(img.width * scale);
        const height = Math.round(img.height * scale);
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(typeof reader.result === 'string' ? reader.result : '');
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.src = typeof reader.result === 'string' ? reader.result : '';
    };
    reader.readAsDataURL(file);
  });
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export const OwnerDashboard: React.FC<OwnerDashboardProps> = ({
  products,
  settings,
  onAddProduct,
  onUpdatePrice,
  onUpdateProduct,
  onDeleteProduct,
  onUpdateSettings,
  onLogout,
}) => {
  const [title, setTitle] = useState('');
  const [urduTitle, setUrduTitle] = useState('');
  const [category, setCategory] = useState<ProductCategory>('Wall Frames');
  const [isFreeDownload, setIsFreeDownload] = useState(false);
  const [format, setFormat] = useState('.DXF / .CDR / .SVG');
  const [pricePkr, setPricePkr] = useState('1500');
  const [sizesInput, setSizesInput] = useState(
    '2 × 2 ft (24 × 24 in), 3 × 3 ft (36 × 36 in), 4 × 8 ft Standard Sheet'
  );
  const [selectedMaterials, setSelectedMaterials] = useState<string[]>([
    'DXF File Only',
    'MS (Mild Steel)',
  ]);
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [dxfFile, setDxfFile] = useState<File | null>(null);
  const [uploadError, setUploadError] = useState('');
  const [statusMessage, setStatusMessage] = useState('');
  const [priceDrafts, setPriceDrafts] = useState<Record<string, string>>({});

  // Customizable 4-Hour Express Fee & Custom Order Base Rates
  const [urgentFeeDraft, setUrgentFeeDraft] = useState(String(settings.urgentFeePkr));
  const [basePriceDrafts, setBasePriceDrafts] = useState<Record<MaterialOption, string>>({
    'DXF File Only': String(settings.customBasePrices['DXF File Only']),
    'MS (Mild Steel)': String(settings.customBasePrices['MS (Mild Steel)']),
    'GI/Silver': String(settings.customBasePrices['GI/Silver']),
    'Stainless Steel': String(settings.customBasePrices['Stainless Steel']),
  });

  const toggleMaterial = (mat: string) => {
    setSelectedMaterials((prev) =>
      prev.includes(mat) ? prev.filter((item) => item !== mat) : [...prev, mat]
    );
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setUploadError('');
      const dataUrl = await compressImageToDataUrl(file);
      setImageUrl(dataUrl);
    } catch {
      setUploadError('Could not process the selected preview image.');
    }
  };

  const handleDxfFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    setDxfFile(file);
    setUploadError('');
    if (file) {
      const ext = file.name.split('.').pop()?.toUpperCase();
      if (ext) {
        setFormat(`.${ext}`);
      }
    }
  };

  const handleCategoryChange = (nextCat: ProductCategory) => {
    setCategory(nextCat);
    if (nextCat === 'Free DXF Files') {
      setIsFreeDownload(true);
      setPricePkr('0');
    }
  };

  const handlePricingModeChange = (freeMode: boolean) => {
    setIsFreeDownload(freeMode);
    if (freeMode) {
      setPricePkr('0');
    } else if (Number(pricePkr) <= 0) {
      setPricePkr('1500');
    }
  };

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const numericPrice = isFreeDownload ? 0 : Number(pricePkr);
    if (title.trim().length < 2) {
      setUploadError('Please enter a design title.');
      return;
    }
    if (!isFreeDownload && (!Number.isFinite(numericPrice) || numericPrice <= 0)) {
      setUploadError('Please enter a valid price in PKR or switch to Free DXF Download.');
      return;
    }
    if (isFreeDownload && !dxfFile) {
      setUploadError('Please upload the .DXF / .CDR / .SVG file for a Free DXF Download.');
      return;
    }
    if (selectedMaterials.length === 0) {
      setUploadError('Select at least one material or DXF option.');
      return;
    }

    const sizes = sizesInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const productId = `dxf-owner-${Date.now()}`;
    let dxfFileId: string | undefined;
    let dxfFileName: string | undefined;

    if (dxfFile) {
      dxfFileId = `blob-${productId}`;
      dxfFileName = dxfFile.name;
      await saveDxfFileBlob(dxfFileId, dxfFile);
    }

    const newProduct: Product = {
      id: productId,
      title: title.trim(),
      urduTitle: urduTitle.trim() || undefined,
      category: isFreeDownload && category === 'Wall Frames' ? 'Free DXF Files' : category,
      format: format.trim() || '.DXF / .CDR / .SVG',
      pricePkr: isFreeDownload ? 0 : Math.round(numericPrice),
      isFree: isFreeDownload,
      dxfFileName,
      dxfFileId,
      imageUrl: imageUrl || '/src/assets/images/dxf_wall_frame_stencil_1797569772379.jpg',
      sizes: sizes.length > 0 ? sizes : ['Custom Size (Feet / Inches)'],
      materials: selectedMaterials,
      description:
        description.trim() ||
        (isFreeDownload
          ? 'Free ready-to-cut 2D CNC laser vector file available for instant download.'
          : 'Flat 2D laser-cut CNC stencil design ready for fiber laser fabrication.'),
      createdAt: Date.now(),
    };

    onAddProduct(newProduct);
    setTitle('');
    setUrduTitle('');
    setIsFreeDownload(false);
    setCategory('Wall Frames');
    setFormat('.DXF / .CDR / .SVG');
    setPricePkr('1500');
    setDescription('');
    setImageUrl('');
    setDxfFile(null);
    setUploadError('');
    setStatusMessage(
      isFreeDownload
        ? `Published free DXF "${newProduct.title}" (${dxfFileName}) for instant visitor download.`
        : `Published "${newProduct.title}" to the live Home storefront.`
    );
    setTimeout(() => setStatusMessage(''), 4500);
  };

  const handleAttachDxfToExisting = async (
    product: Product,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const dxfFileId = product.dxfFileId ?? `blob-${product.id}`;
    await saveDxfFileBlob(dxfFileId, file);
    onUpdateProduct(product.id, {
      dxfFileId,
      dxfFileName: file.name,
    });
    setStatusMessage(`Attached "${file.name}" to "${product.title}".`);
    setTimeout(() => setStatusMessage(''), 3500);
  };

  const handleSavePrice = (product: Product) => {
    const draft = priceDrafts[product.id];
    const nextPrice = Number(draft);
    if (!Number.isFinite(nextPrice) || nextPrice < 0) return;
    onUpdatePrice(product.id, Math.round(nextPrice));
    setStatusMessage(
      nextPrice === 0
        ? `Marked "${product.title}" as FREE DXF download.`
        : `Updated price for "${product.title}" to ${formatPkr(nextPrice)}.`
    );
    setTimeout(() => setStatusMessage(''), 3000);
  };

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedUrgent = Number(urgentFeeDraft);
    const safeUrgent =
      Number.isFinite(parsedUrgent) && parsedUrgent >= 0 ? Math.round(parsedUrgent) : 0;

    const nextBasePrices: Record<MaterialOption, number> = {
      'DXF File Only': Math.max(0, Math.round(Number(basePriceDrafts['DXF File Only']) || 0)),
      'MS (Mild Steel)': Math.max(0, Math.round(Number(basePriceDrafts['MS (Mild Steel)']) || 0)),
      'GI/Silver': Math.max(0, Math.round(Number(basePriceDrafts['GI/Silver']) || 0)),
      'Stainless Steel': Math.max(0, Math.round(Number(basePriceDrafts['Stainless Steel']) || 0)),
    };

    onUpdateSettings({
      urgentFeePkr: safeUrgent,
      customBasePrices: nextBasePrices,
    });
    setStatusMessage(
      `Saved 4-Hour Express fee (${formatPkr(safeUrgent)}) & custom order pricing.`
    );
    setTimeout(() => setStatusMessage(''), 3500);
  };

  return (
    <section
      id="owner-dashboard"
      data-testid="owner-dashboard"
      className="border-b border-[#f59e0b]/35 bg-[#11100d] py-12"
    >
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-6">
          <div>
            <p className="text-xs font-medium tracking-[0.16em] uppercase text-[#f59e0b]">
              Hidden Owner Studio
            </p>
            <h2 className="mt-1 font-display text-3xl font-semibold text-[#e2e8f0]">
              Upload DXF Files, Pricing &amp; Express Fee Manager
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {import.meta.env.DEV && (
              <a
                href="/__owner-export-netlify.zip"
                download="dxf-custom-files-netlify.zip"
                data-testid="owner-download-netlify-zip"
                className="btn-laser inline-flex items-center gap-2 rounded-md border border-[#f59e0b]/60 bg-[#f59e0b]/15 px-4 py-2.5 text-xs font-semibold text-[#f59e0b] whitespace-nowrap shrink-0 hover:bg-[#f59e0b]/25 cursor-pointer"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                Download Website ZIP (Netlify)
              </a>
            )}
            <button
              type="button"
              onClick={onLogout}
              className="btn-laser inline-flex items-center gap-2 rounded-md border border-white/15 bg-[#18181f] px-4 py-2.5 text-xs font-semibold text-[#e2e8f0] whitespace-nowrap shrink-0 hover:border-rose-400/60 hover:text-rose-300 cursor-pointer"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              Exit Owner Mode
            </button>
          </div>
        </div>

        {statusMessage && (
          <div
            role="status"
            className="mt-6 rounded-md border border-[#f59e0b]/45 bg-[#f59e0b]/12 px-4 py-3 text-sm text-[#e2e8f0]"
          >
            {statusMessage}
          </div>
        )}

        {/* Owner-Customizable 4-Hour Express Fee & Custom Quote Base Pricing */}
        <form
          onSubmit={handleSaveSettings}
          data-testid="owner-pricing-settings"
          className="mt-6 rounded-xl border border-[#f59e0b]/25 bg-[#121216] p-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <SlidersHorizontal className="h-4 w-4 text-[#f59e0b]" aria-hidden="true" />
              <div>
                <h3 className="font-display text-xl font-semibold text-[#e2e8f0]">
                  4-Hour Express Fee &amp; Custom Order Pricing
                </h3>
                <p className="text-xs text-[#94a3b8]">
                  Set Urgent 4-Hour Express extra fee (set 0 for no extra charge) and custom order
                  base prices.
                </p>
              </div>
            </div>

            <button
              type="submit"
              className="btn-laser inline-flex items-center gap-1.5 rounded-md bg-gradient-to-r from-[#f59e0b] to-[#ea580c] px-4 py-2 text-xs font-semibold text-[#09090b] cursor-pointer"
            >
              <Save className="h-3.5 w-3.5" aria-hidden="true" />
              Save Pricing Settings
            </button>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
            <div>
              <label
                htmlFor="owner-urgent-fee"
                className="block text-xs font-medium text-[#f59e0b]"
              >
                4-Hour Express Fee (PKR)
              </label>
              <input
                id="owner-urgent-fee"
                type="number"
                min="0"
                value={urgentFeeDraft}
                onChange={(e) => setUrgentFeeDraft(e.target.value)}
                className="mt-1.5 w-full rounded-md border border-[#f59e0b]/40 bg-[#18181f] px-3 py-2 font-mono text-sm text-[#e2e8f0] tabular-nums focus:border-[#f59e0b]"
              />
            </div>

            {ALL_MATERIALS.map((mat) => (
              <div key={mat}>
                <label
                  htmlFor={`owner-base-${mat}`}
                  className="block text-xs font-medium text-[#cbd5e1]"
                >
                  {mat} Base (PKR)
                </label>
                <input
                  id={`owner-base-${mat}`}
                  type="number"
                  min="0"
                  value={basePriceDrafts[mat]}
                  onChange={(e) =>
                    setBasePriceDrafts((prev) => ({ ...prev, [mat]: e.target.value }))
                  }
                  className="mt-1.5 w-full rounded-md border border-white/12 bg-[#18181f] px-3 py-2 font-mono text-sm text-[#e2e8f0] tabular-nums focus:border-[#f59e0b]"
                />
              </div>
            ))}
          </div>
        </form>

        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <form
            onSubmit={handleAddSubmit}
            className="space-y-4 rounded-xl border border-white/10 bg-[#121216] p-6 lg:col-span-5"
          >
            <h3 className="font-display text-2xl font-semibold text-[#e2e8f0]">
              Publish New Design / Free DXF
            </h3>

            {/* Free vs Paid Toggle */}
            <div>
              <span className="block text-xs font-medium text-[#e2e8f0]">
                Listing Type (فری ڈاؤن لوڈ یا قیمت)
              </span>
              <div className="mt-1.5 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => handlePricingModeChange(false)}
                  className={`rounded-md border px-3 py-2 text-xs font-semibold cursor-pointer ${
                    !isFreeDownload
                      ? 'border-[#f59e0b] bg-[#f59e0b]/15 text-[#f59e0b]'
                      : 'border-white/12 bg-[#18181f] text-[#94a3b8]'
                  }`}
                >
                  Paid Design (PKR)
                </button>
                <button
                  type="button"
                  data-testid="owner-mode-free"
                  onClick={() => handlePricingModeChange(true)}
                  className={`rounded-md border px-3 py-2 text-xs font-semibold cursor-pointer ${
                    isFreeDownload
                      ? 'border-emerald-400 bg-emerald-500/15 text-emerald-300'
                      : 'border-white/12 bg-[#18181f] text-[#94a3b8]'
                  }`}
                >
                  Free DXF Download (مفت)
                </button>
              </div>
            </div>

            {/* DXF Vector File Upload */}
            <div>
              <label htmlFor="owner-dxf-upload" className="block text-xs font-medium text-[#f59e0b]">
                Upload DXF / Vector File (.dxf, .cdr, .svg, .zip)
              </label>
              <div className="mt-1.5 rounded-md border border-dashed border-[#f59e0b]/35 bg-[#18181f] p-3">
                <label
                  htmlFor="owner-dxf-upload"
                  className="flex cursor-pointer items-center gap-2 text-xs text-[#f59e0b]"
                >
                  <FileCode2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Select .DXF file for instant free download or backup</span>
                </label>
                <input
                  id="owner-dxf-upload"
                  type="file"
                  accept=".dxf,.cdr,.svg,.zip,application/dxf"
                  onChange={handleDxfFileSelect}
                  className="mt-2 block w-full text-xs text-[#94a3b8]"
                />
                {dxfFile && (
                  <p className="mt-2 font-mono text-[11px] text-emerald-300">
                    Selected: {dxfFile.name} ({formatBytes(dxfFile.size)})
                  </p>
                )}
              </div>
            </div>

            <div>
              <label htmlFor="owner-photo-upload" className="block text-xs font-medium text-[#e2e8f0]">
                Preview Image / Thumbnail (2D Stencil Picture)
              </label>
              <div className="mt-1.5 rounded-md border border-dashed border-white/15 bg-[#18181f] p-3">
                <label
                  htmlFor="owner-photo-upload"
                  className="flex cursor-pointer items-center gap-2 text-xs text-[#cbd5e1]"
                >
                  <Upload className="h-4 w-4" aria-hidden="true" />
                  <span>Upload 2D preview / metal art photo</span>
                </label>
                <input
                  id="owner-photo-upload"
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoUpload}
                  className="mt-2 block w-full text-xs text-[#94a3b8]"
                />
                {imageUrl && (
                  <img
                    src={imageUrl}
                    alt="Owner upload preview"
                    className="mt-3 h-28 w-full rounded border border-white/10 object-cover"
                  />
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="owner-design-title"
                  className="block text-xs font-medium text-[#e2e8f0]"
                >
                  Design Title (English)
                </label>
                <input
                  id="owner-design-title"
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Modern Jali Main Gate"
                  className="mt-1.5 w-full rounded-md border border-white/12 bg-[#18181f] px-3 py-2 text-sm text-[#e2e8f0] focus:border-[#f59e0b]"
                />
              </div>

              <div>
                <label
                  htmlFor="owner-urdu-title"
                  className="block text-xs font-medium text-[#e2e8f0]"
                >
                  Urdu Subtitle (Optional)
                </label>
                <input
                  id="owner-urdu-title"
                  type="text"
                  dir="rtl"
                  value={urduTitle}
                  onChange={(e) => setUrduTitle(e.target.value)}
                  placeholder="ماڈرن جالی گیٹ ڈیزائن"
                  className="font-urdu mt-1.5 w-full rounded-md border border-white/12 bg-[#18181f] px-3 py-2 text-sm text-[#e2e8f0] focus:border-[#f59e0b]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="sm:col-span-2">
                <label htmlFor="owner-category" className="block text-xs font-medium text-[#e2e8f0]">
                  Category
                </label>
                <select
                  id="owner-category"
                  value={category}
                  onChange={(e) => handleCategoryChange(e.target.value as ProductCategory)}
                  className="mt-1.5 w-full rounded-md border border-white/12 bg-[#18181f] px-3 py-2 text-sm text-[#e2e8f0] focus:border-[#f59e0b]"
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="owner-price" className="block text-xs font-medium text-[#e2e8f0]">
                  {isFreeDownload ? 'Price (FREE)' : 'Price (PKR)'}
                </label>
                <input
                  id="owner-price"
                  type="number"
                  min="0"
                  disabled={isFreeDownload}
                  value={isFreeDownload ? '0' : pricePkr}
                  onChange={(e) => setPricePkr(e.target.value)}
                  className="mt-1.5 w-full rounded-md border border-white/12 bg-[#18181f] px-3 py-2 font-mono text-sm text-[#e2e8f0] tabular-nums disabled:opacity-50 focus:border-[#f59e0b]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="owner-format" className="block text-xs font-medium text-[#e2e8f0]">
                  File Format
                </label>
                <input
                  id="owner-format"
                  type="text"
                  value={format}
                  onChange={(e) => setFormat(e.target.value)}
                  className="mt-1.5 w-full rounded-md border border-white/12 bg-[#18181f] px-3 py-2 font-mono text-xs text-[#e2e8f0] focus:border-[#f59e0b]"
                />
              </div>

              <div>
                <label htmlFor="owner-sizes" className="block text-xs font-medium text-[#e2e8f0]">
                  Sizes (comma-separated)
                </label>
                <input
                  id="owner-sizes"
                  type="text"
                  value={sizesInput}
                  onChange={(e) => setSizesInput(e.target.value)}
                  className="mt-1.5 w-full rounded-md border border-white/12 bg-[#18181f] px-3 py-2 text-xs text-[#e2e8f0] focus:border-[#f59e0b]"
                />
              </div>
            </div>

            <div>
              <span className="block text-xs font-medium text-[#e2e8f0]">Available Materials</span>
              <div className="mt-2 flex flex-wrap gap-3">
                {ALL_MATERIALS.map((mat) => (
                  <label
                    key={mat}
                    className="inline-flex items-center gap-2 text-xs text-[#cbd5e1] cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={selectedMaterials.includes(mat)}
                      onChange={() => toggleMaterial(mat)}
                      className="accent-[#f59e0b]"
                    />
                    {mat}
                  </label>
                ))}
              </div>
            </div>

            <div>
              <label
                htmlFor="owner-description"
                className="block text-xs font-medium text-[#e2e8f0]"
              >
                Description
              </label>
              <textarea
                id="owner-description"
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Clean closed polyline DXF vector / metal sheet details..."
                className="mt-1.5 w-full rounded-md border border-white/12 bg-[#18181f] px-3 py-2 text-sm text-[#e2e8f0] focus:border-[#f59e0b]"
              />
            </div>

            {uploadError && <p className="text-xs text-rose-400">{uploadError}</p>}

            <button
              type="submit"
              className="btn-laser inline-flex w-full items-center justify-center gap-2 rounded-md bg-gradient-to-r from-[#f59e0b] to-[#ea580c] px-5 py-2.5 text-sm font-semibold text-[#09090b] cursor-pointer"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              Publish Design to Storefront
            </button>
          </form>

          <div className="rounded-xl border border-white/10 bg-[#121216] p-6 lg:col-span-7">
            <h3 className="font-display text-2xl font-semibold text-[#e2e8f0]">
              Storefront Inventory ({products.length})
            </h3>
            <p className="mt-1 text-xs text-[#94a3b8]">
              Set price to 0 for FREE download, attach a .DXF file anytime, or delete designs.
            </p>

            <div className="mt-5 space-y-3">
              {products.map((item) => {
                const draftVal = priceDrafts[item.id] ?? String(item.pricePkr);
                const freeItem = isProductFree(item);
                return (
                  <div
                    key={item.id}
                    className="flex flex-col justify-between gap-4 rounded-lg border border-white/[0.08] bg-[#18181f] p-3.5 sm:flex-row sm:items-center"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="h-14 w-18 shrink-0 overflow-hidden rounded border border-white/10 bg-[#e2e8f0]">
                        <ProductVisual
                          imageUrl={item.imageUrl}
                          title={item.title}
                          category={item.category}
                        />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="truncate text-sm font-semibold text-[#e2e8f0]">{item.title}</p>
                          {freeItem && (
                            <span className="rounded bg-emerald-500/20 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-emerald-300 shrink-0">
                              FREE
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-[#94a3b8]">
                          {item.category}
                          {item.dxfFileName ? ` · ${item.dxfFileName}` : ''}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <label
                        htmlFor={`attach-dxf-${item.id}`}
                        className="inline-flex items-center gap-1 rounded-md border border-white/15 bg-[#121216] px-2.5 py-1.5 text-xs font-medium text-[#cbd5e1] hover:border-[#f59e0b]/60 hover:text-[#f59e0b] cursor-pointer"
                      >
                        <FileCode2 className="h-3.5 w-3.5" aria-hidden="true" />
                        {item.dxfFileName ? 'Replace DXF' : 'Upload DXF'}
                      </label>
                      <input
                        id={`attach-dxf-${item.id}`}
                        type="file"
                        accept=".dxf,.cdr,.svg,.zip,application/dxf"
                        onChange={(e) => handleAttachDxfToExisting(item, e)}
                        className="sr-only"
                      />

                      <label htmlFor={`price-${item.id}`} className="sr-only">
                        Price PKR for {item.title}
                      </label>
                      <input
                        id={`price-${item.id}`}
                        type="number"
                        min="0"
                        value={draftVal}
                        onChange={(e) =>
                          setPriceDrafts((prev) => ({ ...prev, [item.id]: e.target.value }))
                        }
                        className="w-24 rounded-md border border-white/12 bg-[#09090b] px-2.5 py-1.5 font-mono text-xs text-[#e2e8f0] tabular-nums focus:border-[#f59e0b]"
                      />
                      <button
                        type="button"
                        onClick={() => handleSavePrice(item)}
                        aria-label={`Save price for ${item.title}`}
                        className="btn-laser inline-flex items-center gap-1 rounded-md border border-[#f59e0b]/45 bg-[#f59e0b]/15 px-3 py-1.5 text-xs font-semibold text-[#f59e0b] hover:bg-[#f59e0b] hover:text-[#09090b] cursor-pointer"
                      >
                        <Save className="h-3.5 w-3.5" aria-hidden="true" />
                        Save
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteProduct(item.id)}
                        aria-label={`Delete ${item.title}`}
                        className="inline-flex items-center gap-1 rounded-md border border-rose-500/30 bg-rose-500/10 px-3 py-1.5 text-xs font-medium text-rose-300 hover:bg-rose-500/25 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        Delete
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
