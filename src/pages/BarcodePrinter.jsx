import React, { useState, useEffect } from 'react';
import { useApi } from '../context/ApiContext';
import { Link, useLocation } from 'react-router-dom';
import { Trash2, Receipt, ShoppingCart, ArrowLeft, Plus, Minus, CheckCircle, XCircle, Clock, Activity, Printer, ChevronDown, ChevronUp } from 'lucide-react';

const BarcodePrinter = () => {
  const location = useLocation();
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState('');
  const [cart, setCart] = useState([]);
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [showCart, setShowCart] = useState(true);
  const [showBillPrint, setShowBillPrint] = useState(false);
  const [lastOrderId, setLastOrderId] = useState(null);
  const [expandedOrders, setExpandedOrders] = useState(new Set());
  const { getOrders, getProducts, createOrder: apiCreateOrder, updateOrderStatus: apiUpdateOrderStatus, deleteOrder: apiDeleteOrder } = useApi();

  useEffect(() => {
    fetchOrders();
    fetchProducts();
  }, []);

  const fetchOrders = async () => {
    try {
      const res = await getOrders();
      setOrders(res);
    } catch (error) {
      console.error(error);
    }
  };

  const fetchProducts = async () => {
    try {
      const res = await getProducts();
      setProducts(res);
    } catch (error) {
      console.error(error);
    }
  };

  const printBill = (order) => {
    if (order) {
      // const printWindow = window.open('', '_blank');
      const orderDate = new Date(order.createdAt).toLocaleDateString();
      const orderTime = new Date(order.createdAt).toLocaleTimeString();

      let billContent = `
        <html>
          <head>
            <title>Purchase Bill</title>
            <style>
              body {
                font-family: 'Courier New', monospace;
                width: 300px;
                margin: 0 auto;
                padding: 10px;
                font-size: 12px;
                line-height: 1.4;
              }
              .header {
                text-align: center;
                border-bottom: 1px dashed #000;
                padding-bottom: 10px;
                margin-bottom: 10px;
              }
              .header h1 {
                margin: 0;
                font-size: 16px;
                font-weight: bold;
              }
              .header p {
                margin: 2px 0;
              }
              .order-info {
                margin-bottom: 10px;
              }
              .order-info p {
                margin: 2px 0;
              }
              .items {
                border-top: 1px dashed #000;
                border-bottom: 1px dashed #000;
                padding: 5px 0;
                margin-bottom: 10px;
              }
              .item {
                display: flex;
                justify-content: space-between;
                margin-bottom: 3px;
              }
              .item-name {
                flex: 2;
              }
              .item-qty {
                flex: 1;
                text-align: center;
              }
              .item-price {
                flex: 1;
                text-align: right;
              }
              .total {
                text-align: right;
                font-weight: bold;
                font-size: 14px;
                border-top: 1px solid #000;
                padding-top: 5px;
                margin-top: 5px;
              }
              .footer {
                text-align: center;
                margin-top: 10px;
                font-size: 10px;
              }
              @media print {
                body { width: 100%; margin: 0; }
              }
            </style>
          </head>
          <body>
            <div class="header">
              <h1>Billing System</h1>
              <p>123 Business Street</p>
              <p>Phone: (555) 123-4567</p>
            </div>

            <div class="order-info">
              <p><strong>Order ID:</strong> ${order._id.slice(-8)}</p>
              <p><strong>Date:</strong> ${orderDate}</p>
              <p><strong>Time:</strong> ${orderTime}</p>
              <p><strong>Customer:</strong> ${order.customerName}</p>
              <p><strong>Phone:</strong> ${order.customerPhone}</p>
            </div>

            <div class="items">
      `;

      order.items.forEach(item => {
        billContent += `
          <div class="item">
            <span class="item-name">${item.productName} (${item.category})</span>
            <span class="item-qty">${item.quantity}</span>
            <span class="item-price">$${(item.price * item.quantity).toFixed(2)}</span>
          </div>
        `;
      });

      billContent += `
            </div>

            <div class="total">
              <p>Total: $${order.totalAmount.toFixed(2)}</p>
            </div>

            <div class="footer">
              <p>Thank you for your business!</p>
              <p>Visit us again soon.</p>
            </div>
          </body>
        </html>
      `;

      // printWindow.document.write(billContent);
      // printWindow.document.close();
      // printWindow.print();

      const printFrame = document.createElement('iframe');
      printFrame.style.display = 'none';
      document.body.appendChild(printFrame);
      printFrame.contentDocument.write(billContent);
      printFrame.contentDocument.close();
      printFrame.contentWindow.print();
      setTimeout(() => {
        document.body.removeChild(printFrame);
      }, 1000);
    } else {
      alert('Please select an order to print');
    }
  };

  const selectedOrderData = orders.find(o => o._id === selectedOrder);

  const addToCart = (product) => {
    const existing = cart.find(item => item.product === product._id);
    if (existing) {
      setCart(cart.map(item =>
        item.product === product._id
          ? { ...item, quantity: item.quantity + 1 }
          : item
      ));
    } else {
      setCart([...cart, { product: product._id, quantity: 1, price: product.price }]);
    }
  };

  useEffect(() => {
    const scannedProduct = location.state?.scannedProduct;
    if (scannedProduct) {
      addToCart(scannedProduct);
    }
  }, [location.state]);

  const removeFromCart = (productId) => {
    setCart(cart.filter(item => item.product !== productId));
  };

  const increaseQuantity = (productId) => {
    const product = products.find(p => p._id === productId);
    setCart(cart.map(item =>
      item.product === productId && item.quantity < product.stock
        ? { ...item, quantity: item.quantity + 1 }
        : item
    ));
  };

  const decreaseQuantity = (productId) => {
    setCart(cart.map(item =>
      item.product === productId && item.quantity > 1
        ? { ...item, quantity: item.quantity - 1 }
        : item
    ));
  };

  const createOrder = async () => {
    try {
      const response = await apiCreateOrder({
        items: cart,
        customerName,
        customerPhone,
      });
      setLastOrderId(response._id);
      setSelectedOrder(response._id);
      setShowCart(false);
      setShowBillPrint(true);
      setCart([]);
      setCustomerName('');
      setCustomerPhone('');
      fetchOrders();
      fetchProducts();
    } catch (error) {
      console.error(error);
    }
  };

  // const updateOrderStatus = async (id, status) => {
  //   try {
  //     await apiUpdateOrderStatus(id, status);
  //     fetchOrders();
  //   } catch (error) {
  //     console.error(error);
  //   }
  // };

  const deleteOrder = async (id) => {
    if (window.confirm('Are you sure you want to delete this order?')) {
      try {
        await apiDeleteOrder(id);
        fetchOrders();
      } catch (error) {
        console.error(error);
      }
    }
  };

  const toggleOrderExpansion = (orderId) => {
    setExpandedOrders(prev => {
      const newSet = new Set(prev);
      if (newSet.has(orderId)) {
        newSet.delete(orderId);
      } else {
        newSet.add(orderId);
      }
      return newSet;
    });
  };

  const totalAmount = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const ordersSection = (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 mt-8 border">
      <h2 className="text-2xl font-semibold mb-4 text-gray-900 dark:text-white">Orders</h2>
      {orders.length === 0 ? (
        <p className="text-gray-500 dark:text-gray-400">No orders found</p>
      ) : (
        <div className="space-y-4 overflow-x-auto scrollbar-hide">
          <div className="flex flex-nowrap space-x-4 pb-4 overflow-x-auto scrollbar-hide">
            {orders.map((order) => (
              <div key={order._id} className="shrink-0 w-80 border border-gray-200 dark:border-gray-600 rounded-lg p-4 bg-gray-50 dark:bg-gray-700">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Order #{order._id.slice(-8)}</h3>
                    <p className="text-sm text-gray-600 dark:text-gray-300">
                      {new Date(order.createdAt).toLocaleDateString()} at {new Date(order.createdAt).toLocaleTimeString()}
                    </p>
                  </div>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    // order.status === 'completed' ? 'bg-green-100 text-green-800 dark:bg-green-800 dark:text-green-200' :
                    'bg-green-100 text-green-800 dark:bg-green-800 dark:text-green-200'
                    // order.status === 'pending' ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-800 dark:text-yellow-200' :
                    // 'bg-red-100 text-red-800 dark:bg-red-800 dark:text-red-200'
                  }`}>
                    {order.status}
                  </span>
                </div>

                {/* Customer Details */}
                <div className="mb-3">
                  <h4 className="font-medium text-gray-900 dark:text-white text-sm mb-1">Customer</h4>
                  <div className="text-xs text-gray-200 space-y-1">
                    <p><span className="font-medium">Name:</span> {order.customerName}</p>
                    <p><span className="font-medium">Phone:</span> {order.customerPhone}</p>
                  </div>
                </div>

                {/* Products Details */}
                <div className="mb-3">
                  <div className="flex justify-between items-center mb-2">
                    <h4 className="font-medium text-gray-900 dark:text-white text-sm">Products</h4>
                    <button
                      onClick={() => toggleOrderExpansion(order._id)}
                      className="text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white transition-colors"
                    >
                      {expandedOrders.has(order._id) ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                    </button>
                  </div>
                  {expandedOrders.has(order._id) && (
                    <div className="space-y-2">
                      {order.items.map((item, index) => (
                        <div key={index} className="bg-white dark:bg-gray-600 p-2 rounded text-xs">
                          <div className="flex justify-between items-center">
                            <div className="flex-1">
                              <p className="font-medium text-gray-900 dark:text-white">{item.productName}</p>
                              <p className="text-gray-600 dark:text-gray-300">Category: {item.category}</p>
                              <p className="text-gray-600 dark:text-gray-300">Qty: {item.quantity} × ${item.price}</p>
                            </div>
                            <p className="font-semibold text-gray-900 dark:text-white">${(item.price * item.quantity).toFixed(2)}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="border-t border-gray-200 dark:border-gray-600 pt-2">
                  <div className="flex justify-between items-center">
                    <p className="font-semibold text-gray-900 dark:text-white">Total: ${order.totalAmount.toFixed(2)}</p>
                    <div className="space-x-1">
                      <button
                        onClick={() => printBill(order)}
                        className="bg-blue-500 text-white py-2 px-2 rounded text-xs hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        title="Print Bill"
                      >
                        <Printer size={14} />
                      </button>
                      <button
                        onClick={() => deleteOrder(order._id)}
                        className="bg-red-500 text-white py-2 px-2 rounded text-xs hover:bg-red-600 focus:outline-none focus:ring-2 focus:ring-red-500"
                        title="Delete Order"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );

  return (
    <div className="min-h-screen bg-linear-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      {/* Animated Background Elements */}
      {/* <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-blue-400 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-pulse"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-purple-400 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-pulse animation-delay-2000"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-pink-400 rounded-full mix-blend-multiply filter blur-xl opacity-10 animate-pulse animation-delay-4000"></div>
      </div> */}

      <header className="relative bg-white/80 dark:bg-gray-800/80 backdrop-blur-lg shadow-lg border-b border-gray-200/50 dark:border-gray-700/50">
        <div className="container mx-auto px-4 py-4 sm:py-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <Link to="/" className="flex items-center space-x-3">
              <div className="p-2 bg-linear-to-r from-purple-500 to-pink-600 rounded-lg">
                <Receipt className="h-6 w-6 sm:h-8 sm:w-8 text-white" />
              </div>
              <div>
                <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold bg-linear-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                  Bill Payment & Printing
                </h1>
                <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400">Process payments, generate receipts, and manage customer transactions</p>
              </div>
            </Link>
            <Link
              to="/orders"
              className="group relative bg-linear-to-r from-blue-500 to-indigo-600 text-white px-4 py-2 sm:px-6 sm:py-3 rounded-xl font-medium hover:from-blue-600 hover:to-indigo-700 focus:outline-none focus:ring-4 focus:ring-blue-500/50 transition-all duration-300 transform hover:scale-105 hover:shadow-lg w-full sm:w-auto text-center min-h-11 flex items-center justify-center"
            >
              <span className="flex items-center space-x-2">
                <Activity className="h-4 w-4 sm:h-5 sm:w-5" />
                <span className="text-sm sm:text-base">Back to Orders</span>
              </span>
            </Link>
          </div>
        </div>
      </header>
      <div className="container mx-auto px-4 py-6 sm:py-8">
        <div className={`grid grid-cols-1 ${showBillPrint ? '' : 'lg:grid-cols-2'} gap-6 sm:gap-8`}>
          {/* Left Column */}
          {showCart && (
            <div className="relative bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm rounded-2xl shadow-xl p-4 sm:p-6 lg:p-8 border border-gray-200/50 dark:border-gray-700/50">
              <div className="flex items-center space-x-3 mb-6 sm:mb-8">
                <div className="p-2 sm:p-3 bg-linear-to-r from-blue-500 to-blue-600 rounded-xl">
                  <ShoppingCart className="h-6 w-6 sm:h-8 sm:w-8 text-white" />
                </div>
                <div>
                  <h2 className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900 dark:text-white">Shopping Cart</h2>
                  <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400">Review and manage your selected items</p>
                </div>
              </div>
              {cart.length === 0 ? (
                <div className="text-center py-6 sm:py-8">
                  <ShoppingCart className="h-12 w-12 sm:h-16 sm:w-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
                  <p className="text-gray-500 dark:text-gray-400 text-base sm:text-lg">Your cart is empty</p>
                  <p className="text-gray-400 dark:text-gray-500 text-xs sm:text-sm">Add some products to get started</p>
                </div>
              ) : (
                <div className="space-y-3 mb-6">
                  {cart.map((item) => {
                    const product = products.find(p => p._id === item.product);
                    return (
                      <div key={item.product} className="flex flex-col sm:flex-row justify-between items-start sm:items-center bg-gray-50 dark:bg-gray-700 p-3 sm:p-4 rounded-lg border border-gray-200 dark:border-gray-600 gap-2 sm:gap-0">
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-gray-900 dark:text-white text-sm sm:text-base truncate">{product?.name}</p>
                          <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-300">Qty: {item.quantity} × ${item.price}</p>
                          <p className="text-xs sm:text-sm font-medium text-green-600 dark:text-green-400">Subtotal: ${(item.price * item.quantity).toFixed(2)}</p>
                        </div>
                        <div className="flex items-center gap-2 w-full sm:w-auto">
                          <div className="flex items-center gap-1 bg-white dark:bg-gray-600 rounded-md border border-gray-300 dark:border-gray-500">
                            <button
                              onClick={() => decreaseQuantity(item.product)}
                              className="p-2 text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-500 rounded-l-md transition duration-200"
                              disabled={item.quantity <= 1}
                            >
                              <Minus size={16} />
                            </button>
                            <span className="px-3 py-2 text-sm font-medium text-gray-900 dark:text-white min-w-12 text-center">
                              {item.quantity}
                            </span>
                            <button
                              onClick={() => increaseQuantity(item.product)}
                              className="p-2 text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-500 rounded-r-md transition duration-200"
                              disabled={item.quantity >= product?.stock}
                            >
                              <Plus size={16} />
                            </button>
                          </div>
                          <button
                            onClick={() => removeFromCart(item.product)}
                            className="flex items-center gap-2 bg-red-500 text-white py-2 px-3 rounded-md hover:bg-red-600 focus:outline-none focus:ring-2 focus:ring-red-500 transition duration-300 text-xs sm:text-sm min-h-9"
                          >
                            <Trash2 size={14} />
                            Remove
                          </button>
                        </div>
                      </div>
                    );
                  })}
                  <div className="border-t border-gray-200 dark:border-gray-600 pt-4">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                      <span className="text-base sm:text-lg font-semibold text-gray-900 dark:text-white">Total Amount:</span>
                      <span className="text-xl sm:text-2xl font-bold text-green-600 dark:text-green-400">${totalAmount.toFixed(2)}</span>
                    </div>
                  </div>
                </div>
              )}
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Customer Name</label>
                  <input
                    type="text"
                    placeholder="Enter customer name"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="w-full px-3 py-3 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-base min-h-11"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Customer Phone</label>
                  <input
                    type="number"
                    placeholder="Enter phone number"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    className="w-full px-3 py-3 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-base min-h-11"
                  />
                </div>
                <button
                  onClick={createOrder}
                  disabled={cart.length === 0 || !customerName.trim() || !customerPhone.trim()}
                  className="w-full flex items-center justify-center gap-2 bg-green-500 text-white py-3 px-4 rounded-md hover:bg-green-600 focus:outline-none focus:ring-2 focus:ring-green-500 disabled:opacity-50 disabled:cursor-not-allowed transition duration-300 text-base font-medium min-h-11"
                >
                  <CheckCircle size={18} />
                  Create Order
                </button>
              </div>
            </div>
          )}
          {showBillPrint && (
            <div className="relative bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm rounded-2xl shadow-xl p-8 border border-gray-200/50 dark:border-gray-700/50">
              <div className="flex items-center justify-center space-x-3 mb-8">
                <div className="p-3 bg-linear-to-r from-purple-500 to-pink-600 rounded-xl">
                  <Receipt className="h-8 w-8 text-white" />
                </div>
                <div className="text-center">
                  <h1 className="text-4xl font-bold bg-linear-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">Bill Printer</h1>
                  <p className="text-gray-600 dark:text-gray-400 mt-1">Generate and print professional receipts</p>
                </div>
              </div>

              {selectedOrderData && (
                <div className="mb-8 bg-linear-to-br from-gray-50 to-white dark:from-gray-700 dark:to-gray-600 rounded-2xl p-6 border border-gray-200/50 dark:border-gray-600/50 shadow-lg">
                  <div className="flex items-center space-x-3 mb-6">
                    <div className="p-2 bg-linear-to-r from-blue-500 to-blue-600 rounded-lg">
                      <Clock className="h-5 w-5 text-white" />
                    </div>
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Order Details</h2>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                    <div className="space-y-4">
                      <div className="bg-white/50 dark:bg-gray-800/50 p-4 rounded-xl border border-gray-200/50 dark:border-gray-600/50">
                        <p className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">Order ID</p>
                        <p className="text-lg font-bold text-gray-900 dark:text-white">{selectedOrderData._id.slice(-8)}</p>
                      </div>
                      <div className="bg-white/50 dark:bg-gray-800/50 p-4 rounded-xl border border-gray-200/50 dark:border-gray-600/50">
                        <p className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">Customer</p>
                        <p className="text-lg font-bold text-gray-900 dark:text-white">{selectedOrderData.customerName}</p>
                      </div>
                      <div className="bg-white/50 dark:bg-gray-800/50 p-4 rounded-xl border border-gray-200/50 dark:border-gray-600/50">
                        <p className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">Phone</p>
                        <p className="text-lg font-bold text-gray-900 dark:text-white">{selectedOrderData.customerPhone}</p>
                      </div>
                    </div>
                    <div className="space-y-4">
                      <div className="bg-white/50 dark:bg-gray-800/50 p-4 rounded-xl border border-gray-200/50 dark:border-gray-600/50">
                        <p className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">Status</p>
                        <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
                          selectedOrderData.status === 'completed' ? 'bg-green-100 text-green-800 dark:bg-green-800 dark:text-green-200' :
                          selectedOrderData.status === 'pending' ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-800 dark:text-yellow-200' :
                          'bg-red-100 text-red-800 dark:bg-red-800 dark:text-red-200'
                        }`}>
                          {selectedOrderData.status}
                        </span>
                      </div>
                      <div className="bg-white/50 dark:bg-gray-800/50 p-4 rounded-xl border border-gray-200/50 dark:border-gray-600/50">
                        <p className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">Total Amount</p>
                        <p className="text-2xl font-bold text-green-600 dark:text-green-400">${selectedOrderData.totalAmount.toFixed(2)}</p>
                      </div>
                      <div className="bg-white/50 dark:bg-gray-800/50 p-4 rounded-xl border border-gray-200/50 dark:border-gray-600/50">
                        <p className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">Date</p>
                        <p className="text-lg font-bold text-gray-900 dark:text-white">{new Date(selectedOrderData.createdAt).toLocaleDateString()}</p>
                      </div>
                    </div>
                  </div>

                  <div className="border-t border-gray-200/50 dark:border-gray-600/50 pt-6">
                    <h3 className="text-xl font-bold mb-4 text-gray-900 dark:text-white flex items-center space-x-3">
                      <div className="p-2 bg-linear-to-r from-green-500 to-emerald-600 rounded-lg">
                        <ShoppingCart className="h-5 w-5 text-white" />
                      </div>
                      <span>Order Items</span>
                    </h3>
                    <div className="space-y-3">
                      {selectedOrderData.items.map((item, index) => {
                        const product = products.find(p => p._id === item.product);
                        return (
                          <div key={index} className="flex justify-between items-center bg-white/70 dark:bg-gray-800/70 p-4 rounded-xl border border-gray-200/50 dark:border-gray-600/50 hover:shadow-md transition-all duration-300">
                            <div className="flex-1">
                              <p className="font-bold text-gray-900 dark:text-white text-lg">{product?.name}</p>
                              <p className="text-sm text-gray-600 dark:text-gray-300">Quantity: {item.quantity} × ${item.price}</p>
                            </div>
                            <div className="text-right">
                              <p className="text-xl font-bold text-green-600 dark:text-green-400">${(item.price * item.quantity).toFixed(2)}</p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              <div className="flex flex-col sm:flex-row gap-4">
                <button
                  onClick={() => printBill(selectedOrderData)}
                  disabled={!selectedOrder}
                  className="flex-1 group relative bg-linear-to-r from-purple-500 to-pink-600 text-white py-4 px-6 rounded-xl font-bold text-lg hover:from-purple-600 hover:to-pink-700 focus:outline-none focus:ring-4 focus:ring-purple-500/50 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 transform hover:scale-105 hover:shadow-xl"
                >
                  <span className="flex items-center justify-center space-x-3">
                    <Receipt size={20} className="group-hover:rotate-12 transition-transform duration-300" />
                    <span>Print Bill</span>
                  </span>
                </button>
                <button
                  onClick={() => {
                    setShowCart(true);
                    setShowBillPrint(false);
                    setSelectedOrder('');
                    setLastOrderId(null);
                  }}
                  className="flex-1 group relative bg-linear-to-r from-blue-500 to-indigo-600 text-white py-4 px-6 rounded-xl font-bold text-lg hover:from-blue-600 hover:to-indigo-700 focus:outline-none focus:ring-4 focus:ring-blue-500/50 transition-all duration-300 transform hover:scale-105 hover:shadow-xl"
                >
                  <span className="flex items-center justify-center space-x-3">
                    <ShoppingCart size={20} className="group-hover:bounce transition-transform duration-300" />
                    <span>Start New Order</span>
                  </span>
                </button>
              </div>
            </div>
          )}

          {/* Right Column */}
          {showCart && (
            <div className="space-y-8">
              <div className="relative bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm rounded-2xl shadow-xl p-9 h-142 border border-gray-200/50 dark:border-gray-700/50">
                <div className="flex items-center space-x-3 mb-8">
                  <div className="p-3 bg-linear-to-r from-green-500 to-emerald-600 rounded-xl">
                    <Plus className="h-8 w-8 text-white" />
                  </div>
                  <div>
                    <h2 className="text-xl sm:text-3xl font-bold text-gray-900 dark:text-white">Available Products</h2>
                    <p className="text-gray-600 dark:text-gray-400">Browse and add items to your cart</p>
                  </div>
                </div>
                {products.length === 0 ? (
                  <div className="text-center py-12">
                    <Plus className="h-20 w-20 text-gray-300 dark:text-gray-600 mx-auto mb-6" />
                    <p className="text-gray-500 dark:text-gray-400 text-xl font-medium">No products available</p>
                    <p className="text-gray-400 dark:text-gray-500 text-sm mt-2">Products will appear here once added to the system</p>
                  </div>
                ) : (
                  <div className="space-y-4 max-h-96 overflow-y-auto scrollbar-hide pr-4">
                    {products.map((product) => (
                      <div key={product._id} className="group relative bg-linear-to-r from-gray-50 to-white dark:from-gray-700 dark:to-gray-600 p-6 rounded-xl border border-gray-200/50 dark:border-gray-600/50 hover:border-blue-300 dark:hover:border-blue-500 transition-all duration-300 hover:shadow-lg hover:scale-[1.02] flex flex-col sm:flex-row sm:items-center">
                        <div className="flex-1">
                          <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">{product.name}</h3>
                          <div className="grid grid-cols-2 gap-4 text-sm">
                            <div className="flex items-center space-x-2">
                              <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                              <span className="text-gray-600 dark:text-gray-300">Category: <span className="font-medium text-gray-900 dark:text-white">{product.category}</span></span>
                            </div>
                            <div className="flex items-center space-x-2">
                              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                              <span className="text-gray-600 dark:text-gray-300">Stock: <span className="font-medium text-gray-900 dark:text-white">{product.stock}</span></span>
                            </div>
                          </div>
                          <div className="mt-3">
                            <span className="text-2xl font-bold text-green-600 dark:text-green-400">${product.price}</span>
                            <span className="text-sm text-gray-500 dark:text-gray-400 ml-1">per unit</span>
                          </div>
                        </div>
                        <div className="mt-4 sm:mt-0 sm:ml-4 flex items-center gap-3 w-full sm:w-auto">
                          {product.stock === 0 ? (
                            <span className="text-red-500 font-medium w-full text-center">Out of Stock</span>
                          ) : (
                            <button
                              onClick={() => addToCart(product)}
                              className="group/btn gap-2 bg-linear-to-r from-blue-500 to-indigo-600 text-white px-4 py-2 sm:px-6 sm:py-3 rounded-xl font-medium hover:from-blue-600 hover:to-indigo-700 focus:outline-none focus:ring-4 focus:ring-blue-500/50 transition-all duration-300 transform hover:scale-105 hover:shadow-lg w-full text-center min-h-11 flex items-center justify-center"
                            >
                              <Plus size={16} className="h-4 w-4 sm:h-5 sm:w-5 group-hover/btn:rotate-90 transition-transform duration-300" />
                              <span className="text-sm sm:text-base">Add to Cart</span>
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
        {ordersSection}
      </div>
    </div>
  );
};

export default BarcodePrinter;
