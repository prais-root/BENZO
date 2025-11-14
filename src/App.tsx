import React from 'react';
import AppLayout from './components/Common/Layout';
import DashboardPage from './Views/DashboardPage';
import OrdersPage from './Views/OrdersPage';
import ProductsPage from './Views/ProductsPage';
import AnalyticsPage from './Views/AnalyticsPage';
import ProfilePage from './Views/ProfilePage';
import { Routes, Route, Navigate } from 'react-router-dom';

const App: React.FC = () => {
  return (
    <AppLayout>
      <Routes>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/orders" element={<OrdersPage />} />
        <Route path="/products" element={<ProductsPage />} />
        <Route path="/analytics" element={<AnalyticsPage />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </AppLayout>
  );
};

export default App;