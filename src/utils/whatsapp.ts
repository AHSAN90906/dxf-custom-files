import {
  CustomDxfOrderInput,
  DeliverySpeed,
  MaterialOption,
  Product,
  ReadyOrderInput,
  StoreSettings,
  ValidationResult,
} from '../types';

export const WHATSAPP_NUMBER_INTL = '923055330894';
export const WHATSAPP_DISPLAY_NUMBER = '03055330894';
export const OWNER_SECRET_CODE = 'ahsan786';
export const PRODUCTS_STORAGE_KEY = 'dxf_custom_files_products_v1';
export const SETTINGS_STORAGE_KEY = 'dxf_custom_files_settings_v1';

export const DEFAULT_CUSTOM_BASE_PRICES: Record<MaterialOption, number> = {
  'DXF File Only': 1500,
  'MS (Mild Steel)': 6500,
  'GI/Silver': 7800,
  'Stainless Steel': 11500,
};

export const DEFAULT_STORE_SETTINGS: StoreSettings = {
  urgentFeePkr: 0,
  customBasePrices: { ...DEFAULT_CUSTOM_BASE_PRICES },
};

export function formatPkr(amount: number): string {
  const safe = Number.isFinite(amount) && amount >= 0 ? Math.round(amount) : 0;
  return `PKR ${safe.toLocaleString('en-PK')}`;
}

export function getUrgentFee(deliverySpeed: DeliverySpeed, urgentFeePkr = 0): number {
  if (deliverySpeed !== 'urgent') return 0;
  return Number.isFinite(urgentFeePkr) && urgentFeePkr > 0 ? Math.round(urgentFeePkr) : 0;
}

export function calculateReadyOrderTotal(
  unitPricePkr: number,
  quantity: number,
  deliverySpeed: DeliverySpeed,
  urgentFeePkr = 0
): number {
  const safePrice = Number.isFinite(unitPricePkr) && unitPricePkr > 0 ? unitPricePkr : 0;
  const safeQty = Number.isFinite(quantity) && quantity >= 1 ? Math.floor(quantity) : 1;
  return safePrice * safeQty + getUrgentFee(deliverySpeed, urgentFeePkr);
}

export function calculateCustomOrderTotal(
  material: MaterialOption,
  deliverySpeed: DeliverySpeed,
  urgentFeePkr = 0,
  customBasePrices: Record<MaterialOption, number> = DEFAULT_CUSTOM_BASE_PRICES
): number {
  const base = customBasePrices[material] ?? DEFAULT_CUSTOM_BASE_PRICES[material] ?? 1500;
  return base + getUrgentFee(deliverySpeed, urgentFeePkr);
}

export function formatDeliverySpeedLabel(deliverySpeed: DeliverySpeed): string {
  return deliverySpeed === 'urgent'
    ? 'Urgent 4 Hours Express (4 گھنٹے میں فوری تیار)'
    : 'Standard 10 Hours (10 گھنٹے میں تیار)';
}

