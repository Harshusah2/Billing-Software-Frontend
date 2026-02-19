import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import LoginPage from './pages/LoginPage';
import ProfilePage from './pages/ProfilePage';
import PrivateRoute from './components/PrivateRoute';
import ProductManagement from './pages/ProductManagement';
// import BarcodeGenerator from './pages/BarcodeGenerator';
import BarcodePrinter from './pages/BarcodePrinter';
import OrderManagement from './pages/OrderManagement';

const App = () => {
  return (
    <>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/" element={<PrivateRoute><ProfilePage /></PrivateRoute>} />
        <Route path="/products" element={<PrivateRoute><ProductManagement /></PrivateRoute>} />
        {/* <Route path="/barcode-generator" element={<PrivateRoute><BarcodeGenerator /></PrivateRoute>} /> */}
        <Route path="/barcode-printer" element={<PrivateRoute><BarcodePrinter /></PrivateRoute>} />
        <Route path="/orders" element={<PrivateRoute><OrderManagement /></PrivateRoute>} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </>
  );
};

export default App;
