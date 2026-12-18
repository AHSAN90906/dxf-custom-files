import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildCustomDxfOrderWhatsAppMessage,
  buildCustomDxfOrderWhatsAppUrl,
  buildReadyOrderWhatsAppMessage,
  buildReadyOrderWhatsAppUrl,
  calculateCustomOrderTotal,
  calculateReadyOrderTotal,
  DEFAULT_STORE_SETTINGS,
  loadSettingsFromStorage,
  saveSettingsToStorage,
  validateCustomDxfOrderInput,
  validateReadyOrderInput,
  WHATSAPP_NUMBER_INTL,
} from './whatsapp';
import { Product } from '../types';

const sampleProduct: Product = {
  id: 'dxf-test-1',
  title: 'Royal Mughal Jali Gate & Darwaza',
  category: 'Jali Gates & Darwaza',
  format: '.DXF / .CDR / .SVG',
  pricePkr: 2200,
  imageUrl: '/src/assets/images/dxf_jali_gate_stencil_1797569773061.jpg',
  sizes: ['4 × 8 ft Standard Sheet'],
  materials: ['DXF File Only', 'MS (Mild Steel)'],
  description: 'Gate stencil',
  createdAt: 1700000000000,
};

test('defaults 4-hour express extra fee to 0 and supports owner-customized fee', () => {
  assert.equal(WHATSAPP_NUMBER_INTL, '923055330894');
  assert.equal(DEFAULT_STORE_SETTINGS.urgentFeePkr, 0);
  assert.equal(calculateReadyOrderTotal(2200, 1, 'urgent', 0), 2200);
  assert.equal(calculateReadyOrderTotal(2200, 1, 'urgent', 500), 2700);
  assert.equal(calculateCustomOrderTotal('DXF File Only', 'urgent', 0), 1500);
  assert.equal(calculateCustomOrderTotal('DXF File Only', 'urgent', 750), 2250);
});

test('omits Quantity for DXF File Only ready orders and includes custom text & photo info', () => {
  const input = {
    product: sampleProduct,
    selectedSize: '4 × 8 ft Standard Sheet',
    selectedMaterial: 'DXF File Only',
    deliverySpeed: 'urgent' as const,
    quantity: 3,
    customText: 'Bhatti House',
    referenceFileName: 'gate-sample.jpg',
    designImageUrl: 'https://example.com/gate.jpg',
    customerName: 'Hamza Raza',
    customerPhone: '03019876543',
    instructions: 'Rawalpindi delivery',
    urgentFeePkr: 0,
  };

  assert.equal(validateReadyOrderInput(input).valid, true);
  const msg = buildReadyOrderWhatsAppMessage(input);
  assert.match(msg, /New Order - DXF Custom Files/);
  assert.match(msg, /Custom Text in Design: Bhatti House/);
  assert.match(msg, /Customer Reference Pic: gate-sample\.jpg/);
  assert.match(msg, /Design Picture: https:\/\/example\.com\/gate\.jpg/);
  assert.equal(/Quantity:/i.test(msg), false);
  assert.equal(/easypaisa/i.test(msg), false);
  assert.equal(/email/i.test(msg), false);

  const url = buildReadyOrderWhatsAppUrl(input);
  assert.ok(url.startsWith('https://wa.me/923055330894?text='));
});

test('builds custom DXF quote without auto prices and omits Quantity only for DXF File Only', () => {
  const dxfOnlyInput = {
    category: 'Calligraphy' as const,
    material: 'DXF File Only' as const,
    quantity: 5,
    width: '4',
    height: '2.5',
    unit: 'Feet' as const,
    deliverySpeed: 'urgent' as const,
    customText: 'Mashallah',
    referenceFileName: 'mosque-sketch.jpg',
    instructions: 'Flat 2D black silhouette stencil',
    customerName: 'Tariq Mahmood',
    customerPhone: '03115556677',
  };

  assert.equal(validateCustomDxfOrderInput(dxfOnlyInput).valid, true);
  const dxfMsg = buildCustomDxfOrderWhatsAppMessage(dxfOnlyInput);
  assert.match(dxfMsg, /Custom Text in Design: Mashallah/);
  assert.match(dxfMsg, /mosque-sketch\.jpg/);
  assert.equal(/Quantity:/i.test(dxfMsg), false);
  assert.equal(/PKR/i.test(dxfMsg), false);
  assert.match(dxfMsg, /Owner will decide per piece on WhatsApp/);

  const metalInput = {
    ...dxfOnlyInput,
    material: 'MS (Mild Steel)' as const,
    quantity: 4,
  };
  const metalMsg = buildCustomDxfOrderWhatsAppMessage(metalInput);
  assert.match(metalMsg, /Quantity: 4 Pieces/);
  assert.equal(/PKR/i.test(metalMsg), false);

  const url = buildCustomDxfOrderWhatsAppUrl(metalInput);
  assert.ok(url.startsWith('https://wa.me/923055330894?text='));
});

test('persists owner-customized urgent fee and base prices in localStorage', () => {
  const mem = new Map<string, string>();
  const storage = {
    getItem: (k: string) => mem.get(k) ?? null,
    setItem: (k: string, v: string) => {
      mem.set(k, v);
    },
  };

  saveSettingsToStorage(storage, {
    urgentFeePkr: 600,
    customBasePrices: {
      'DXF File Only': 1200,
      'MS (Mild Steel)': 6000,
      'GI/Silver': 7500,
      'Stainless Steel': 11000,
    },
  });

  const loaded = loadSettingsFromStorage(storage);
  assert.equal(loaded.urgentFeePkr, 600);
  assert.equal(loaded.customBasePrices['DXF File Only'], 1200);
});
