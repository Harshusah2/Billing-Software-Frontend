import React, { useState, useEffect } from 'react';
import { useApi } from '../context/ApiContext';
import { Link, useNavigate } from 'react-router-dom';
import QRScanner from '../components/QRScanner';
import { QrCode, Receipt, Package, Scan, ArrowLeft, Activity, RefreshCw, Printer } from 'lucide-react';

const OrderManagement = () => {
  const [products, setProducts] = useState([]);
  const [barcodeRefreshKey, setBarcodeRefreshKey] = useState(0);
  const [showScanner, setShowScanner] = useState(false);
  const [scannedProduct, setScannedProduct] = useState(null);
  const navigate = useNavigate();
  const { getProducts: apiGetProducts, generateBarcode } = useApi();

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const res = await apiGetProducts();
      setProducts(res);
    } catch (error) {
      console.error(error);
    }
  };

  const handleGenerateBarcode = async (productId) => {
    try {
      await generateBarcode(productId);
      fetchProducts(); // Refresh products to show the new barcode
      setBarcodeRefreshKey(prev => prev + 1); // Force re-render to update barcode image
    } catch (error) {
      console.error('Error generating barcode:', error);
    }
  };

  const handleScan = (data) => {
    if (data) {
      try {
        const scannedText = typeof data === 'string' ? data : data.text;
        console.log('Scanned data:', scannedText);
        const product = products.find(p => p.productId === scannedText);
        if (product) {
          setScannedProduct(product);
          setShowScanner(false);
          navigate('/barcode-printer', { state: { scannedProduct: product } });
        } else {
          console.log('No product found with productId:', scannedText);
          // Optional: Show user feedback that product was not found
        }
      } catch (error) {
        console.error('Error processing scan data:', error);
      }
    }
  };

  const handleError = (err) => {
    console.error('QR Scanner error:', err);
  };

  const handlePrintBarcode = (product) => {
    const quantity = parseInt(prompt('Enter quantity to print (default 24):', '24')) || 24;
    const barcodeUrl = `http://localhost:5000/uploads/${product.barcode}`;

    let printContent = `
      <html>
        <head>
          <title class="title">Barcode Print - ${product.name}</title>
          <style>
            body {
              height: auto;
              margin: 0;
              padding: 0;
              -webkit-print-color-adjust: exact;
              box-sizing: border-box;
              font-family: Arial, sans-serif;
              grid-template-columns: repeat(6, 1fr);
              display: grid;
              gap: 6px;
              justify-items: center;
              align-items: start;
              align-content: start;
              width: 100%;
              box-sizing: border-box;
              padding: 6px;
            }
            .barcode-item {
              width: 120px;
              height: 66px;
              display: flex;
              flex-direction: column;
              align-items: center;
              justify-content: flex-start;
              padding: 4px;
              border: 1px solid #ccc;
              border-radius: 2px;
              background: white;
              box-sizing: border-box;
            }
            .barcode-img {
              display: block;
              width: 100px;
              height: 50px;
              object-fit: contain;
            }
            @media print {
              body { margin: 0; }
              .barcode-item { page-break-inside: avoid; }
            }
          </style>
        </head>
        <body>
    `;

    for (let i = 0; i < quantity; i++) {
      printContent += `
        <div class="barcode-item">
          <img src="${barcodeUrl}" alt="Barcode" class="barcode-img" />
        </div>
      `;
    }

    printContent += `
        </body>
      </html>
    `;

    const printFrame = document.createElement('iframe');
    printFrame.style.display = 'none';
    document.body.appendChild(printFrame);
    printFrame.contentDocument.write(printContent);
    printFrame.contentDocument.close();
    printFrame.contentWindow.print();
    setTimeout(() => {
      document.body.removeChild(printFrame);
    }, 1000);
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
              <div className="p-2 bg-linear-to-r from-blue-500 to-purple-600 rounded-lg">
                <Activity className="h-6 w-6 sm:h-8 sm:w-8 text-white" />
              </div>
              <div>
                <h1 className="text-2xl sm:text-3xl font-bold bg-linear-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                  Order Management (POS)
                </h1>
                <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400">Process orders, manage transactions, and handle customer billing</p>
              </div>
            </Link>
            <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
              <button
                onClick={() => setShowScanner(true)}
                className="group relative bg-linear-to-r from-green-500 to-emerald-600 text-white px-4 py-2 sm:px-6 sm:py-3 rounded-xl font-medium hover:from-green-600 hover:to-emerald-700 focus:outline-none focus:ring-4 focus:ring-green-500/50 transition-all duration-300 transform hover:scale-105 hover:shadow-lg w-full text-center min-h-11 flex items-center justify-center"
              >
                <span className="flex items-center space-x-2">
                  <Scan className="h-4 w-4 sm:h-5 sm:w-5" />
                  <span className="text-sm sm:text-base">Scan Product</span>
                </span>
              </button>
              <Link
                to="/barcode-printer"
                className="group relative bg-linear-to-r from-purple-500 to-pink-600 text-white px-4 py-2 sm:px-6 sm:py-3 rounded-xl font-medium hover:from-purple-600 hover:to-pink-700 focus:outline-none focus:ring-4 focus:ring-purple-500/50 transition-all duration-300 transform hover:scale-105 hover:shadow-lg w-full text-center min-h-11 flex items-center justify-center"
              >
                <span className="flex items-center space-x-2">
                  <Receipt className="h-4 w-4 sm:h-5 sm:w-5" />
                  <span className="text-sm sm:text-base">Bill Payment</span>
                </span>
              </Link>
            </div>
          </div>
        </div>
      </header>
      <div className="container mx-auto px-4 py-8">
        <QRScanner
          isOpen={showScanner}
          onScan={handleScan}
          onClose={() => setShowScanner(false)}
        />

        <div className="relative bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm rounded-2xl shadow-xl p-8 border border-gray-200/50 dark:border-gray-700/50">
          <div className="flex items-center space-x-3 mb-8">
            <div className="p-3 bg-linear-to-r from-blue-500 to-blue-600 rounded-xl">
              <Package className="h-8 w-8 text-white" />
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">Product Inventory</h2>
              <p className="text-gray-600 dark:text-gray-400">Manage your product catalog and generate barcodes</p>
            </div>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8">
            {products.map((product) => (
              <div key={product._id} className="group bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm rounded-2xl shadow-xl p-4 sm:p-6 lg:p-8 border border-gray-200/50 dark:border-gray-700/50 hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-2">
                <div className="flex flex-col sm:flex-row sm:items-start gap-4">
                  <div className="shrink-0 mx-auto sm:mx-0">
                    {product.image ? (
                      <img
                        src={`http://localhost:5000/${product.image}`}
                        alt={product.name}
                        className="w-16 h-16 sm:w-20 sm:h-20 object-cover rounded-lg border border-gray-300 dark:border-gray-600 shadow-sm"
                      />
                    ) : (
                      <div className="w-16 h-16 sm:w-20 sm:h-20 bg-gray-200 dark:bg-gray-600 rounded-lg flex items-center justify-center">
                        <Package className="h-6 w-6 sm:h-8 sm:w-8 text-gray-400" />
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-lg sm:text-xl text-gray-900 dark:text-white mb-2 text-center sm:text-left">{product.name}</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3 text-sm mb-3">
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-gray-700 dark:text-gray-300">ID:</span>
                        <span className="text-gray-600 dark:text-gray-400">{product.productId}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-gray-700 dark:text-gray-300">Category:</span>
                        <span className="text-gray-600 dark:text-gray-400">{product.category}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-gray-700 dark:text-gray-300">Supplier:</span>
                        <span className="text-gray-600 dark:text-gray-400">{product.supplier}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-gray-700 dark:text-gray-300">Stock:</span>
                        <span className={`font-medium ${product.stock > 10 ? 'text-green-600' : product.stock > 0 ? 'text-yellow-600' : 'text-red-600'}`}>
                          {product.stock}
                        </span>
                      </div>
                    </div>
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                      <p className="text-xl sm:text-2xl font-bold text-green-600 dark:text-green-400 text-center sm:text-left">${product.price}</p>
                      <div className="text-center">
                        <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">Barcode</p>
                        {product.barcode ? (
                          <div className="space-y-2">
                            <img
                              key={barcodeRefreshKey}
                              src={`http://localhost:5000/uploads/${product.barcode}?t=${Date.now()}`}
                              alt={`Barcode for ${product.name}`}
                              className="h-12 sm:h-16 p-1 object-contain border border-gray-300 dark:border-gray-600 rounded bg-white shadow-sm mx-auto"
                            />
                            <div className="flex items-center justify-center gap-2">
                              <button
                                onClick={() => handleGenerateBarcode(product._id)}
                                className="bg-yellow-500 text-white py-1 px-2 rounded-md hover:bg-yellow-600 focus:outline-none focus:ring-2 focus:ring-yellow-500 text-xs transition duration-300"
                                title="Regenerate Barcode"
                              >
                                <RefreshCw size={14} />
                              </button>
                              <button
                                onClick={() => handlePrintBarcode(product)}
                                className="bg-blue-500 text-white py-1 px-2 rounded-md hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500 text-xs transition duration-300"
                                title="Print Barcode"
                              >
                                <Printer size={14} />
                              </button>
                            </div>
                          </div>
                        ) : (
                          <button
                            onClick={() => handleGenerateBarcode(product._id)}
                            className="bg-green-500 text-white py-2 px-4 rounded-md hover:bg-green-600 focus:outline-none focus:ring-2 focus:ring-green-500 text-sm transition duration-300 w-full sm:w-auto"
                          >
                            Generate
                          </button>
                        )}
                      </div>
                    </div>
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

export default OrderManagement;
