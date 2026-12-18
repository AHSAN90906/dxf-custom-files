import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildSampleDxfContent,
  isProductFree,
  sanitizeDxfFileName,
  searchAndRankProducts,
} from './dxfFiles';
import { INITIAL_PRODUCTS } from '../data/initialProducts';
import { Product } from '../types';

const baseProduct: Product = {
  id: 'dxf-test-free',
  title: 'Geometric Star Mandala — Free Sample',
  category: 'Free DXF Files',
  format: '.DXF',
  pricePkr: 0,
  isFree: true,
  imageUrl: '/src/assets/images/dxf_wall_frame_stencil_1797569772379.jpg',
  sizes: ['24 × 24 in'],
  materials: ['DXF File Only'],
  description: 'Free test DXF',
  createdAt: 1700000000000,
};

test('detects free DXF products by flag, zero price, or Free DXF Files category', () => {
  assert.equal(isProductFree(baseProduct), true);
  assert.equal(
    isProductFree({ ...baseProduct, category: 'Wall Frames', isFree: false, pricePkr: 0 }),
    true
  );
  assert.equal(
    isProductFree({ ...baseProduct, category: 'Wall Frames', isFree: false, pricePkr: 1500 }),
    false
  );
});

test('sanitizes DXF download filename cleanly', () => {
  assert.equal(
    sanitizeDxfFileName('Modern Gate / 2026', 'custom-gate.dxf'),
    'custom-gate.dxf'
  );
  assert.equal(
    sanitizeDxfFileName('Modern Gate Design!'),
    'modern_gate_design.dxf'
  );
});

test('generates valid ASCII DXF R12 vector structure for free downloads', () => {
  const dxf = buildSampleDxfContent(baseProduct);
  assert.ok(dxf.includes('SECTION'));
  assert.ok(dxf.includes('ENTITIES'));
  assert.ok(dxf.includes('LINE'));
  assert.ok(dxf.includes('CIRCLE'));
  assert.ok(dxf.trim().endsWith('EOF'));
});

test('ranks wall decoration searches with owner and wall decoration pieces at top', () => {
  const ownerPiece: Product = {
    ...baseProduct,
    id: 'dxf-owner-999',
    title: 'Luxury Metal Wall Decoration Leaf Panel',
    category: 'Wall Frames',
    isFree: false,
    pricePkr: 1900,
    createdAt: 1800000000000,
  };
  const results = searchAndRankProducts([ ...INITIAL_PRODUCTS, ownerPiece ], 'wall decoration', 'All');
  assert.ok(results.length >= 2);
  assert.equal(results[0].id, ownerPiece.id);
});
