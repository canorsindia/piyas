import React, { useMemo } from 'react';
import { useInventory } from '../hooks/useInventory';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const Dashboard: React.FC = () => {
  const { products } = useInventory();

  const totalItems = useMemo(() => products.reduce((sum, p) => sum + p.stock.current, 0), [products]);
  const totalValue = useMemo(() => products.reduce((sum, p) => sum + p.stock.current * p.price, 0), [products]);
  const lowStockItems = useMemo(() => products.filter(p => p.stock.current <= p.stock.lowStockThreshold).length, [products]);
  const outOfStockItems = useMemo(() => products.filter(p => p.stock.current === 0).length, [products]);

  const chartData = useMemo(() => {
    const categoryData: { [key: string]: number } = {};
    products.forEach(p => {
      if (!categoryData[p.category]) {
        categoryData[p.category] = 0;
      }
      categoryData[p.category] += p.stock.current;
    });
    return Object.keys(categoryData).map(name => ({ name, quantity: categoryData[name] }));
  }, [products]);

  const StatCard: React.FC<{ icon: string; title: string; value: string | number; color: string }> = ({ icon, title, value, color }) => (
    <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg flex items-center space-x-4">
      <div className={`text-3xl p-3 rounded-full ${color}`}>
        <i className={icon}></i>
      </div>
      <div>
        <p className="text-sm text-gray-500 dark:text-gray-400">{title}</p>
        <p className="text-2xl font-bold text-gray-900 dark:text-white">{value}</p>
      </div>
    </div>
  );

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Dashboard</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard icon="fa-solid fa-boxes-stacked" title="Total Items" value={totalItems} color="bg-blue-100 text-blue-600" />
        <StatCard icon="fa-solid fa-indian-rupee-sign" title="Total Stock Value" value={`₹${totalValue.toFixed(2)}`} color="bg-green-100 text-green-600" />
        <StatCard icon="fa-solid fa-triangle-exclamation" title="Low Stock Items" value={lowStockItems} color="bg-yellow-100 text-yellow-600" />
        <StatCard icon="fa-solid fa-box-open" title="Out of Stock" value={outOfStockItems} color="bg-red-100 text-red-600" />
      </div>

      <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg">
        <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">Stock by Category</h2>
        <div style={{ width: '100%', height: 400 }}>
          <ResponsiveContainer>
            <BarChart data={chartData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-gray-200 dark:stroke-gray-700" />
              <XAxis dataKey="name" className="fill-gray-600 dark:fill-gray-400" />
              <YAxis className="fill-gray-600 dark:fill-gray-400" />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'rgba(255, 255, 255, 0.8)',
                  backdropFilter: 'blur(5px)',
                  border: '1px solid #ccc',
                  color: '#333'
                }}
                cursor={{ fill: 'rgba(96, 165, 250, 0.2)' }}
              />
              <Legend />
              <Bar dataKey="quantity" fill="#3b82f6" name="Stock Quantity" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;