import React, { useEffect, useState } from 'react';
import Barcode from 'react-barcode';
import { Product } from '../types';

const PrintLayout: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const productsToPrintJSON = sessionStorage.getItem('print_products');
    if (productsToPrintJSON) {
      try {
        const parsedProducts = JSON.parse(productsToPrintJSON);
        setProducts(parsedProducts);
      } catch (error) {
        console.error("Failed to parse products from session storage:", error);
      }
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    if (!loading && products.length > 0) {
      // Timeout to ensure barcodes are rendered before printing
      const timer = setTimeout(() => {
        window.print();
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [loading, products]);

  const pageStyle = `
    @import url('https://fonts.googleapis.com/css2?family=Source+Code+Pro:wght@400&family=Source+Sans+3:wght@400;700&display=swap');
    
    body {
        margin: 0;
        background-color: #f0f0f0;
        font-family: 'Source Sans 3', sans-serif;
    }
    .page {
      width: 210mm;
      min-height: 297mm;
      padding: 10mm;
      margin: 10mm auto;
      border: 1px #D3D3D3 solid;
      border-radius: 5px;
      background: white;
      box-shadow: 0 0 5px rgba(0, 0, 0, 0.1);
      box-sizing: border-box;
    }
    .barcode-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      grid-auto-rows: min-content;
      gap: 10mm 5mm;
    }
    .barcode-item {
      text-align: center;
      overflow: hidden;
      page-break-inside: avoid;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
    }
    .barcode-svg {
        max-width: 100%;
        height: auto;
    }
    .product-name {
      font-size: 8pt;
      font-weight: bold;
      margin: 4px 0 2px 0;
      word-break: break-word;
      line-height: 1.2;
    }
    .product-sku {
      font-size: 7pt;
      font-family: 'Source Code Pro', monospace;
      word-break: break-all;
    }
    .no-print {
        position: fixed;
        top: 20px;
        left: 50%;
        transform: translateX(-50%);
        background: #fff;
        padding: 10px 20px;
        border-radius: 8px;
        box-shadow: 0 2px 10px rgba(0,0,0,0.2);
        z-index: 1000;
    }
    @media print {
      body, html {
          margin: 0;
          padding: 0;
          background-color: #fff;
      }
      .page {
        margin: 0;
        border: initial;
        border-radius: initial;
        width: initial;
        min-height: initial;
        box-shadow: initial;
        background: initial;
        page-break-after: always;
      }
      .no-print {
        display: none;
      }
    }
  `;

  if (loading) {
    return <div>Loading print preview...</div>;
  }

  if (products.length === 0) {
    return (
        <div className="no-print">
            <p>No products selected for printing. Please go back to the product list and select items.</p>
        </div>
    );
  }

  return (
    <div>
        <style>{pageStyle}</style>
        <div className="no-print">
            <p>Preparing your document for printing...</p>
        </div>
        <div className="page">
            <div className="barcode-grid">
            {products.map((product) => (
                <div key={product.id} className="barcode-item">
                    <Barcode
                        value={product.sku}
                        height={40}
                        width={1}
                        fontSize={0} // Hide default text
                        margin={2}
                        renderer="svg"
                        className="barcode-svg"
                    />
                    <div className="product-name">{product.name}</div>
                    <div className="product-sku">{product.sku}</div>
                </div>
            ))}
            </div>
        </div>
    </div>
  );
};

export default PrintLayout;
