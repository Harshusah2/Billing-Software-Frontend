import React, { createContext, useContext } from 'react';

const ApiContext = createContext();

export const useApi = () => {
  const context = useContext(ApiContext);
  if (!context) {
    throw new Error('useApi must be used within an ApiProvider');
  }
  return context;
};

export const ApiProvider = ({ children }) => {
  const BASE_URL = 'http://localhost:5000/api';

  const getAuthHeaders = () => {
    const token = localStorage.getItem('token');
    return {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    };
  };

  const apiRequest = async (url, options = {}) => {
    const response = await fetch(`${BASE_URL}${url}`, {
      headers: getAuthHeaders(),
      ...options,
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return response.json();
  };

  const login = async (email, password) => {
    const response = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });

    if (!response.ok) {
      throw new Error('Login failed');
    }

    return response.json();
  };

  const getProducts = () => apiRequest('/products');
  const createProduct = async (formData) => {
    const token = localStorage.getItem('token');
    const res = await fetch(`${BASE_URL}/products`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: formData,
    });
    return await res.json();
  };
  const updateProduct = async (id, formData) => {
    const token = localStorage.getItem('token');
    const res = await fetch(`${BASE_URL}/products/${id}`, {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: formData,
    });
    return await res.json();
  };
  const deleteProduct = (id) => apiRequest(`/products/${id}`, { method: 'DELETE' });

  const generateBarcode = (id) => apiRequest(`/products/${id}/generate-barcode`, { method: 'POST' });

  const getOrders = () => apiRequest('/orders');
  const createOrder = (orderData) => apiRequest('/orders', {
    method: 'POST',
    body: JSON.stringify(orderData),
  });
  const updateOrderStatus = (id, status) => apiRequest(`/orders/${id}/status`, {
    method: 'PUT',
    body: JSON.stringify({ status }),
  });
  const deleteOrder = (id) => apiRequest(`/orders/${id}`, { method: 'DELETE' });

  const value = {
    login,
    getProducts,
    createProduct,
    updateProduct,
    deleteProduct,
    generateBarcode,
    getOrders,
    createOrder,
    updateOrderStatus,
    deleteOrder,
  };

  return (
    <ApiContext.Provider value={value}>
      {children}
    </ApiContext.Provider>
  );
};
