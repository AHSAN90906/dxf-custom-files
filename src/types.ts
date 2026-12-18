export type ProductCategory =
  | 'Wall Frames'
  | 'Islamic Calligraphy'
  | 'Jali Gates & Darwaza'
  | 'Animals & Nature'
  | 'DXF Bundles'
  | 'Free DXF Files';

export type DeliverySpeed = 'standard' | 'urgent';

export type MaterialOption =
  | 'DXF File Only'
  | 'MS (Mild Steel)'
  | 'GI/Silver'
  | 'Stainless Steel';

export interface StoreSettings {
  urgentFeePkr: number;
  customBasePrices: Record<MaterialOption, number>;
}

export interface Product {
  id: string;
  title: string;
  urduTitle?: string;
  category: ProductCategory;
  format: string;
  pricePkr: number;
  isFree?: boolean;
  dxfFileName?: string;
  dxfFileId?: string;
  dxfContent?: string;
  imageUrl: string;
  sizes: string[];
  materials: string[];
  description: string;
  createdAt: number;
}

export interface ReadyOrderInput {
  product: Product;
  selectedSize: string;
  selectedMaterial: string;
  deliverySpeed: DeliverySpeed;
  quantity: number;
  customText?: string;
  referenceFileName?: string;
  designImageUrl?: string;
  customerName: string;
  customerPhone: string;
  instructions: string;
  urgentFeePkr?: number;
}

export interface CustomDxfOrderInput {
  category:
    | 'Wall Frame'
    | 'Calligraphy'
    | 'Jali Gate / Darwaza'
    | 'Custom Stencil'
    | 'Other Decoration';
  material: MaterialOption;
  quantity?: number;
  width: string;
  height: string;
  unit: 'Feet' | 'Inches';
  deliverySpeed: DeliverySpeed;
  customText?: string;
  referenceFileName: string;
  instructions: string;
  customerName: string;
  customerPhone: string;
  urgentFeePkr?: number;
  customBasePrices?: Record<MaterialOption, number>;
}

export interface ValidationResult {
  valid: boolean;
  errors: Record<string, string>;
}
