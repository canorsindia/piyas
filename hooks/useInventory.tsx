import React, { createContext, useContext, ReactNode } from 'react';
import useLocalStorage from './useLocalStorage';
import { Product, StockMovement } from '../types';
import { 
    INITIAL_PRODUCTS, 
    PRODUCT_TYPES as INITIAL_PRODUCT_TYPES,
    CATEGORIES as INITIAL_CATEGORIES,
    SUBCATEGORIES as INITIAL_SUBCATEGORIES,
    FIT_TYPES as INITIAL_FIT_TYPES,
    OTHER_SPECS as INITIAL_OTHER_SPECS,
    COLORS as INITIAL_COLORS,
    SIZES as INITIAL_SIZES
} from '../constants';

export type AttributeType = 'productTypes' | 'categories' | 'subcategories' | 'fitTypes' | 'otherSpecs' | 'colors' | 'sizes';

interface InventoryContextType {
  products: Product[];
  addProduct: (product: Omit<Product, 'id' | 'sku' | 'stock' | 'stockHistory'> & { sku: string; initialStock: number; lowStockThreshold: number; }) => void;
  updateProduct: (updatedProduct: Product) => void;
  getProductBySku: (sku: string) => Product | undefined;
  getProductById: (id: string) => Product | undefined;
  updateStock: (productId: string, movement: Omit<StockMovement, 'id' | 'date'>) => void;
  bulkUpdateStock: (productIds: string[], movement: Omit<StockMovement, 'id' | 'date'>) => void;
  
  // Attribute Management
  productTypes: string[];
  categories: string[];
  subcategories: string[];
  fitTypes: string[];
  otherSpecs: string[];
  colors: string[];
  sizes: string[];
  
  addAttribute: (type: AttributeType, value: string) => boolean;
  updateAttribute: (type: AttributeType, oldValue: string, newValue: string) => boolean;
  deleteAttribute: (type: AttributeType, value: string) => boolean;
}

const InventoryContext = createContext<InventoryContextType | undefined>(undefined);

