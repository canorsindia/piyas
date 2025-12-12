import React, { useState, useEffect, useMemo } from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import Header from './components/Header';
import Dashboard from './components/Dashboard';
import ProductList from './components/ProductList';
import AddProduct from './components/AddProduct';
import EditProduct from './components/EditProduct';
import PrintLayout from './components/PrintLayout';
import SearchPage from './components/SearchPage';
import ManageAttributes from './components/ManageAttributes';
import { InventoryProvider } from './hooks/useInventory';

const App: React.FC = () => {
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'light');

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prevTheme => (prevTheme === 'light' ? 'dark' : 'light'));
  };

  const header = useMemo(() => <Header theme={theme} toggleTheme={toggleTheme} />, [theme]);

  return (
    <InventoryProvider>
      <HashRouter>
        <div className="min-h-screen font-sans text-gray-800 dark:text-gray-200 bg-gray-50 dark:bg-gray-900 transition-colors duration-300">
          {header}
          <main className="p-4 md:p-8">
            <Routes>
              <Route path="/" element={<Navigate to="/dashboard" />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/products" element={<ProductList />} />
              <Route path="/add-product" element={<AddProduct />} />
              <Route path="/edit-product/:productId" element={<EditProduct />} />
              <Route path="/print" element={<PrintLayout />} />
              <Route path="/search" element={<SearchPage />} />
              <Route path="/manage-attributes" element={<ManageAttributes />} />
            </Routes>
          </main>
        </div>
      </HashRouter>
    </InventoryProvider>
  );
};

export default App;