export function validateReadyOrderInput(input: ReadyOrderInput): ValidationResult {
  const errors: Record<string, string> = {};

  if (!input.selectedSize.trim()) {
    errors.selectedSize = 'Please select dimensions / size (Feet or Inches).';
  }
  if (!input.selectedMaterial.trim()) {
    errors.selectedMaterial = 'Please select a material or DXF format.';
  }
  if (input.customerName.trim().length < 2) {
    errors.customerName = 'Please enter your name (نام درج کریں).';
  }
  const digits = input.customerPhone.replace(/\D/g, '');
  if (digits.length < 10) {
    errors.customerPhone = 'Please enter a valid WhatsApp / phone number.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function buildReadyOrderWhatsAppMessage(input: ReadyOrderInput): string {
  const isDxfOnly = input.selectedMaterial === 'DXF File Only';
  const effectiveQty = isDxfOnly ? 1 : Math.max(1, Math.floor(input.quantity || 1));
  const totalPkr = calculateReadyOrderTotal(
    input.product.pricePkr,
    effectiveQty,
    input.deliverySpeed,
    input.urgentFeePkr ?? 0
  );

  const lines = [
    'New Order - DXF Custom Files',
    '',
    'Order Type: Ready Design',
    `Category: ${input.product.category}`,
    `Design Name: ${input.product.title}`,
    `Format: ${input.product.format}`,
    `Dimensions / Pamaish: ${input.selectedSize}`,
    `Material: ${input.selectedMaterial}`,
  ];

  if (!isDxfOnly) {
    lines.push(`Quantity: ${effectiveQty} Pieces`);
  }

  if (input.customText?.trim()) {
    lines.push(`Custom Text in Design: ${input.customText.trim()}`);
  }

  lines.push(`Delivery Speed: ${formatDeliverySpeedLabel(input.deliverySpeed)}`);
  lines.push(`Total Price: ${formatPkr(totalPkr)}`);

  if (input.designImageUrl && /^https?:\/\//i.test(input.designImageUrl)) {
    lines.push(`Design Picture: ${input.designImageUrl}`);
  }
  if (input.referenceFileName?.trim()) {
    lines.push(`Customer Reference Pic: ${input.referenceFileName.trim()} (Attached/Pasted below)`);
  }

  lines.push(
    '',
    `Customer Name: ${input.customerName.trim()}`,
    `Phone: ${input.customerPhone.trim()}`,
    `Instructions: ${input.instructions.trim() || 'Standard ready-to-cut design'}`,
    '',
    'Please confirm this order and attach/paste the design picture in WhatsApp. / براہ کرم آرڈر کی تصدیق کریں اور تصویر واٹس ایپ چیٹ میں بھیجیں۔'
  );

  return lines.join('\n');
}

export function buildReadyOrderWhatsAppUrl(input: ReadyOrderInput): string {
  return `https://wa.me/${WHATSAPP_NUMBER_INTL}?text=${encodeURIComponent(
    buildReadyOrderWhatsAppMessage(input)
  )}`;
}

export function validateCustomDxfOrderInput(input: CustomDxfOrderInput): ValidationResult {
  const errors: Record<string, string> = {};

  const w = Number(input.width);
  const h = Number(input.height);
  if (!input.width.trim() || !Number.isFinite(w) || w <= 0) {
    errors.width = 'Enter width greater than 0 (چوڑائی درج کریں).';
  }
  if (!input.height.trim() || !Number.isFinite(h) || h <= 0) {
    errors.height = 'Enter height greater than 0 (اونچائی درج کریں).';
  }
  if (input.customerName.trim().length < 2) {
    errors.customerName = 'Please enter your name (نام درج کریں).';
  }
  const digits = input.customerPhone.replace(/\D/g, '');
  if (digits.length < 10) {
    errors.customerPhone = 'Please enter a valid WhatsApp / phone number.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function buildCustomDxfOrderWhatsAppMessage(input: CustomDxfOrderInput): string {
  const isDxfOnly = input.material === 'DXF File Only';
  const safeQty = Math.max(1, Math.floor(input.quantity ?? 1));
  const unitLabel = input.unit === 'Feet' ? 'Feet (فٹ)' : 'Inches (انچ)';
  const refPhotoInfo = input.referenceFileName.trim()
    ? `Customer Photo: ${input.referenceFileName.trim()} (Attached/Pasted below)`
    : 'Customer Photo: Will attach/paste in WhatsApp chat';

  const lines = [
    'New Order - DXF Custom Files',
    '',
    'Order Type: Custom DXF / Metal Art Quote',
    `Category: ${input.category}`,
    `Design Name: Custom ${input.category}`,
    `Dimensions / Pamaish: ${input.width.trim()} × ${input.height.trim()} ${unitLabel}`,
    `Material: ${input.material}`,
  ];

  if (!isDxfOnly) {
    lines.push(`Quantity: ${safeQty} Pieces`);
  }

  if (input.customText?.trim()) {
    lines.push(`Custom Text in Design: ${input.customText.trim()}`);
  }

  lines.push(
    `Delivery Speed: ${formatDeliverySpeedLabel(input.deliverySpeed)}`,
    'Price Quote: Owner will decide per piece on WhatsApp / قیمت کا فیصلہ پیس کے مطابق واٹس ایپ پر ہوگا',
    '',
    `Customer Name: ${input.customerName.trim()}`,
    `Phone: ${input.customerPhone.trim()}`,
    `Instructions: ${input.instructions.trim() || 'Flat 2D black silhouette stencil, bold connected lines'}`,
    refPhotoInfo,
    '',
    'Please paste (Ctrl+V) or attach your selected picture in this WhatsApp chat. / براہ کرم اپنی تصویر یہاں واٹس ایپ چیٹ میں بھیجیں۔'
  );

  return lines.join('\n');
}

export function buildCustomDxfOrderWhatsAppUrl(input: CustomDxfOrderInput): string {
  return `https://wa.me/${WHATSAPP_NUMBER_INTL}?text=${encodeURIComponent(
    buildCustomDxfOrderWhatsAppMessage(input)
  )}`;
}

export function verifyOwnerPassword(password: string): boolean {
  return password === OWNER_SECRET_CODE;
}

export function isAdminHash(hashOrUrl: string): boolean {
  const normalized = hashOrUrl.trim().toLowerCase();
  return normalized === '#admin' || normalized.endsWith('#admin');
}

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

export function loadProductsFromStorage(
  storage: StorageLike | null | undefined,
  fallbackProducts: Product[]
): Product[] {
  if (!storage) return fallbackProducts;
  try {
    const raw = storage.getItem(PRODUCTS_STORAGE_KEY);
    if (!raw) return fallbackProducts;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return fallbackProducts;
    return parsed.filter(
      (item): item is Product =>
        Boolean(item) &&
        typeof item.id === 'string' &&
        typeof item.title === 'string' &&
        typeof item.category === 'string' &&
        typeof item.pricePkr === 'number'
    );
  } catch {
    return fallbackProducts;
  }
}

export function saveProductsToStorage(
  storage: StorageLike | null | undefined,
  products: Product[]
): boolean {
  if (!storage) return false;
  try {
    storage.setItem(PRODUCTS_STORAGE_KEY, JSON.stringify(products));
    return true;
  } catch {
    return false;
  }
}

export function loadSettingsFromStorage(
  storage: StorageLike | null | undefined
): StoreSettings {
  if (!storage) {
    return {
      urgentFeePkr: DEFAULT_STORE_SETTINGS.urgentFeePkr,
      customBasePrices: { ...DEFAULT_CUSTOM_BASE_PRICES },
    };
  }
  try {
    const raw = storage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) {
      return {
        urgentFeePkr: DEFAULT_STORE_SETTINGS.urgentFeePkr,
        customBasePrices: { ...DEFAULT_CUSTOM_BASE_PRICES },
      };
    }
    const parsed = JSON.parse(raw);
    const urgentFeePkr =
      typeof parsed?.urgentFeePkr === 'number' && parsed.urgentFeePkr >= 0
        ? Math.round(parsed.urgentFeePkr)
        : 0;
    const customBasePrices: Record<MaterialOption, number> = {
      'DXF File Only':
        typeof parsed?.customBasePrices?.['DXF File Only'] === 'number'
          ? Math.max(0, Math.round(parsed.customBasePrices['DXF File Only']))
          : DEFAULT_CUSTOM_BASE_PRICES['DXF File Only'],
      'MS (Mild Steel)':
        typeof parsed?.customBasePrices?.['MS (Mild Steel)'] === 'number'
          ? Math.max(0, Math.round(parsed.customBasePrices['MS (Mild Steel)']))
          : DEFAULT_CUSTOM_BASE_PRICES['MS (Mild Steel)'],
      'GI/Silver':
        typeof parsed?.customBasePrices?.['GI/Silver'] === 'number'
          ? Math.max(0, Math.round(parsed.customBasePrices['GI/Silver']))
          : DEFAULT_CUSTOM_BASE_PRICES['GI/Silver'],
      'Stainless Steel':
        typeof parsed?.customBasePrices?.['Stainless Steel'] === 'number'
          ? Math.max(0, Math.round(parsed.customBasePrices['Stainless Steel']))
          : DEFAULT_CUSTOM_BASE_PRICES['Stainless Steel'],
    };
    return { urgentFeePkr, customBasePrices };
  } catch {
    return {
      urgentFeePkr: DEFAULT_STORE_SETTINGS.urgentFeePkr,
      customBasePrices: { ...DEFAULT_CUSTOM_BASE_PRICES },
    };
  }
}

export function saveSettingsToStorage(
  storage: StorageLike | null | undefined,
  settings: StoreSettings
): boolean {
  if (!storage) return false;
  try {
    storage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
    return true;
  } catch {
    return false;
  }
}

export function addProductToCatalog(products: Product[], newProduct: Product): Product[] {
  return [newProduct, ...products];
}

export function updateProductPriceInCatalog(
  products: Product[],
  productId: string,
  newPricePkr: number
): Product[] {
  const safePrice = Number.isFinite(newPricePkr) && newPricePkr >= 0 ? Math.round(newPricePkr) : 0;
  return products.map((product) =>
    product.id === productId
      ? { ...product, pricePkr: safePrice, isFree: safePrice === 0 }
      : product
  );
}

export function updateProductInCatalog(
  products: Product[],
  productId: string,
  updates: Partial<Product>
): Product[] {
  return products.map((product) =>
    product.id === productId ? { ...product, ...updates } : product
  );
}

export function deleteProductFromCatalog(products: Product[], productId: string): Product[] {
  return products.filter((product) => product.id !== productId);
}
