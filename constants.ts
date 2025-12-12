import { Product } from './types';

// --- Attribute Constants ---
export const PRODUCT_TYPES = ['T-shirt', 'Shirt', 'Jeans', 'Trouser', 'Jogger', 'Shorts', 'Hoodie', 'Belt', 'Wallet', 'Perfume', 'Cap'];
export const CATEGORIES = ['Men', 'Women', 'Kids'];
export const SUBCATEGORIES = ['Round Neck', 'Polo', 'V-Neck', 'Henley', 'Formal', 'Casual'];
export const FIT_TYPES = ['Slim Fit', 'Regular Fit', 'Oversized Fit', 'Comfort Fit'];
export const OTHER_SPECS = ['Half Sleeve', 'Full Sleeve', '3-Quarter Sleeve', 'Sleeveless'];
export const COLORS = ['Black', 'White', 'Navy Blue', 'Olive', 'Grey', 'Red', 'Blue', 'Yellow'];
export const SIZES = ['S', 'M', 'L', 'XL', 'XXL', 'OS'];


// --- SKU Generation Logic ---
const ABBREVIATION_MAP: { [key: string]: string } = {
  // Product Types (2 chars)
  'T-shirt': 'TS', 'Shirt': 'SH', 'Jeans': 'JN', 'Trouser': 'TR', 'Jogger': 'JG', 'Shorts': 'ST', 'Hoodie': 'HD', 'Belt': 'BT', 'Wallet': 'WT', 'Perfume': 'PF', 'Cap': 'CP',
  // Colors (2 chars)
  'Black': 'BK', 'White': 'WH', 'Navy Blue': 'NB', 'Olive': 'OL', 'Grey': 'GY', 'Red': 'RD', 'Blue': 'BL', 'Yellow': 'YW',
  // Categories (1 char)
  'Men': 'M', 'Women': 'W', 'Kids': 'K',
  // Subcategories (1 char)
  'Round Neck': 'R', 'Polo': 'P', 'V-Neck': 'V', 'Henley': 'H', 'Formal': 'F', 'Casual': 'C',
  // Fit Types (1 char)
  'Slim Fit': 'S', 'Regular Fit': 'R', 'Oversized Fit': 'O', 'Comfort Fit': 'F', // Using 'F' for comFort to avoid conflict
  // Other Specs (1 char)
  'Half Sleeve': 'H', 'Full Sleeve': 'F', '3-Quarter Sleeve': 'Q', 'Sleeveless': 'L', // Using 'L' for sLeeveless to avoid conflict
};

const abbreviate = (value: string): string => {
    if (ABBREVIATION_MAP[value]) {
        return ABBREVIATION_MAP[value];
    }
    // Fallback for values not in the map
    const words = value.split(' ');
    if (words.length > 1) {
        return words.map(w => w[0]).join('').slice(0, 2).toUpperCase();
    }
    return value.substring(0, 2).toUpperCase();
};

interface SkuParts {
    productType: string;
    category: string;
    subcategory: string;
    fitType: string;
    otherSpec: string;
    color: string;
    designNumber: string;
    size: string;
}

export const generateSku = ({ productType, designNumber, category, subcategory, fitType, otherSpec, color, size }: SkuParts): string => {
    const pType = abbreviate(productType) || 'XX';
    const des = (designNumber || '000').toUpperCase().replace(/[^A-Z0-9]/g, '');
    const cat = abbreviate(category) || 'X';
    const sub = abbreviate(subcategory) || 'X';
    const fit = abbreviate(fitType) || 'X';
    const spec = abbreviate(otherSpec) || 'X';
    const col = abbreviate(color) || 'XX';
    const siz = size.toUpperCase() || 'SZ';

    // Format: [ProductType][DesignNumber][Category][Subcategory][FitType][Specification][Color][Size]
    return `${pType}${des}${cat}${sub}${fit}${spec}${col}${siz}`;
};

// --- Initial Data ---
export const INITIAL_PRODUCTS: Product[] = [
  {
    id: '1',
    sku: 'TS101MRRHBKL',
    name: 'Classic Crew Neck T-Shirt',
    productType: 'T-shirt',
    category: 'Men',
    subcategory: 'Round Neck',
    fitType: 'Regular Fit',
    otherSpec: 'Half Sleeve',
    color: 'Black',
    designNumber: '101',
    size: 'L',
    price: 25.99,
    vendor: 'Supplier A',
    notes: 'Bestseller for summer collection.',
    description: 'Made from 100% premium cotton, this classic crew neck t-shirt offers both comfort and style. Perfect for everyday wear.',
    stock: {
      current: 75,
      lowStockThreshold: 20,
    },
    stockHistory: [
      { id: 'h1', type: 'IN', quantity: 100, date: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString() },
      { id: 'h2', type: 'OUT', quantity: 25, date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString() }
    ],
  },
  {
    id: '2',
    sku: 'JN205WCSFBLM',
    name: 'Skinny Fit Denim Jeans',
    productType: 'Jeans',
    category: 'Women',
    subcategory: 'Casual',
    fitType: 'Slim Fit',
    otherSpec: 'Full Sleeve', // N/A for jeans, but for consistency
    color: 'Blue',
    designNumber: '205',
    size: 'M',
    price: 79.50,
    vendor: 'Denim Co.',
    notes: '',
    description: 'A modern take on a classic style. These skinny fit jeans are crafted from stretch-denim for a flattering, comfortable fit that moves with you.',
    stock: {
      current: 40,
      lowStockThreshold: 15,
    },
    stockHistory: [
        { id: 'h3', type: 'IN', quantity: 50, date: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString() },
        { id: 'h4', type: 'OUT', quantity: 10, date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString() }
    ],
  },
  {
    id: '3',
    sku: 'HD115MCFFGYXL',
    name: 'Fleece Lined Hoodie',
    productType: 'Hoodie',
    category: 'Men',
    subcategory: 'Casual',
    fitType: 'Comfort Fit',
    otherSpec: 'Full Sleeve',
    color: 'Grey',
    designNumber: '115',
    size: 'XL',
    price: 55.00,
    vendor: 'Supplier B',
    notes: 'Ideal for winter.',
    description: 'Stay warm and cozy with our fleece-lined hoodie. Features a soft interior, adjustable drawstring hood, and a spacious front pocket.',
    stock: {
      current: 12,
      lowStockThreshold: 10,
    },
    stockHistory: [
        { id: 'h5', type: 'IN', quantity: 30, date: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000).toISOString() },
        { id: 'h6', type: 'OUT', quantity: 18, date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString() }
    ],
  },
  {
    id: '4',
    sku: 'CP501ACRXRdos',
    name: 'Baseball Cap',
    productType: 'Cap',
    category: 'Men', // Changed from Accessories
    subcategory: 'Casual',
    fitType: 'Regular Fit',
    otherSpec: 'Half Sleeve', // Changed from N/A
    color: 'Red',
    designNumber: '501',
    size: 'OS',
    price: 19.99,
    vendor: 'Caps & More',
    notes: 'One size fits all.',
    description: 'A classic six-panel baseball cap made from durable cotton twill. Features an adjustable strap for a custom fit.',
    stock: {
      current: 150,
      lowStockThreshold: 50,
    },
    stockHistory: [
        { id: 'h7', type: 'IN', quantity: 200, date: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000).toISOString() },
        { id: 'h8', type: 'OUT', quantity: 50, date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString() }
    ],
  }
];