import React, { useState, useEffect, useCallback } from 'react';
import { useInventory } from '../hooks/useInventory';
import { useNavigate } from 'react-router-dom';
import { generateSku } from '../constants';


const AddProduct: React.FC = () => {
  const { 
    addProduct, 
    getProductBySku,
    productTypes,
    categories,
    subcategories,
    fitTypes,
    otherSpecs,
    colors,
    sizes,
   } = useInventory();

  const [name, setName] = useState('');
  const [productType, setProductType] = useState(productTypes[0] || '');
  const [category, setCategory] = useState(categories[0] || '');
  const [subcategory, setSubcategory] = useState(subcategories[0] || '');
  const [fitType, setFitType] = useState(fitTypes[0] || '');
  const [otherSpec, setOtherSpec] = useState(otherSpecs[0] || '');
  const [color, setColor] = useState(colors[0] || '');
  const [designNumber, setDesignNumber] = useState('');
  const [size, setSize] = useState(sizes[0] || '');
  const [price, setPrice] = useState(0);
  const [vendor, setVendor] = useState('');
  const [notes, setNotes] = useState('');
  const [description, setDescription] = useState('');
  const [initialStock, setInitialStock] = useState(0);
  const [lowStockThreshold, setLowStockThreshold] = useState(10);
  const [generatedSku, setGeneratedSku] = useState('');
  const [skuExists, setSkuExists] = useState(false);

  const navigate = useNavigate();
  
  // Set initial state from context when component mounts
  useEffect(() => {
    if (productTypes.length > 0) setProductType(productTypes[0]);
    if (categories.length > 0) setCategory(categories[0]);
    if (subcategories.length > 0) setSubcategory(subcategories[0]);
    if (fitTypes.length > 0) setFitType(fitTypes[0]);
    if (otherSpecs.length > 0) setOtherSpec(otherSpecs[0]);
    if (colors.length > 0) setColor(colors[0]);
    if (sizes.length > 0) setSize(sizes[0]);
  }, [productTypes, categories, subcategories, fitTypes, otherSpecs, colors, sizes]);

  const handleGenerateSku = useCallback(() => {
    if (!productType || !category || !subcategory || !fitType || !otherSpec || !color || !size) return;
    const sku = generateSku({ productType, category, subcategory, fitType, otherSpec, color, designNumber, size });
    setGeneratedSku(sku);
    if (getProductBySku(sku)) {
      setSkuExists(true);
    } else {
      setSkuExists(false);
    }
  }, [productType, category, subcategory, fitType, otherSpec, color, designNumber, size, getProductBySku]);

  useEffect(() => {
    handleGenerateSku();
  }, [handleGenerateSku]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (skuExists) {
        alert("SKU already exists! Please change product details to generate a unique SKU.");
        return;
    }
    addProduct({
        name,
        productType,
        category,
        subcategory,
        fitType,
        otherSpec,
        color,
        designNumber,
        size,
        price,
        vendor,
        notes,
        description,
        sku: generatedSku,
        initialStock,
        lowStockThreshold
    });
    alert('Product added successfully!');
    navigate('/products');
  };

  const formInputClass = "w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-primary-500";
  const formLabelClass = "block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1";
  
  const FormSelect: React.FC<{ label: string; value: string; onChange: (e: React.ChangeEvent<HTMLSelectElement>) => void; options: string[] }> = ({ label, value, onChange, options }) => (
    <div>
        <label className={formLabelClass}>{label}</label>
        <select value={value} onChange={onChange} className={formInputClass}>
            {options.map(opt => <option key={opt} value={opt}>{opt}</option>)}
        </select>
    </div>
  );

  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-6">Add New Product</h1>
      <div className="bg-white dark:bg-gray-800 shadow-lg rounded-xl p-8 mb-6">
        <h2 className="text-xl font-semibold text-gray-800 dark:text-white">Generated SKU</h2>
        <div className={`mt-2 p-4 rounded-lg ${skuExists ? 'bg-red-100 dark:bg-red-900' : 'bg-gray-100 dark:bg-gray-700'}`}>
            <p className={`font-mono text-lg font-bold ${skuExists ? 'text-red-700 dark:text-red-300' : 'text-primary-600 dark:text-primary-300'}`}>
                {generatedSku}
            </p>
            {skuExists && <p className="text-sm text-red-600 dark:text-red-400 mt-1">Warning: This SKU already exists.</p>}
        </div>
      </div>
      <form onSubmit={handleSubmit} className="bg-white dark:bg-gray-800 shadow-lg rounded-xl p-8 space-y-6">
        <div>
            <label htmlFor="name" className={formLabelClass}>Product Name</label>
            <input type="text" id="name" value={name} onChange={e => setName(e.target.value)} className={formInputClass} placeholder="e.g., Classic Crew Neck T-Shirt" required />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <FormSelect label="Product Type" value={productType} onChange={e => setProductType(e.target.value)} options={productTypes} />
            <FormSelect label="Category" value={category} onChange={e => setCategory(e.target.value)} options={categories} />
            <FormSelect label="Subcategory" value={subcategory} onChange={e => setSubcategory(e.target.value)} options={subcategories} />
            <FormSelect label="Fit Type" value={fitType} onChange={e => setFitType(e.target.value)} options={fitTypes} />
            <FormSelect label="Other Specification" value={otherSpec} onChange={e => setOtherSpec(e.target.value)} options={otherSpecs} />
            <FormSelect label="Color" value={color} onChange={e => setColor(e.target.value)} options={colors} />
        </div>
         <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label htmlFor="designNumber" className={formLabelClass}>Design Number</label>
              <input type="text" id="designNumber" placeholder="e.g., 123 (alphanumeric)" value={designNumber} onChange={e => setDesignNumber(e.target.value)} className={formInputClass} required />
            </div>
            <FormSelect label="Size" value={size} onChange={e => setSize(e.target.value)} options={sizes} />
        </div>
         <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
           <div>
            <label htmlFor="price" className={formLabelClass}>Price (₹)</label>
            <input type="number" id="price" value={price} onChange={e => setPrice(parseFloat(e.target.value))} className={formInputClass} step="0.01" required />
          </div>
           <div>
            <label htmlFor="vendor" className={formLabelClass}>Vendor</label>
            <input type="text" id="vendor" value={vendor} onChange={e => setVendor(e.target.value)} className={formInputClass} />
          </div>
        </div>

        <hr className="dark:border-gray-600"/>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
                <label htmlFor="initialStock" className={formLabelClass}>Initial Stock Quantity</label>
                <input type="number" id="initialStock" value={initialStock} onChange={e => setInitialStock(parseInt(e.target.value))} className={formInputClass} min="0" />
            </div>
            <div>
                <label htmlFor="lowStockThreshold" className={formLabelClass}>Low Stock Threshold</label>
                <input type="number" id="lowStockThreshold" value={lowStockThreshold} onChange={e => setLowStockThreshold(parseInt(e.target.value))} className={formInputClass} min="0" />
            </div>
        </div>
        
        <div>
            <label htmlFor="notes" className={formLabelClass}>Notes</label>
            <textarea id="notes" value={notes} onChange={e => setNotes(e.target.value)} rows={3} className={formInputClass}></textarea>
        </div>

        <div>
            <label htmlFor="description" className={formLabelClass}>Product Description</label>
            <textarea id="description" value={description} onChange={e => setDescription(e.target.value)} rows={5} className={formInputClass} placeholder="Add a rich text description for the product..."></textarea>
        </div>

        <div className="flex justify-end">
            <button type="submit" disabled={skuExists} className="bg-primary-600 text-white px-6 py-2 rounded-lg hover:bg-primary-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors font-semibold">
                Add Product
            </button>
        </div>
      </form>
    </div>
  );
};

export default AddProduct;
