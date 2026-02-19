import React, { useState, useEffect } from 'react';
import { useApi } from '../context/ApiContext';

const BarcodeGenerator = () => {
  const [products, setProducts] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState('');
  const [generatedBarcode, setGeneratedBarcode] = useState(null);
  const { getProducts, generateBarcode: apiGenerateBarcode } = useApi();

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

  const generateBarcode = async () => {
    try {
      const res = await apiGenerateBarcode(selectedProduct);
      setGeneratedBarcode(res.barcode);
      fetchProducts();
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900">
      <div className="container mx-auto px-4 py-8">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 max-w-md mx-auto">
          <h1 className="text-3xl font-bold text-center mb-8 text-gray-900 dark:text-white">Barcode Generator</h1>
          <div className="mb-6">
            <select
              value={selectedProduct}
              onChange={(e) => setSelectedProduct(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            >
              <option value="">Select Product</option>
              {products.map((product) => (
                <option key={product._id} value={product._id}>
                  {product.name} - {product.productId}
                </option>
              ))}
            </select>
          </div>
          <button
            onClick={generateBarcode}
            disabled={!selectedProduct}
            className="w-full bg-green-500 text-white py-2 px-4 rounded-md hover:bg-green-600 focus:outline-none focus:ring-2 focus:ring-green-500 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Generate Barcode
          </button>
          {generatedBarcode && (
            <div className="mt-6 text-center">
              <p className="text-sm text-gray-600 dark:text-gray-300 mb-2">Generated Barcode:</p>
              <img
                src={`http://localhost:5000/uploads/${generatedBarcode}`}
                alt="Generated Barcode"
                className="mx-auto border border-gray-300 dark:border-gray-600 rounded-md"
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default BarcodeGenerator;
