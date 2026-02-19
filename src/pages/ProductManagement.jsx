import React, { useState, useEffect } from 'react';
import { useApi } from '../context/ApiContext';
import { Link } from 'react-router-dom';
import { Package, Plus, Edit, Trash2, ArrowLeft, Save, X } from 'lucide-react';

const ProductManagement = () => {
  const [products, setProducts] = useState([]);
  const generateProductId = () => {
    return Math.floor(10000000 + Math.random() * 90000000).toString();
  };

  const [form, setForm] = useState({
    name: '',
    productId: '',
    category: '',
    supplier: '',
    stock: '',
    price: '',
    image: null,
  });
  const [editing, setEditing] = useState(false);
  const [editId, setEditId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const { getProducts, createProduct, updateProduct, deleteProduct } = useApi();

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const res = await getProducts();
      setProducts(res);
    } catch (error) {
      console.error(error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const formData = new FormData();

    // Generate new product ID for both create and update
    const newProductId = generateProductId();

    Object.keys(form).forEach(key => {
      if (key === 'productId') {
        formData.append(key, newProductId);
      } else if (key === 'image' && form[key]) {
        formData.append(key, form[key]);
      } else {
        formData.append(key, form[key]);
      }
    });

    try {
      if (editing) {
        await updateProduct(editId, formData);
      } else {
        await createProduct(formData);
      }
      fetchProducts();
      resetForm();
    } catch (error) {
      console.error(error);
    }
  };

  const handleEdit = (product) => {
    const newId = generateProductId();
    setForm({
      name: product.name,
      productId: newId, // Generate new ID for editing
      category: product.category,
      supplier: product.supplier,
      stock: product.stock,
      price: product.price,
      image: product.image, // Keep the existing image path
    });
    setEditing(true);
    setEditId(product._id);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    try {
      await deleteProduct(id);
      fetchProducts();
    } catch (error) {
      console.error(error);
    }
  };

  const resetForm = () => {
    setForm({
      name: '',
      productId: '',
      category: '',
      supplier: '',
      stock: '',
      price: '',
      image: null,
    });
    setEditing(false);
    setEditId(null);
  };

  return (
    <div className="min-h-screen bg-linear-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      {/* Animated Background Elements */}
      {/* <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-blue-400 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-pulse"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-purple-400 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-pulse animation-delay-2000"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-pink-400 rounded-full mix-blend-multiply filter blur-xl opacity-10 animate-pulse animation-delay-4000"></div>
      </div> */}

      <header className="relative bg-white/80 dark:bg-gray-800/80 backdrop-blur-lg shadow-lg border-b border-gray-200/50 dark:border-gray-700/50">
        <div className="container mx-auto px-4 py-6">
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
            <Link to="/" className="flex items-center space-x-3">
              <div className="p-2 bg-linear-to-r from-blue-500 to-indigo-600 rounded-lg">
                <Package className="h-8 w-8 text-white" />
              </div>
              <div>
                <h1 className="text-2xl sm:text-3xl font-bold bg-linear-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                  Product Management
                </h1>
                <p className="text-sm text-gray-600 dark:text-gray-400">Manage your product inventory and details</p>
              </div>
            </Link>
            <button
              onClick={() => {
                if (!showForm) {
                  const newId = generateProductId();
                  setForm({ ...form, productId: newId });
                  setShowForm(true);
                } else {
                  setShowForm(false);
                }
              }}
              className="group relative bg-linear-to-r from-green-500 to-emerald-600 text-white px-4 sm:px-6 py-3 rounded-xl font-medium hover:from-green-600 hover:to-emerald-700 focus:outline-none focus:ring-4 focus:ring-green-500/50 transition-all duration-300 transform hover:scale-105 hover:shadow-lg w-full sm:w-auto text-center"
            >
              <span className="flex items-center justify-center space-x-2">
                <Plus size={18} className="group-hover:rotate-90 transition-transform duration-300" />
                <span>{showForm ? 'Hide Form' : 'Create Product'}</span>
              </span>
            </button>
          </div>
        </div>
      </header>
      <div className="container mx-auto px-4 py-8">
        <div className="relative bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm rounded-2xl shadow-xl p-8 border border-gray-200/50 dark:border-gray-700/50">
          <div className="flex items-center space-x-3 mb-8">
            <div className="p-3 bg-linear-to-r from-blue-500 to-indigo-600 rounded-xl">
              <Package className="h-8 w-8 text-white" />
            </div>
            <div>
              <h2 className="text-xl sm:text-3xl font-bold text-gray-900 dark:text-white">Product Management</h2>
              <p className="text-gray-600 dark:text-gray-400">Manage your product inventory and details</p>
            </div>
          </div>

          {showForm && (
            <div className="relative bg-linear-to-br from-gray-50 to-white dark:from-gray-700 dark:to-gray-600 rounded-2xl p-8 mb-8 border border-gray-200/50 dark:border-gray-600/50 shadow-lg">
              <div className="flex items-center space-x-3 mb-6">
                <div className="p-2 bg-linear-to-r from-green-500 to-emerald-600 rounded-lg">
                  <Plus className="h-6 w-6 text-white" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900 dark:text-white">
                  {editing ? 'Edit Product' : 'Create New Product'}
                </h3>
              </div>
              <form onSubmit={handleSubmit}>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                  <div className="bg-white/50 dark:bg-gray-800/50 p-4 rounded-xl border border-gray-200/50 dark:border-gray-600/50">
                    <label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">Product Name</label>
                    <input
                      type="text"
                      placeholder="Enter product name"
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      required
                      className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white transition-all duration-300"
                    />
                  </div>
                  <div className="bg-white/50 dark:bg-gray-800/50 p-4 rounded-xl border border-gray-200/50 dark:border-gray-600/50">
                    <label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">Product ID</label>
                    <input
                      type="text"
                      placeholder="Auto-generated ID"
                      value={form.productId}
                      onChange={(e) => setForm({ ...form, productId: e.target.value })}
                      required
                      className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white transition-all duration-300"
                    />
                  </div>
                  <div className="bg-white/50 dark:bg-gray-800/50 p-4 rounded-xl border border-gray-200/50 dark:border-gray-600/50">
                    <label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">Category</label>
                    <input
                      type="text"
                      placeholder="Enter category"
                      value={form.category}
                      onChange={(e) => setForm({ ...form, category: e.target.value })}
                      required
                      className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white transition-all duration-300"
                    />
                  </div>
                  <div className="bg-white/50 dark:bg-gray-800/50 p-4 rounded-xl border border-gray-200/50 dark:border-gray-600/50">
                    <label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">Supplier</label>
                    <input
                      type="text"
                      placeholder="Enter supplier"
                      value={form.supplier}
                      onChange={(e) => setForm({ ...form, supplier: e.target.value })}
                      required
                      className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white transition-all duration-300"
                    />
                  </div>
                  <div className="bg-white/50 dark:bg-gray-800/50 p-4 rounded-xl border border-gray-200/50 dark:border-gray-600/50">
                    <label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">Stock Quantity</label>
                    <input
                      type="number"
                      placeholder="Enter stock quantity"
                      value={form.stock}
                      onChange={(e) => setForm({ ...form, stock: e.target.value })}
                      required
                      className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white transition-all duration-300"
                    />
                  </div>
                  <div className="bg-white/50 dark:bg-gray-800/50 p-4 rounded-xl border border-gray-200/50 dark:border-gray-600/50">
                    <label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">Price ($)</label>
                    <input
                      type="number"
                      step="0.01"
                      placeholder="Enter price"
                      value={form.price}
                      onChange={(e) => setForm({ ...form, price: e.target.value })}
                      required
                      className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white transition-all duration-300"
                    />
                  </div>
                </div>
                <div className="mb-8">
                  <label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-4">Product Image</label>
                  {editing && form.image && (
                    <div className="mb-4 bg-white/50 dark:bg-gray-800/50 p-4 rounded-xl border border-gray-200/50 dark:border-gray-600/50">
                      <p className="text-sm text-gray-600 dark:text-gray-300 mb-3">Current Image:</p>
                      <img
                        src={`http://localhost:5000/${form.image}`}
                        alt="Current product image"
                        className="w-32 h-32 object-cover rounded-xl border border-gray-300 dark:border-gray-600 shadow-lg"
                      />
                    </div>
                  )}
                  <div className="bg-white/50 dark:bg-gray-800/50 p-4 rounded-xl border border-gray-200/50 dark:border-gray-600/50">
                    <input
                      type="file"
                      onChange={(e) => setForm({ ...form, image: e.target.files[0] })}
                      className="block w-full text-sm text-gray-500 file:mr-4 file:py-3 file:px-6 file:rounded-xl file:border-0 file:text-sm file:font-semibold file:bg-linear-to-r file:from-blue-500 file:to-indigo-600 file:text-white hover:file:from-blue-600 hover:file:to-indigo-700 transition-all duration-300"
                    />
                  </div>
                </div>
                <div className="flex flex-col sm:flex-row gap-4">
                  <button
                    type="submit"
                    className="group relative bg-linear-to-r from-blue-500 to-indigo-600 text-white py-4 px-8 rounded-xl font-bold text-lg hover:from-blue-600 hover:to-indigo-700 focus:outline-none focus:ring-4 focus:ring-blue-500/50 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 transform hover:scale-105 hover:shadow-xl w-full sm:w-auto"
                  >
                    <span className="flex items-center justify-center space-x-3">
                      <Save size={20} className="group-hover:rotate-12 transition-transform duration-300" />
                      <span>{editing ? 'Update Product' : 'Create Product'}</span>
                    </span>
                  </button>
                  {editing && (
                    <button
                      type="button"
                      onClick={resetForm}
                      className="group relative bg-linear-to-r from-gray-500 to-gray-600 text-white py-4 px-8 rounded-xl font-bold text-lg hover:from-gray-600 hover:to-gray-700 focus:outline-none focus:ring-4 focus:ring-gray-500/50 transition-all duration-300 transform hover:scale-105 hover:shadow-xl w-full sm:w-auto"
                    >
                      <span className="flex items-center justify-center space-x-3">
                        <X size={20} className="group-hover:rotate-12 transition-transform duration-300" />
                        <span>Cancel</span>
                      </span>
                    </button>
                  )}
                </div>
              </form>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {products.map((product) => (
              <div key={product._id} className="group relative bg-linear-to-br from-white to-gray-50 dark:from-gray-800 dark:to-gray-700 rounded-2xl p-6 shadow-lg hover:shadow-2xl transition-all duration-500 transform hover:scale-105 hover:-translate-y-2 border border-gray-200/50 dark:border-gray-600/50 overflow-hidden">
                <div className="absolute inset-0 bg-linear-to-r from-blue-500/5 to-purple-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                <div className="relative z-10">
                  <div className="flex items-start gap-4 mb-6">
                    <div className="shrink-0">
                      {product.image ? (
                        <img
                          src={`http://localhost:5000/${product.image}`}
                          alt={product.name}
                          className="w-20 h-20 object-cover rounded-xl border border-gray-300 dark:border-gray-600 shadow-lg group-hover:shadow-xl transition-shadow duration-300"
                        />
                      ) : (
                        <div className="w-20 h-20 bg-linear-to-r from-gray-200 to-gray-300 dark:from-gray-600 dark:to-gray-500 rounded-xl flex items-center justify-center shadow-lg">
                          <Package className="h-8 w-8 text-gray-400 dark:text-gray-300" />
                        </div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2 truncate group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors duration-300">{product.name}</h3>
                      <p className="text-sm text-gray-600 dark:text-gray-400 font-medium">ID: {product.productId}</p>
                    </div>
                  </div>

                  <div className="space-y-3 mb-6">
                    <div className="flex justify-between items-center bg-white/50 dark:bg-gray-800/50 p-3 rounded-lg">
                      <span className="text-sm font-medium text-gray-600 dark:text-gray-400">Category:</span>
                      <span className="text-sm font-bold text-gray-900 dark:text-white bg-linear-to-r from-blue-500 to-indigo-600 bg-clip-text">{product.category}</span>
                    </div>
                    <div className="flex justify-between items-center bg-white/50 dark:bg-gray-800/50 p-3 rounded-lg">
                      <span className="text-sm font-medium text-gray-600 dark:text-gray-400">Supplier:</span>
                      <span className="text-sm font-bold text-gray-900 dark:text-white">{product.supplier}</span>
                    </div>
                    <div className="flex justify-between items-center bg-white/50 dark:bg-gray-800/50 p-3 rounded-lg">
                      <span className="text-sm font-medium text-gray-600 dark:text-gray-400">Stock:</span>
                      <span className={`text-sm font-bold ${product.stock > 10 ? 'text-green-600' : product.stock > 0 ? 'text-yellow-600' : 'text-red-600'} bg-linear-to-r ${product.stock > 10 ? 'from-green-500 to-emerald-600' : product.stock > 0 ? 'from-yellow-500 to-orange-600' : 'from-red-500 to-pink-600'} bg-clip-text text-transparent`}>
                        {product.stock}
                      </span>
                    </div>
                    <div className="flex justify-between items-center bg-white/50 dark:bg-gray-800/50 p-3 rounded-lg">
                      <span className="text-sm font-medium text-gray-600 dark:text-gray-400">Price:</span>
                      <span className="text-xl font-bold bg-linear-to-r from-green-500 to-emerald-600 bg-clip-text text-transparent">${product.price}</span>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-3">
                    <button
                      onClick={() => handleEdit(product)}
                      className="group/btn flex-1 flex items-center justify-center gap-2 bg-linear-to-r from-yellow-500 to-orange-600 text-white py-3 px-4 rounded-xl font-bold text-sm hover:from-yellow-600 hover:to-orange-700 focus:outline-none focus:ring-4 focus:ring-yellow-500/50 transition-all duration-300 transform hover:scale-105 hover:shadow-lg"
                    >
                      <Edit size={16} className="group-hover/btn:rotate-12 transition-transform duration-300" />
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(product._id)}
                      className="group/btn flex-1 flex items-center justify-center gap-2 bg-linear-to-r from-red-500 to-pink-600 text-white py-3 px-4 rounded-xl font-bold text-sm hover:from-red-600 hover:to-pink-700 focus:outline-none focus:ring-4 focus:ring-red-500/50 transition-all duration-300 transform hover:scale-105 hover:shadow-lg"
                    >
                      <Trash2 size={16} className="group-hover/btn:rotate-12 transition-transform duration-300" />
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductManagement;
