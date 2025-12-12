import React, { useState, useMemo, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useInventory } from '../hooks/useInventory';
import { Product } from '../types';
import Barcode from 'react-barcode';

// Using a placeholder for html5-qrcode as it's a large library not available in this context.
// In a real app, you would import and use it.
const Html5QrcodeScanner = ({ onScanSuccess }: { onScanSuccess: (decodedText: string) => void }) => {
    return (
        <div className="border-2 border-dashed p-4 text-center">
            <p className="text-sm text-gray-500">Barcode Scanner Placeholder</p>
            <p className="text-xs mt-2">In a real app, this would be a live camera feed for scanning.</p>
            <button 
              onClick={() => onScanSuccess('TS101MRRHBKL')} 
              className="mt-2 text-xs bg-gray-200 dark:bg-gray-600 p-1 rounded">
                Simulate Scan
            </button>
        </div>
    );
};


const ProductList: React.FC = () => {
  const { products, updateStock, bulkUpdateStock } = useInventory();
  const [searchTerm, setSearchTerm] = useState('');
  const [showScanner, setShowScanner] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [showBulkAdjustModal, setShowBulkAdjustModal] = useState(false);
  const [showPrintQueueModal, setShowPrintQueueModal] = useState(false);

  useEffect(() => {
    // This effect ensures that the data in the modal is always fresh.
    if (selectedProduct) {
      const latestProductData = products.find(p => p.id === selectedProduct.id);
      if (latestProductData) {
        if (JSON.stringify(latestProductData) !== JSON.stringify(selectedProduct)) {
             setSelectedProduct(latestProductData);
        }
      } else {
        setSelectedProduct(null);
      }
    }
  }, [products, selectedProduct]);

  const filteredProducts = useMemo(() => {
    return products.filter(p =>
      p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.sku.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.productType.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.color.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.fitType.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [products, searchTerm]);

  const handleScanSuccess = (decodedText: string) => {
    setSearchTerm(decodedText);
    setShowScanner(false);
  };
  
  const handleSelect = (productId: string) => {
    setSelectedIds(prev => {
        const newSet = new Set(prev);
        if (newSet.has(productId)) {
            newSet.delete(productId);
        } else {
            newSet.add(productId);
        }
        return newSet;
    });
  };

  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
        const allIds = new Set(filteredProducts.map(p => p.id));
        setSelectedIds(allIds);
    } else {
        setSelectedIds(new Set());
    }
  };

  const handleExport = () => {
      const XLSX = (window as any).XLSX;
      if (!XLSX) {
        alert("Excel export library is not available. Please check your connection.");
        return;
      }
  
      const dataToExport = filteredProducts.map(p => {
        let status = 'In Stock';
        if (p.stock.current === 0) {
          status = 'Out of Stock';
        } else if (p.stock.current <= p.stock.lowStockThreshold) {
          status = 'Low Stock';
        }
        return {
          'SKU': p.sku,
          'Product Name': p.name,
          'Product Type': p.productType,
          'Category': p.category,
          'Subcategory': p.subcategory,
          'Fit Type': p.fitType,
          'Other Specification': p.otherSpec,
          'Color': p.color,
          'Design Number': p.designNumber,
          'Size': p.size,
          'Price (₹)': p.price,
          'Vendor': p.vendor,
          'Notes': p.notes,
          'Description': p.description,
          'Current Stock': p.stock.current,
          'Low Stock Threshold': p.stock.lowStockThreshold,
          'Stock Status': status,
        };
      });
  
      const ws = XLSX.utils.json_to_sheet(dataToExport);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'Products');
  
      const today = new Date().toISOString().slice(0, 10);
      XLSX.writeFile(wb, `Excello_Stock_Report_${today}.xlsx`);
  };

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
  
  const BulkAdjustModal: React.FC<{ selectedIds: Set<string>; onClose: () => void; }> = ({ selectedIds, onClose }) => {
      const [adjQty, setAdjQty] = useState('');
      const [adjNotes, setAdjNotes] = useState('');

      const handleAdjustment = (type: 'IN' | 'OUT') => {
          const quantity = parseInt(adjQty, 10);
          if (isNaN(quantity) || quantity <= 0) {
              alert('Please enter a valid, positive quantity.');
              return;
          }

          if (type === 'OUT') {
              const selectedProducts = products.filter(p => selectedIds.has(p.id));
              const understockedItem = selectedProducts.find(p => p.stock.current < quantity);
              if (understockedItem) {
                  alert(`Cannot remove stock. Product "${understockedItem.name}" only has ${understockedItem.stock.current} items available.`);
                  return;
              }
          }

          bulkUpdateStock([...selectedIds], {
              type,
              quantity,
              notes: adjNotes || `Bulk Adjustment (${type})`,
          });

          alert(`${selectedIds.size} products have been updated successfully.`);
          onClose();
      };

      return (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
              <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-md w-full">
                  <div className="p-6">
                      <div className="flex justify-between items-start">
                          <h3 className="text-xl font-bold text-gray-900 dark:text-white">Bulk Stock Adjustment ({selectedIds.size} items)</h3>
                          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200">
                              <i className="fas fa-times text-2xl"></i>
                          </button>
                      </div>
                      <div className="mt-6 space-y-4">
                          <div>
                              <label htmlFor="bulkAdjQty" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Quantity</label>
                              <input
                                  id="bulkAdjQty"
                                  type="number"
                                  value={adjQty}
                                  onChange={(e) => setAdjQty(e.target.value)}
                                  className="w-full px-3 py-2 border rounded-md dark:bg-gray-700 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-primary-500"
                                  placeholder="e.g., 50"
                                  min="1"
                              />
                          </div>
                          <div>
                              <label htmlFor="bulkAdjNotes" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Notes (Optional)</label>
                              <input
                                  id="bulkAdjNotes"
                                  type="text"
                                  value={adjNotes}
                                  onChange={(e) => setAdjNotes(e.target.value)}
                                  className="w-full px-3 py-2 border rounded-md dark:bg-gray-700 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-primary-500"
                                  placeholder="e.g., New shipment received"
                              />
                          </div>
                      </div>
                      <div className="mt-8 flex justify-end gap-4">
                          <button
                              onClick={() => handleAdjustment('IN')}
                              className="px-4 py-2 text-sm font-medium text-white bg-green-600 rounded-lg hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 transition-colors flex items-center"
                          >
                              <i className="fas fa-plus mr-2"></i> Add to Stock
                          </button>
                          <button
                              onClick={() => handleAdjustment('OUT')}
                              className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 transition-colors flex items-center"
                          >
                              <i className="fas fa-minus mr-2"></i> Remove from Stock
                          </button>
                      </div>
                  </div>
              </div>
          </div>
      );
  };
  
    const PrintQueueModal: React.FC<{ selectedIds: Set<string>; onClose: () => void; }> = ({ selectedIds, onClose }) => {
      const { products } = useInventory();
      const [quantities, setQuantities] = useState<{ [key: string]: number }>({});
      const selectedProducts = useMemo(() => products.filter(p => selectedIds.has(p.id)), [products, selectedIds]);

      useEffect(() => {
          const initialQuantities: { [key: string]: number } = {};
          selectedProducts.forEach(p => {
              initialQuantities[p.id] = 1;
          });
          setQuantities(initialQuantities);
      }, [selectedProducts]);

      const handleQuantityChange = (productId: string, value: string) => {
          const num = parseInt(value, 10);
          setQuantities(prev => ({
              ...prev,
              [productId]: isNaN(num) || num < 1 ? 1 : num,
          }));
      };

      const handleConfirm = () => {
          const productsToPrint: Product[] = [];
          selectedProducts.forEach(product => {
              const quantity = quantities[product.id] || 1;
              for (let i = 0; i < quantity; i++) {
                  productsToPrint.push(product);
              }
          });

          if (productsToPrint.length === 0) {
              alert("No items to print.");
              return;
          }

          sessionStorage.setItem('print_products', JSON.stringify(productsToPrint));
          window.open('/#/print', '_blank');
          onClose();
      };

      return (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[60] p-4">
              <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-2xl w-full flex flex-col max-h-[90vh]">
                  <div className="p-6 border-b dark:border-gray-700">
                      <div className="flex justify-between items-start">
                          <h3 className="text-xl font-bold text-gray-900 dark:text-white">Print Barcode Labels ({selectedIds.size} items)</h3>
                          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200">
                              <i className="fas fa-times text-2xl"></i>
                          </button>
                      </div>
                      <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Specify the number of labels to print for each item.</p>
                  </div>
                  <div className="p-6 flex-grow overflow-y-auto">
                      <div className="space-y-4">
                          {selectedProducts.map(product => (
                              <div key={product.id} className="flex items-center justify-between gap-4 p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                                  <div className="flex-grow">
                                      <p className="font-semibold text-gray-900 dark:text-white">{product.name}</p>
                                      <p className="text-xs font-mono text-gray-500 dark:text-gray-400">{product.sku}</p>
                                  </div>
                                  <div className="flex items-center gap-2">
                                      <label htmlFor={`qty-${product.id}`} className="text-sm font-medium text-gray-700 dark:text-gray-300">Labels:</label>
                                      <input
                                          id={`qty-${product.id}`}
                                          type="number"
                                          min="1"
                                          value={quantities[product.id] || 1}
                                          onChange={(e) => handleQuantityChange(product.id, e.target.value)}
                                          className="w-20 text-center px-2 py-1 border rounded-md dark:bg-gray-900 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-primary-500"
                                      />
                                  </div>
                              </div>
                          ))}
                      </div>
                  </div>
                  <div className="p-6 border-t dark:border-gray-700 flex justify-end gap-4">
                       <button
                          onClick={onClose}
                          className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-200 rounded-lg hover:bg-gray-300 dark:bg-gray-600 dark:text-gray-200 dark:hover:bg-gray-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500 transition-colors"
                      >
                          Cancel
                      </button>
                      <button
                          onClick={handleConfirm}
                          className="px-4 py-2 text-sm font-medium text-white bg-primary-600 rounded-lg hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 transition-colors flex items-center"
                      >
                          <i className="fas fa-print mr-2"></i> Generate & Print
                      </button>
                  </div>
              </div>
          </div>
      );
  };

  const ProductModal: React.FC<{ product: Product, onClose: () => void }> = ({ product, onClose }) => {
    const barcodeRef = useRef<HTMLDivElement>(null);
    const [adjQty, setAdjQty] = useState<string>('');
    const [adjNotes, setAdjNotes] = useState('');

    const handleDownload = () => {
        const svgNode = barcodeRef.current?.querySelector('svg');
        if (!svgNode) return;

        const svgData = new XMLSerializer().serializeToString(svgNode);
        const canvas = document.createElement('canvas');
        
        const svgSize = svgNode.getBoundingClientRect();
        canvas.width = svgSize.width;
        canvas.height = svgSize.height;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const img = new Image();
        img.onload = () => {
            ctx.fillStyle = 'white';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            ctx.drawImage(img, 0, 0);
            const pngFile = canvas.toDataURL('image/png');
            
            const downloadLink = document.createElement('a');
            downloadLink.download = `${product.sku}-barcode.png`;
            downloadLink.href = pngFile;
            downloadLink.click();
        };
        img.src = `data:image/svg+xml;base64,${btoa(svgData)}`;
    };

    const handlePrint = () => {
        const svgNode = barcodeRef.current?.querySelector('svg');
        if (!svgNode) return;

        const svgData = new XMLSerializer().serializeToString(svgNode);
        
        const printWindow = window.open('', '_blank', 'height=400,width=800');
        if (!printWindow) {
            alert("Please allow popups to print the barcode.");
            return;
        };

        printWindow.document.write(`
            <html>
                <head>
                    <title>Print Barcode - ${product.sku}</title>
                    <style>
                        body { 
                            margin: 0; 
                            padding: 20px; 
                            display: flex; 
                            flex-direction: column;
                            justify-content: center; 
                            align-items: center; 
                            text-align: center;
                            font-family: sans-serif;
                        }
                        h1 { font-size: 16px; margin-bottom: 10px; }
                        @media print {
                            body { padding: 0; }
                            @page { margin: 0.5cm; }
                        }
                    </style>
                </head>
                <body>
                    <h1>${product.name}</h1>
                    <div>${svgData}</div>
                </body>
            </html>
        `);
        
        printWindow.document.close();
        printWindow.focus();
        setTimeout(() => {
            printWindow.print();
            printWindow.close();
        }, 250);
    };
    
    const handleStockAdjustment = (type: 'IN' | 'OUT') => {
        const quantity = parseInt(adjQty, 10);
        if (isNaN(quantity) || quantity <= 0) {
            alert('Please enter a valid, positive quantity.');
            return;
        }
        if (type === 'OUT' && quantity > product.stock.current) {
            alert('Cannot remove more stock than is currently available.');
            return;
        }

        updateStock(product.id, {
            type,
            quantity,
            notes: adjNotes || `Manual Adjustment (${type})`
        });

        // Clear form fields after submission
        setAdjQty('');
        setAdjNotes('');
    };


    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
                <div className="flex justify-between items-start">
                    <div>
                        <h3 className="text-2xl font-bold text-gray-900 dark:text-white">{product.name}</h3>
                        <p className="text-sm text-gray-500 dark:text-gray-400">{product.sku}</p>
                    </div>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200">
                        <i className="fas fa-times text-2xl"></i>
                    </button>
                </div>
            
                <div className="mt-6 flex flex-col md:flex-row items-center md:items-start gap-6">
                    <div className="flex-shrink-0 flex flex-col items-center">
                        <div ref={barcodeRef} className="p-4 bg-white rounded-lg inline-block shadow-inner">
                            <Barcode value={product.sku} height={60} width={1.5} />
                        </div>
                        <div className="flex gap-4 mt-4">
                            <button
                                onClick={handleDownload}
                                className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-primary-600 rounded-lg hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 transition-colors"
                            >
                                <i className="fas fa-download"></i>
                                Download
                            </button>
                            <button
                                onClick={handlePrint}
                                className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 bg-gray-200 rounded-lg hover:bg-gray-300 dark:bg-gray-600 dark:text-gray-200 dark:hover:bg-gray-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500 transition-colors"
                            >
                                <i className="fas fa-print"></i>
                                Print
                            </button>
                        </div>
                    </div>
                    <div className="grid grid-cols-2 gap-x-6 gap-y-3 text-sm flex-grow">
                        <div><strong>Product Type:</strong> {product.productType}</div>
                        <div><strong>Category:</strong> {product.category}</div>
                        <div><strong>Subcategory:</strong> {product.subcategory}</div>
                        <div><strong>Fit Type:</strong> {product.fitType}</div>
                        <div><strong>Specification:</strong> {product.otherSpec}</div>
                        <div><strong>Color:</strong> {product.color}</div>
                        <div><strong>Size:</strong> {product.size}</div>
                        <div><strong>Design No:</strong> {product.designNumber}</div>
                        <div><strong>Price:</strong> ₹{product.price.toFixed(2)}</div>
                        <div><strong>Vendor:</strong> {product.vendor}</div>
                        <div><strong>Current Stock:</strong> <span className="font-bold">{product.stock.current}</span></div>
                        <div className="col-span-2"><strong>Notes:</strong> {product.notes || 'N/A'}</div>
                    </div>
                </div>

                <div className="mt-6 pt-6 border-t dark:border-gray-700">
                    <h4 className="font-semibold mb-2 text-gray-900 dark:text-white">Description</h4>
                    <p className="text-sm text-gray-600 dark:text-gray-300 whitespace-pre-wrap">{product.description || 'No description available.'}</p>
                </div>

                <div className="mt-6 pt-4 border-t dark:border-gray-700">
                    <h4 className="font-semibold mb-3 text-gray-900 dark:text-white">Stock Management</h4>
                    <div className="flex flex-col md:flex-row gap-4 items-end bg-gray-50 dark:bg-gray-700/50 p-4 rounded-lg">
                        <div className="flex-grow w-full md:w-auto">
                            <label htmlFor="adjQty" className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Quantity</label>
                            <input
                                id="adjQty"
                                type="number"
                                value={adjQty}
                                onChange={(e) => setAdjQty(e.target.value)}
                                className="w-full px-3 py-2 border rounded-md dark:bg-gray-800 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-primary-500"
                                placeholder="e.g., 10"
                                min="1"
                            />
                        </div>
                        <div className="flex-grow-[2] w-full md:w-auto">
                            <label htmlFor="adjNotes" className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Notes (Optional)</label>
                            <input
                                id="adjNotes"
                                type="text"
                                value={adjNotes}
                                onChange={(e) => setAdjNotes(e.target.value)}
                                className="w-full px-3 py-2 border rounded-md dark:bg-gray-800 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-primary-500"
                                placeholder="e.g., Manual correction"
                            />
                        </div>
                        <div className="flex gap-2 w-full md:w-auto">
                            <button
                                onClick={() => handleStockAdjustment('IN')}
                                className="flex-1 px-4 py-2 text-sm font-medium text-white bg-green-600 rounded-lg hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 transition-colors flex items-center justify-center"
                            >
                                <i className="fas fa-plus mr-2"></i> Stock In
                            </button>
                             <button
                                onClick={() => handleStockAdjustment('OUT')}
                                className="flex-1 px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 transition-colors flex items-center justify-center"
                            >
                                <i className="fas fa-minus mr-2"></i> Stock Out
                            </button>
                        </div>
                    </div>
                </div>

                <div className="mt-6">
                    <h4 className="font-semibold mb-2 text-gray-900 dark:text-white">Stock History</h4>
                    <div className="max-h-48 overflow-y-auto border dark:border-gray-700 rounded-md">
                        <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                            <thead className="bg-gray-50 dark:bg-gray-700 sticky top-0">
                                <tr>
                                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Date</th>
                                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Type</th>
                                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Quantity</th>
                                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Notes</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                                {[...product.stockHistory].reverse().map(item => (
                                    <tr key={item.id}>
                                        <td className="px-4 py-2 whitespace-nowrap text-sm">{new Date(item.date).toLocaleString()}</td>
                                        <td className="px-4 py-2 whitespace-nowrap text-sm">{item.type}</td>
                                        <td className="px-4 py-2 whitespace-nowrap text-sm">{item.quantity}</td>
                                        <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">{item.notes}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
        </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Product Inventory</h1>
      <div className="flex flex-col md:flex-row gap-4 justify-between items-center">
        <div className="relative flex-grow w-full md:w-auto">
          <input
            type="text"
            placeholder="Search by SKU, name, type..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-primary-500"
          />
          <i className="fas fa-search absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"></i>
        </div>
        <div className="flex flex-wrap gap-4">
            {selectedIds.size > 0 && (
              <div className="flex gap-2">
                <button
                    onClick={() => setShowBulkAdjustModal(true)}
                    className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition-colors flex items-center justify-center"
                >
                    <i className="fas fa-layer-group mr-2"></i>
                    <span>Bulk Adjust ({selectedIds.size})</span>
                </button>
                <button
                    onClick={() => setShowPrintQueueModal(true)}
                    className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors flex items-center justify-center"
                >
                    <i className="fas fa-print mr-2"></i>
                    <span>Print ({selectedIds.size})</span>
                </button>
              </div>
            )}
            <button
              onClick={handleExport}
              className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors flex items-center justify-center"
            >
              <i className="fas fa-file-excel mr-2"></i>
              <span>Export Excel</span>
            </button>
            <button
            onClick={() => setShowScanner(!showScanner)}
            className="bg-primary-500 text-white px-4 py-2 rounded-lg hover:bg-primary-600 transition-colors flex items-center justify-center"
            >
            <i className="fas fa-barcode mr-2"></i>
            <span>{showScanner ? 'Close Scanner' : 'Scan Barcode'}</span>
            </button>
        </div>
      </div>

      {showScanner && (
        <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow-md">
            <Html5QrcodeScanner onScanSuccess={handleScanSuccess} />
        </div>
      )}

      <div className="bg-white dark:bg-gray-800 shadow-lg rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
            <thead className="bg-gray-50 dark:bg-gray-700">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    <input 
                        type="checkbox"
                        className="rounded"
                        onChange={handleSelectAll}
                        checked={filteredProducts.length > 0 && selectedIds.size === filteredProducts.length}
                    />
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Product</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">SKU</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Product Type</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Stock</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
              {filteredProducts.map(product => (
                <tr key={product.id} className={`hover:bg-gray-50 dark:hover:bg-gray-700 ${selectedIds.has(product.id) ? 'bg-primary-50 dark:bg-primary-900/50' : ''}`}>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <input 
                        type="checkbox"
                        className="rounded"
                        checked={selectedIds.has(product.id)}
                        onChange={() => handleSelect(product.id)}
                    />
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900 dark:text-white">{product.name}</div>
                    <div className="text-sm text-gray-500 dark:text-gray-400">{product.color}, {product.size}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">{product.sku}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">{product.productType}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-900 dark:text-white">{product.stock.current}</td>
                  <td className="px-6 py-4 whitespace-nowrap"><StockStatus product={product} /></td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <button onClick={() => setSelectedProduct(product)} className="text-primary-600 hover:text-primary-900 dark:text-primary-400 dark:hover:text-primary-200">View Details</button>
                     <Link to={`/edit-product/${product.id}`} className="ml-4 text-green-600 hover:text-green-900 dark:text-green-400 dark:hover:text-green-200">Edit</Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      {selectedProduct && <ProductModal product={selectedProduct} onClose={() => setSelectedProduct(null)} />}
      {showBulkAdjustModal && <BulkAdjustModal selectedIds={selectedIds} onClose={() => {
        setShowBulkAdjustModal(false);
        setSelectedIds(new Set());
      }} />}
       {showPrintQueueModal && <PrintQueueModal selectedIds={selectedIds} onClose={() => {
        setShowPrintQueueModal(false);
        setSelectedIds(new Set());
      }} />}
    </div>
  );
};

export default ProductList;