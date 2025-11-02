import React, { useState } from 'react';
import AdminProducts from './admin/AdminProducts';
import AdminOrders from './admin/AdminOrders';
import './AdminDashboard.css';

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('orders');

  return (
    <div className="admin-dashboard">
      <div className="admin-header">
        <h1>Fashion Factory Admin Dashboard</h1>
        <p>Manage your e-commerce store</p>
      </div>
      
      <div className="admin-container">
        <div className="admin-sidebar">
          <nav className="admin-nav">
            <button 
              className={`admin-nav-item ${activeTab === 'orders' ? 'active' : ''}`}
              onClick={() => setActiveTab('orders')}
            >
              📦 Orders Management
            </button>
            <button 
              className={`admin-nav-item ${activeTab === 'products' ? 'active' : ''}`}
              onClick={() => setActiveTab('products')}
            >
              🛍️ Products Management
            </button>
          </nav>
        </div>
        
        <div className="admin-content">
          {activeTab === 'orders' && <AdminOrders />}
          {activeTab === 'products' && <AdminProducts />}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
