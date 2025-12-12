import React, { useState } from 'react';
import { useInventory, AttributeType } from '../hooks/useInventory';

const AttributeCard: React.FC<{
  title: string;
  attributeType: AttributeType;
}> = ({ title, attributeType }) => {
  const { 
    addAttribute, 
    updateAttribute, 
    deleteAttribute, 
    ...inventory 
  } = useInventory();

  const attributes = inventory[attributeType] as string[];
  const [newItem, setNewItem] = useState('');
  const [editingItem, setEditingItem] = useState<string | null>(null);
  const [editText, setEditText] = useState('');

  const handleAdd = () => {
    if (newItem.trim()) {
      if (addAttribute(attributeType, newItem.trim())) {
        setNewItem('');
      }
    }
  };

  const handleEditStart = (item: string) => {
    setEditingItem(item);
    setEditText(item);
  };

  const handleEditCancel = () => {
    setEditingItem(null);
    setEditText('');
  };

  const handleEditSave = () => {
    if (editingItem && editText.trim() && updateAttribute(attributeType, editingItem, editText.trim())) {
      setEditingItem(null);
      setEditText('');
    }
  };
  
  const handleDelete = (item: string) => {
      if (window.confirm(`Are you sure you want to delete "${item}"? This cannot be undone.`)) {
          deleteAttribute(attributeType, item);
      }
  };

  return (
    <div className="bg-white dark:bg-gray-800 shadow-lg rounded-xl flex flex-col">
      <div className="p-6 border-b dark:border-gray-700">
        <h3 className="text-xl font-bold text-gray-900 dark:text-white">{title}</h3>
      </div>
      <div className="p-6 flex-grow overflow-y-auto space-y-3 max-h-96">
        {attributes.map((item) => (
          <div key={item} className="flex items-center justify-between gap-2 p-2 rounded-md bg-gray-50 dark:bg-gray-700/50">
            {editingItem === item ? (
              <input
                type="text"
                value={editText}
                onChange={(e) => setEditText(e.target.value)}
                className="flex-grow px-2 py-1 border rounded-md dark:bg-gray-900 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-primary-500"
                autoFocus
                onKeyDown={(e) => e.key === 'Enter' && handleEditSave()}
              />
            ) : (
              <span className="flex-grow text-sm font-medium text-gray-800 dark:text-gray-200">{item}</span>
            )}
            <div className="flex-shrink-0 flex items-center gap-2">
              {editingItem === item ? (
                <>
                  <button onClick={handleEditSave} className="text-green-500 hover:text-green-700" aria-label="Save"><i className="fas fa-check"></i></button>
                  <button onClick={handleEditCancel} className="text-red-500 hover:text-red-700" aria-label="Cancel"><i className="fas fa-times"></i></button>
                </>
              ) : (
                <>
                  <button onClick={() => handleEditStart(item)} className="text-blue-500 hover:text-blue-700" aria-label="Edit"><i className="fas fa-pencil-alt"></i></button>
                  <button onClick={() => handleDelete(item)} className="text-gray-400 hover:text-red-500" aria-label="Delete"><i className="fas fa-trash-alt"></i></button>
                </>
              )}
            </div>
          </div>
        ))}
         {attributes.length === 0 && <p className="text-sm text-center text-gray-500 dark:text-gray-400">No items yet.</p>}
      </div>
      <div className="p-6 border-t dark:border-gray-700 mt-auto">
        <div className="flex gap-2">
          <input
            type="text"
            value={newItem}
            onChange={(e) => setNewItem(e.target.value)}
            className="w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-primary-500"
            placeholder={`Add new ${title.slice(0, -1)}`}
            onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
          />
          <button
            onClick={handleAdd}
            className="bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 transition-colors font-semibold flex-shrink-0"
          >
            Add
          </button>
        </div>
      </div>
    </div>
  );
};


const ManageAttributes: React.FC = () => {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Manage Attributes</h1>
      <p className="text-gray-600 dark:text-gray-400 max-w-3xl">
        Here you can add, edit, or delete the options available in the product creation forms. 
        Note: You cannot delete an attribute that is currently being used by a product.
      </p>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        <AttributeCard title="Product Types" attributeType="productTypes" />
        <AttributeCard title="Categories" attributeType="categories" />
        <AttributeCard title="Subcategories" attributeType="subcategories" />
        <AttributeCard title="Fit Types" attributeType="fitTypes" />
        <AttributeCard title="Other Specifications" attributeType="otherSpecs" />
        <AttributeCard title="Colors" attributeType="colors" />
        <AttributeCard title="Sizes" attributeType="sizes" />
      </div>
    </div>
  );
};

export default ManageAttributes;
