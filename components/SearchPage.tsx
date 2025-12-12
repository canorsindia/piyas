import React, { useState } from 'react';
import { useInventory } from '../hooks/useInventory';
import { Product } from '../types';
import { CATEGORIES, COLORS } from '../constants';
import { Link } from 'react-router-dom';

const StockStatus: React.FC<{ product: Product }> = ({ product }) => {
    const { current, lowStockThreshold } = product.stock;
    if (current === 0) {
      return <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-red-100 text-red-800">Out of Stock</span>;
    }
    if (current <= lowStockThreshold) {
      return <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-yellow-100 text-yellow-800">Low Stock</span>;
    }
    return <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">In Stock</span>;
};

const SearchPage: React.FC = () => {
  const { products } = useInventory();
  
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedColor, setSelectedColor] = useState('All');
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [searchResults, setSearchResults] = useState<Product[] | null>(null);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    let filtered = products;

    // Text search
    if (searchTerm.trim()) {
        const lowerCaseTerm = searchTerm.toLowerCase();
        filtered = filtered.filter(p => 
            p.name.toLowerCase().includes(lowerCaseTerm) ||
            p.sku.toLowerCase().includes(lowerCaseTerm) ||
            p.description.toLowerCase().includes(lowerCaseTerm)
        );
    }

    // Category filter
    if (selectedCategory !== 'All') {
        filtered = filtered.filter(p => p.category === selectedCategory);
    }

    // Color filter
    if (selectedColor !== 'All') {
        filtered = filtered.filter(p => p.color === selectedColor);
    }

    // Stock Status filter
    if (selectedStatus !== 'All') {
        filtered = filtered.filter(p => {
            const { current, lowStockThreshold } = p.stock;
            if (selectedStatus === 'In Stock') return current > lowStockThreshold;
            if (selectedStatus === 'Low Stock') return current > 0 && current <= lowStockThreshold;
            if (selectedStatus === 'Out of Stock') return current === 0;
            return true;
        });
    }
    
    setSearchResults(filtered);
  };

  const handleClear = () => {
    setSearchTerm('');
    setSelectedCategory('All');
    setSelectedColor('All');
    setSelectedStatus('All');
    setSearchResults(null);
  };

  const formInputClass = "w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-primary-500";
  const formLabelClass = "block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1";

  return (
    <div className="space-y-6">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Product Search</h1>

        <form onSubmit={handleSearch} className="bg-white dark:bg-gray-800 shadow-lg rounded-xl p-6 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div>
                    <label htmlFor="searchTerm" className={formLabelClass}>Keyword</label>
                    <input
                        id="searchTerm"
                        type="text"
                        value={searchTerm}
                        onChange={e => setSearchTerm(e.target.value)}
                        className={formInputClass}
                        placeholder="Search by name, SKU..."
                    />
                </div>
                <div>
                    <label htmlFor="category" className={formLabelClass}>Category</label>
                    <select id="category" value={selectedCategory} onChange={e => setSelectedCategory(e.target.value)} className={formInputClass}>
                        <option value="All">All Categories</option>
                        {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                </div>
                 <div>
                    <label htmlFor="color" className={formLabelClass}>Color</label>
                    <select id="color" value={selectedColor} onChange={e => setSelectedColor(e.target.value)} className={formInputClass}>
                        <option value="All">All Colors</option>
                        {COLORS.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                </div>
                <div>
                    <label htmlFor="status" className={formLabelClass}>Stock Status</label>
                    <select id="status" value={selectedStatus} onChange={e => setSelectedStatus(e.target.value)} className={formInputClass}>
                        <option value="All">All Statuses</option>
                        <option value="In Stock">In Stock</option>
                        <option value="Low Stock">Low Stock</option>
                        <option value="Out of Stock">Out of Stock</option>
                    </select>
                </div>
            </div>
            <div className="flex justify-end gap-4 pt-2">
                <button type="button" onClick={handleClear} className="bg-gray-200 text-gray-800 px-6 py-2 rounded-lg hover:bg-gray-300 dark:bg-gray-600 dark:text-gray-200 dark:hover:bg-gray-500 transition-colors font-semibold">
                    Clear
                </button>
                <button type="submit" className="bg-primary-600 text-white px-6 py-2 rounded-lg hover:bg-primary-700 transition-colors font-semibold flex items-center">
                    <i className="fas fa-search mr-2"></i>
                    Search
                </button>
            </div>
        </form>

        <div className="bg-white dark:bg-gray-800 shadow-lg rounded-xl overflow-hidden">
            {searchResults === null ? (
                <div className="p-12 text-center text-gray-500 dark:text-gray-400">
                    <i className="fas fa-search text-4xl mb-4"></i>
                    <p>Enter search criteria and press "Search" to find products.</p>
                </div>
            ) : searchResults.length === 0 ? (
                <div className="p-12 text-center text-gray-500 dark:text-gray-400">
                     <i className="fas fa-box-open text-4xl mb-4"></i>
                    <p>No products found matching your criteria.</p>
                </div>
            ) : (
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                        <thead className="bg-gray-50 dark:bg-gray-700">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Product</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">SKU</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Category</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Stock</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Status</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                            {searchResults.map(product => (
                                <tr key={product.id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="text-sm font-medium text-gray-900 dark:text-white">{product.name}</div>
                                        <div className="text-sm text-gray-500 dark:text-gray-400">{product.color}, {product.size}</div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">{product.sku}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">{product.category}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-900 dark:text-white">{product.stock.current}</td>
                                    <td className="px-6 py-4 whitespace-nowrap"><StockStatus product={product} /></td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                        <Link to={`/edit-product/${product.id}`} className="text-primary-600 hover:text-primary-900 dark:text-primary-400 dark:hover:text-primary-200">View/Edit</Link>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    </div>
  );
};

export default SearchPage;