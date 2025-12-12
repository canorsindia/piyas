import React from 'react';
import { NavLink } from 'react-router-dom';

interface HeaderProps {
  theme: string;
  toggleTheme: () => void;
}

const Header: React.FC<HeaderProps> = ({ theme, toggleTheme }) => {
  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `px-3 py-2 rounded-md text-sm font-medium transition-colors ${
      isActive
        ? 'bg-primary-500 text-white'
        : 'text-gray-700 dark:text-gray-300 hover:bg-primary-100 dark:hover:bg-gray-700'
    }`;

  return (
    <header className="bg-white dark:bg-gray-800 shadow-md sticky top-0 z-50">
      <nav className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <span className="text-xl font-bold text-primary-600 dark:text-primary-400">
                <i className="fa-solid fa-boxes-stacked mr-2"></i>
                Excello Stock Manager
              </span>
            </div>
            <div className="hidden md:block">
              <div className="ml-10 flex items-baseline space-x-4">
                <NavLink to="/dashboard" className={navLinkClass}>
                  <i className="fa-solid fa-chart-pie mr-2"></i>Dashboard
                </NavLink>
                <NavLink to="/products" className={navLinkClass}>
                  <i className="fa-solid fa-box mr-2"></i>Products
                </NavLink>
                <NavLink to="/add-product" className={navLinkClass}>
                  <i className="fa-solid fa-plus-circle mr-2"></i>Add Product
                </NavLink>
                <NavLink to="/search" className={navLinkClass}>
                  <i className="fa-solid fa-search mr-2"></i>Search
                </NavLink>
                 <NavLink to="/manage-attributes" className={navLinkClass}>
                  <i className="fa-solid fa-gear mr-2"></i>Manage
                </NavLink>
              </div>
            </div>
          </div>
          <div className="flex items-center">
            <button
              onClick={toggleTheme}
              className="p-2 rounded-full text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-800 focus:ring-white"
              aria-label="Toggle dark mode"
            >
              {theme === 'light' ? (
                <i className="fas fa-moon h-6 w-6"></i>
              ) : (
                <i className="fas fa-sun h-6 w-6"></i>
              )}
            </button>
          </div>
        </div>
      </nav>
    </header>
  );
};

export default Header;