export const InventoryProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [products, setProducts] = useLocalStorage<Product[]>('inventory_products', INITIAL_PRODUCTS);

  // --- Attribute State Management ---
  const [productTypes, setProductTypes] = useLocalStorage<string[]>('attr_productTypes', INITIAL_PRODUCT_TYPES);
  const [categories, setCategories] = useLocalStorage<string[]>('attr_categories', INITIAL_CATEGORIES);
  const [subcategories, setSubcategories] = useLocalStorage<string[]>('attr_subcategories', INITIAL_SUBCATEGORIES);
  const [fitTypes, setFitTypes] = useLocalStorage<string[]>('attr_fitTypes', INITIAL_FIT_TYPES);
  const [otherSpecs, setOtherSpecs] = useLocalStorage<string[]>('attr_otherSpecs', INITIAL_OTHER_SPECS);
  const [colors, setColors] = useLocalStorage<string[]>('attr_colors', INITIAL_COLORS);
  const [sizes, setSizes] = useLocalStorage<string[]>('attr_sizes', INITIAL_SIZES);

  const attributeMap = {
    productTypes: { state: productTypes, setter: setProductTypes, key: 'productType' },
    categories: { state: categories, setter: setCategories, key: 'category' },
    subcategories: { state: subcategories, setter: setSubcategories, key: 'subcategory' },
    fitTypes: { state: fitTypes, setter: setFitTypes, key: 'fitType' },
    otherSpecs: { state: otherSpecs, setter: setOtherSpecs, key: 'otherSpec' },
    colors: { state: colors, setter: setColors, key: 'color' },
    sizes: { state: sizes, setter: setSizes, key: 'size' },
  };

  const addAttribute = (type: AttributeType, value: string): boolean => {
    const { state, setter } = attributeMap[type];
    if (state.includes(value)) {
      alert(`Error: "${value}" already exists.`);
      return false;
    }
    setter(prev => [...prev, value]);
    return true;
  };

  const updateAttribute = (type: AttributeType, oldValue: string, newValue: string): boolean => {
    const { state, setter, key } = attributeMap[type];
    if (state.includes(newValue) && newValue !== oldValue) {
      alert(`Error: "${newValue}" already exists.`);
      return false;
    }
    
    // Update attribute list
    setter(prev => prev.map(item => (item === oldValue ? newValue : item)));
    
    // Update all products using this attribute
    setProducts(prevProducts => 
      prevProducts.map(p => {
        if (p[key as keyof Product] === oldValue) {
          return { ...p, [key]: newValue };
        }
        return p;
      })
    );
    return true;
  };

  const deleteAttribute = (type: AttributeType, value: string): boolean => {
    const { state, setter, key } = attributeMap[type];
    const isUsed = products.some(p => p[key as keyof Product] === value);
    
    if (isUsed) {
      alert(`Cannot delete "${value}" because it is currently used by one or more products.`);
      return false;
    }
    
    setter(prev => prev.filter(item => item !== value));
    return true;
  };


  // --- Product Management ---
  const addProduct = (newProductData: Omit<Product, 'id' | 'sku' | 'stock' | 'stockHistory'> & { sku: string; initialStock: number; lowStockThreshold: number; }) => {
    const newProduct: Product = {
        ...newProductData,
        id: new Date().toISOString(),
        stock: {
            current: newProductData.initialStock,
            lowStockThreshold: newProductData.lowStockThreshold,
        },
        stockHistory: newProductData.initialStock > 0 ? [
            {
                id: `h-${new Date().toISOString()}`,
                type: 'IN',
                quantity: newProductData.initialStock,
                date: new Date().toISOString(),
                notes: 'Initial stock',
            }
        ] : [],
    };
    setProducts(prev => [...prev, newProduct]);
  };

  const updateProduct = (updatedProduct: Product) => {
    setProducts(prev => prev.map(p => (p.id === updatedProduct.id ? updatedProduct : p)));
  };

  const getProductBySku = (sku: string) => {
    return products.find(p => p.sku === sku);
  };

  const getProductById = (id: string) => {
    return products.find(p => p.id === id);
  };

  const updateStock = (productId: string, movement: Omit<StockMovement, 'id' | 'date'>) => {
    setProducts(prev => prev.map(p => {
      if (p.id === productId) {
        let newCurrentStock = p.stock.current;
        if (movement.type === 'IN' || movement.type === 'RETURN') {
            newCurrentStock += movement.quantity;
        } else if (movement.type === 'OUT') {
            newCurrentStock -= movement.quantity;
        }

        const newHistoryEntry: StockMovement = {
          ...movement,
          id: `h-${new Date().toISOString()}`,
          date: new Date().toISOString(),
        };

        return {
          ...p,
          stock: { ...p.stock, current: Math.max(0, newCurrentStock) },
          stockHistory: [newHistoryEntry, ...p.stockHistory],
        };
      }
      return p;
    }));
  };
  
  const bulkUpdateStock = (productIds: string[], movement: Omit<StockMovement, 'id' | 'date'>) => {
    const idSet = new Set(productIds);
    setProducts(prev => prev.map(p => {
        if (idSet.has(p.id)) {
            let newCurrentStock = p.stock.current;
            if (movement.type === 'IN' || movement.type === 'RETURN') {
                newCurrentStock += movement.quantity;
            } else if (movement.type === 'OUT') {
                newCurrentStock -= movement.quantity;
            }

            const newHistoryEntry: StockMovement = {
                ...movement,
                id: `h-${new Date().toISOString()}-${p.id}`,
                date: new Date().toISOString(),
            };

            return {
                ...p,
                stock: { ...p.stock, current: Math.max(0, newCurrentStock) },
                stockHistory: [newHistoryEntry, ...p.stockHistory],
            };
        }
        return p;
    }));
};

  const contextValue = {
      products,
      addProduct,
      updateProduct,
      getProductBySku,
      getProductById,
      updateStock,
      bulkUpdateStock,
      productTypes,
      categories,
      subcategories,
      fitTypes,
      otherSpecs,
      colors,
      sizes,
      addAttribute,
      updateAttribute,
      deleteAttribute,
  };

  return (
    <InventoryContext.Provider value={contextValue}>
      {children}
    </InventoryContext.Provider>
  );
};

export const useInventory = (): InventoryContextType => {
  const context = useContext(InventoryContext);
  if (context === undefined) {
    throw new Error('useInventory must be used within an InventoryProvider');
  }
  return context;
};
