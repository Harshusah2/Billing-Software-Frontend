import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useApi } from '../context/ApiContext';
import { Trash2, Package, ShoppingCart, BarChart3, Users, DollarSign, TrendingUp, Activity, Zap } from 'lucide-react';

const ProfilePage = () => {
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [animatedStats, setAnimatedStats] = useState({ orders: 0, revenue: 0, products: 0 });
  const [expandedOrders, setExpandedOrders] = useState(new Set());
  const [expandedCustomerInfo, setExpandedCustomerInfo] = useState(new Set());
  const [expandedOrderSummary, setExpandedOrderSummary] = useState(new Set());
  const statsRef = useRef(null);
  const { getOrders, getProducts } = useApi();

  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      await Promise.all([fetchOrders(), fetchProducts()]);
      setIsLoading(false);
    };
    loadData();
  }, []);

  useEffect(() => {
    if (!isLoading && statsRef.current) {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              animateStats();
            }
          });
        },
        { threshold: 0.1 }
      );

      observer.observe(statsRef.current);
      return () => observer.disconnect();
    }
  }, [isLoading, orders, products]);

  const animateStats = () => {
    const totalOrders = orders.length;
    const totalRevenue = orders.reduce((sum, order) => sum + order.totalAmount, 0);
    const totalProducts = products.length;

    const duration = 2000; // 2 seconds
    const steps = 60;
    const stepDuration = duration / steps;

    let currentStep = 0;
    const timer = setInterval(() => {
      currentStep++;
      const progress = currentStep / steps;

      setAnimatedStats({
        orders: Math.floor(totalOrders * progress),
        revenue: Math.floor(totalRevenue * progress),
        products: Math.floor(totalProducts * progress),
      });

      if (currentStep >= steps) {
        clearInterval(timer);
        setAnimatedStats({ orders: totalOrders, revenue: totalRevenue, products: totalProducts });
      }
    }, stepDuration);
  };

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

  const handleLogout = () => {
    localStorage.removeItem('token');
    window.location.href = '/login';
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

  const toggleCustomerInfoExpansion = (orderId) => {
    setExpandedCustomerInfo(prev => {
      const newSet = new Set(prev);
      if (newSet.has(orderId)) {
        newSet.delete(orderId);
      } else {
        newSet.add(orderId);
      }
      return newSet;
    });
  };

  const toggleOrderSummaryExpansion = (orderId) => {
    setExpandedOrderSummary(prev => {
      const newSet = new Set(prev);
      if (newSet.has(orderId)) {
        newSet.delete(orderId);
      } else {
        newSet.add(orderId);
      }
      return newSet;
    });
  };

  // Calculate dashboard stats
  // const totalOrders = orders.length;
  // const totalRevenue = orders.reduce((sum, order) => sum + order.totalAmount, 0);
  // const totalProducts = products.length;
  // const completedOrders = orders.filter(order => order.status === 'completed').length;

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
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-linear-to-r from-blue-500 to-purple-600 rounded-lg">
                <Activity className="h-8 w-8 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold bg-linear-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                  Admin Dashboard
                </h1>
                <p className="text-sm text-gray-600 dark:text-gray-400">Welcome back! Here's your business overview</p>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="group relative bg-linear-to-r from-red-500 to-pink-600 text-white px-6 py-3 rounded-xl font-medium hover:from-red-600 hover:to-pink-700 focus:outline-none focus:ring-4 focus:ring-red-500/50 transition-all duration-300 transform hover:scale-105 hover:shadow-lg w-full sm:w-auto text-center min-h-11 flex items-center justify-center"
            >
              <span className="flex items-center space-x-2">
                <Zap className="h-5 w-5" />
                <span>Logout</span>
              </span>
            </button>
          </div>
        </div>
      </header>

      <div className="relative container mx-auto px-4 py-8">
        {/* Loading State */}
        {isLoading && (
          <div className="flex items-center justify-center min-h-96">
            <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600"></div>
          </div>
        )}

        {!isLoading && (
          <>
            {/* Dashboard Stats */}
            <div ref={statsRef} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-12">
              <div className="group bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm rounded-2xl shadow-xl p-8 border border-gray-200/50 dark:border-gray-700/50 hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <div className="p-4 bg-linear-to-r from-blue-500 to-blue-600 rounded-xl group-hover:scale-110 transition-transform duration-300">
                      <ShoppingCart className="h-8 w-8 text-white" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-600 dark:text-gray-400 uppercase tracking-wide">Total Orders</p>
                      <p className="text-3xl font-bold text-gray-900 dark:text-white">{animatedStats.orders.toLocaleString()}</p>
                    </div>
                  </div>
                  <TrendingUp className="h-6 w-6 text-blue-500 opacity-50" />
                </div>
                <div className="mt-4 h-1 bg-linear-to-r from-blue-500 to-blue-600 rounded-full"></div>
              </div>

              <div className="group bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm rounded-2xl shadow-xl p-8 border border-gray-200/50 dark:border-gray-700/50 hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <div className="p-4 bg-linear-to-r from-green-500 to-emerald-600 rounded-xl group-hover:scale-110 transition-transform duration-300">
                      <DollarSign className="h-8 w-8 text-white" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-600 dark:text-gray-400 uppercase tracking-wide">Total Revenue</p>
                      <p className="text-3xl font-bold text-gray-900 dark:text-white">${animatedStats.revenue.toLocaleString()}</p>
                    </div>
                  </div>
                  <TrendingUp className="h-6 w-6 text-green-500 opacity-50" />
                </div>
                <div className="mt-4 h-1 bg-linear-to-r from-green-500 to-emerald-600 rounded-full"></div>
              </div>

              <div className="group bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm rounded-2xl shadow-xl p-8 border border-gray-200/50 dark:border-gray-700/50 hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <div className="p-4 bg-linear-to-r from-purple-500 to-pink-600 rounded-xl group-hover:scale-110 transition-transform duration-300">
                      <Package className="h-8 w-8 text-white" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-600 dark:text-gray-400 uppercase tracking-wide">Total Products</p>
                      <p className="text-3xl font-bold text-gray-900 dark:text-white">{animatedStats.products.toLocaleString()}</p>
                    </div>
                  </div>
                  <TrendingUp className="h-6 w-6 text-purple-500 opacity-50" />
                </div>
                <div className="mt-4 h-1 bg-linear-to-r from-purple-500 to-pink-600 rounded-full"></div>
              </div>
            </div>

            {/* Navigation Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
              <Link
                to="/products"
                className="group bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm rounded-2xl shadow-xl p-8 border border-gray-200/50 dark:border-gray-700/50 hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-2 hover:scale-105"
              >
                <div className="flex items-center space-x-6">
                  <div className="p-4 bg-linear-to-r from-blue-500 to-blue-600 rounded-xl group-hover:scale-110 transition-transform duration-300 shadow-lg">
                    <Package className="h-10 w-10 text-white" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-2xl font-bold text-gray-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors mb-2">
                      Product Management
                    </h3>
                    <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
                      Manage your inventory, add new products, and update existing ones with advanced analytics
                    </p>
                    <div className="mt-4 flex items-center space-x-2">
                      <div className="h-1 w-8 bg-linear-to-r from-blue-500 to-blue-600 rounded-full"></div>
                      <span className="text-sm text-blue-600 dark:text-blue-400 font-medium">Explore →</span>
                    </div>
                  </div>
                </div>
              </Link>

              <Link
                to="/orders"
                className="group bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm rounded-2xl shadow-xl p-8 border border-gray-200/50 dark:border-gray-700/50 hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-2 hover:scale-105"
              >
                <div className="flex items-center space-x-6">
                  <div className="p-4 bg-linear-to-r from-red-500 to-pink-600 rounded-xl group-hover:scale-110 transition-transform duration-300 shadow-lg">
                    <ShoppingCart className="h-10 w-10 text-white" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-2xl font-bold text-gray-900 dark:text-white group-hover:text-red-600 dark:group-hover:text-red-400 transition-colors mb-2">
                      Order Management (POS)
                    </h3>
                    <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
                      Process orders, manage transactions, and handle customer billing with ease
                    </p>
                    <div className="mt-4 flex items-center space-x-2">
                      <div className="h-1 w-8 bg-linear-to-r from-red-500 to-pink-600 rounded-full"></div>
                      <span className="text-sm text-red-600 dark:text-red-400 font-medium">Manage →</span>
                    </div>
                  </div>
                </div>
              </Link>
            </div>

            {/* Orders Section */}
            <div className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm rounded-2xl shadow-xl p-8 border border-gray-200/50 dark:border-gray-700/50">
              <div className="flex items-center space-x-3 mb-8">
                <div className="p-3 bg-linear-to-r from-purple-500 to-pink-600 rounded-xl">
                  <BarChart3 className="h-8 w-8 text-white" />
                </div>
                <div>
                  <h2 className="text-xl sm:text-3xl font-bold text-gray-900 dark:text-white">Recent Orders</h2>
                  <p className="text-gray-600 dark:text-gray-400">Track your latest transactions and customer activity</p>
                </div>
              </div>

              {orders.length === 0 ? (
                <div className="text-center py-16">
                  <div className="p-6 bg-linear-to-r from-gray-100 to-gray-200 dark:from-gray-700 dark:to-gray-600 rounded-full w-24 h-24 mx-auto mb-6 flex items-center justify-center">
                    <ShoppingCart className="h-12 w-12 text-gray-400" />
                  </div>
                  <p className="text-2xl font-semibold text-gray-500 dark:text-gray-400 mb-2">No orders found</p>
                  <p className="text-gray-400 dark:text-gray-500">Start processing orders to see them here</p>
                </div>
              ) : (
                <div className="flex flex-nowrap gap-6 overflow-x-auto scrollbar-hide pb-4">
                  {[...orders].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).map((order, index) => (
                    <div
                      key={order._id}
                      className="group border border-gray-200/50 dark:border-gray-600/50 rounded-xl p-6 bg-linear-to-r from-white to-gray-50/50 dark:from-gray-700/50 dark:to-gray-600/50 hover:shadow-lg transition-all duration-300 transform hover:scale-102"
                      style={{ animationDelay: `${index * 100}ms` }}
                    >
                      <div className="flex justify-between items-start mb-6">
                        <div className="flex items-center space-x-4">
                          <div>
                            <h3 className="text-sm font-bold text-gray-900 dark:text-white">
                              Order #{order._id.slice(-8)}
                              {/* for small screen status */}
                              <span className={`sm:hidden px-2 py-0.2 sm:px-4 sm:py-2 rounded-full text-xs m-9.5 sm:text-sm font-semibold ${
                                // order.status === 'completed' ? 'bg-linear-to-r from-green-500 to-emerald-600 text-white' :
                                'bg-linear-to-r from-green-500 to-emerald-600 text-white'
                                // order.status === 'pending' ? 'bg-linear-to-r from-yellow-500 to-orange-600 text-white' :
                                // 'bg-linear-to-r from-red-500 to-pink-600 text-white'
                                } shadow-lg gap-3`}>
                                {/* {order.status} */}
                              </span>
                            </h3>
                            <p className="text-sm text-gray-600 dark:text-gray-300 flex items-center space-x-2">
                              <span>{new Date(order.createdAt).toLocaleDateString()}</span>
                              <span>•</span>
                              <span>{new Date(order.createdAt).toLocaleTimeString()}</span>
                            </p>
                          </div>
                        </div>
                        <div className="hidden sm:flex items-center space-x-3">
                          <span className={`sm:px-2 sm:py-2 rounded-full text-xs sm:text-sm font-semibold ${
                            // order.status === 'completed' ? 'bg-linear-to-r from-green-500 to-emerald-600 text-white' :
                            'bg-linear-to-r from-green-500 to-emerald-600 text-white'
                            // order.status === 'pending' ? 'bg-linear-to-r from-yellow-500 to-orange-600 text-white' :
                            // 'bg-linear-to-r from-red-500 to-pink-600 text-white'
                          } shadow-lg`}>
                            {/* {order.status} */}
                          </span>
                        </div>
                      </div>

                      {/* Status for small screens */}
                      {/* <div className="flex justify-center mb-6 sm:hidden">
                        <span className={`hidden px-2 py-2 sm:px-4 sm:py-2 rounded-full text-xs sm:text-sm font-semibold ${
                          order.status === 'completed' ? 'bg-linear-to-r from-green-500 to-emerald-600 text-white' :
                          'bg-linear-to-r from-green-500 to-emerald-600 text-white'
                          order.status === 'pending' ? 'bg-linear-to-r from-yellow-500 to-orange-600 text-white' :
                          'bg-linear-to-r from-red-500 to-pink-600 text-white'
                        } shadow-lg`}>
                          {order.status}
                        </span>
                      </div> */}

                      {/* Customer Information */}
                      <div className="mb-6">
                        <div className="bg-white/50 dark:bg-gray-600/50 rounded-lg p-4">
                          <button
                            onClick={() => toggleCustomerInfoExpansion(order._id)}
                            className="w-full flex items-center justify-between font-bold text-gray-900 dark:text-white mb-4 hover:text-purple-600 dark:hover:text-purple-400 transition-colors"
                          >
                            <div className="flex items-center space-x-2">
                              <Users className="h-5 w-5 text-blue-500" />
                              <span>Customer Information</span>
                            </div>
                            <svg
                              className={`w-5 h-5 transition-transform ${expandedCustomerInfo.has(order._id) ? 'rotate-180' : ''}`}
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                            </svg>
                          </button>
                          {expandedCustomerInfo.has(order._id) && (
                            <div className="space-y-2 text-sm animate-fade-in">
                              <p className="flex justify-between">
                                <span className="text-gray-600 dark:text-gray-300">Name:</span>
                                <span className="font-medium text-gray-900 dark:text-white">{order.customerName}</span>
                              </p>
                              <p className="flex justify-between">
                                <span className="text-gray-600 dark:text-gray-300">Phone:</span>
                                <span className="font-medium text-gray-900 dark:text-white">{order.customerPhone}</span>
                              </p>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Order Summary */}
                      <div className="mb-6">
                        <div className="bg-white/50 dark:bg-gray-600/50 rounded-lg p-4">
                          <button
                            onClick={() => toggleOrderSummaryExpansion(order._id)}
                            className="w-full flex items-center justify-between font-bold text-gray-900 dark:text-white mb-4 hover:text-purple-600 dark:hover:text-purple-400 transition-colors"
                          >
                            <div className="flex items-center space-x-2">
                              <BarChart3 className="h-5 w-5 text-green-500" />
                              <span>Order Summary</span>
                            </div>
                            <svg
                              className={`w-5 h-5 transition-transform ${expandedOrderSummary.has(order._id) ? 'rotate-180' : ''}`}
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                            </svg>
                          </button>
                          {expandedOrderSummary.has(order._id) && (
                            <div className="space-y-2 text-sm animate-fade-in">
                              <p className="flex justify-between">
                                <span className="text-gray-600 dark:text-gray-300">Total Items:</span>
                                <span className="font-medium text-gray-900 dark:text-white">{order.items.reduce((sum, item) => sum + item.quantity, 0)}</span>
                              </p>
                              <p className="flex justify-between">
                                <span className="text-gray-600 dark:text-gray-300">Total Amount:</span>
                                <span className="font-bold text-2xl text-green-600 dark:text-green-400">${order.totalAmount.toFixed(2)}</span>
                              </p>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Products Details */}
                      <div className="bg-white/50 dark:bg-gray-600/50 rounded-lg p-4">
                        <button
                          onClick={() => toggleOrderExpansion(order._id)}
                          className="w-full flex items-center justify-between font-bold text-gray-900 dark:text-white mb-4 hover:text-purple-600 dark:hover:text-purple-400 transition-colors"
                        >
                          <div className="flex items-center space-x-2">
                            <Package className="h-5 w-5 text-purple-500" />
                            <span>Product Details</span>
                          </div>
                          <svg
                            className={`w-5 h-5 transition-transform ${expandedOrders.has(order._id) ? 'rotate-180' : ''}`}
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                          </svg>
                        </button>
                        {expandedOrders.has(order._id) && (
                          <div className="space-y-3 animate-fade-in">
                            {order.items.map((item, itemIndex) => (
                              <div key={itemIndex} className="flex items-center justify-between bg-white dark:bg-gray-500 p-4 rounded-lg border border-gray-200/50 dark:border-gray-400/50">
                                <div className="flex items-center space-x-4">
                                  {item.image && (
                                    <img
                                      src={`http://localhost:5000/${item.image}`}
                                      alt={item.productName}
                                      className="w-16 h-16 object-cover rounded-lg shadow-md"
                                    />
                                  )}
                                  <div>
                                    <h5 className="font-bold text-gray-900 dark:text-white text-lg">{item.productName}</h5>
                                    <div className="text-sm text-gray-600 dark:text-gray-300 space-y-1">
                                      <p>ID: {item.productId}</p>
                                      <p>Category: {item.category}</p>
                                      <p>Supplier: {item.supplier}</p>
                                    </div>
                                  </div>
                                </div>
                                <div className="text-right">
                                  <p className="text-2xl font-bold text-gray-900 dark:text-white">Qty: {item.quantity}</p>
                                  <p className="text-sm text-gray-600 dark:text-gray-300">${item.price} each</p>
                                  <p className="text-xl font-bold text-green-600 dark:text-green-400">${(item.price * item.quantity).toFixed(2)}</p>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default ProfilePage;
