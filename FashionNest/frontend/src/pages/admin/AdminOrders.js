import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import './AdminOrders.css';

const AdminOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // all, pending, delivered

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:8000/api/orders/', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const data = await response.json();
        
        // Handle both paginated and non-paginated responses
        let ordersArray;
        if (Array.isArray(data)) {
          // Non-paginated response (admin users)
          ordersArray = data;
        } else if (data.results) {
          // Paginated response (regular users)
          ordersArray = data.results;
        } else {
          // Fallback
          ordersArray = [];
        }
        
        setOrders(ordersArray);
      } else {
        toast.error('Failed to fetch orders');
        setOrders([]); // Set empty array on error
      }
    } catch (error) {
      console.error('Error fetching orders:', error);
      toast.error('Error fetching orders');
      setOrders([]); // Set empty array on error
    } finally {
      setLoading(false);
    }
  };

  const markAsDelivered = async (orderId) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:8000/api/orders/${orderId}/mark-delivered/`, {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        toast.success('Order marked as delivered successfully!');
        fetchOrders(); // Refresh the orders list
      } else {
        const errorData = await response.json();
        toast.error(errorData.message || 'Failed to mark order as delivered');
      }
    } catch (error) {
      console.error('Error marking order as delivered:', error);
      toast.error('Error marking order as delivered');
    }
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      'pending': { text: 'Pending', class: 'status-pending' },
      'processing': { text: 'Processing', class: 'status-processing' },
      'shipped': { text: 'Shipped', class: 'status-shipped' },
      'delivered': { text: 'Delivered', class: 'status-delivered' },
      'cancelled': { text: 'Cancelled', class: 'status-cancelled' },
    };

    const config = statusConfig[status] || { text: status, class: 'status-pending' };
    return <span className={`status-badge ${config.class}`}>{config.text}</span>;
  };

  const filteredOrders = React.useMemo(() => {
    if (!Array.isArray(orders)) return [];
    
    if (filter === 'all') {
      return orders;
    }
    
    return orders.filter(order => order.status === filter);
  }, [orders, filter]);

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (loading) {
    return (
      <div className="admin-orders">
        <div className="loading">Loading orders...</div>
      </div>
    );
  }

  return (
    <div className="admin-orders">
      <div className="orders-header">
        <h2>Orders Management</h2>
        <div className="filter-controls">
          <div className="orders-count">
            <span>📊 Total Orders: {Array.isArray(orders) ? orders.length : 0}</span>
            <span>👥 From All Users</span>
            {filter !== 'all' && (
              <span>🔍 Showing: {filter} ({filteredOrders.length} orders)</span>
            )}
          </div>
          <select 
            value={filter} 
            onChange={(e) => setFilter(e.target.value)}
            className="filter-select"
          >
            <option value="all">All Orders</option>
            <option value="pending">Pending</option>
            <option value="processing">Processing</option>
            <option value="shipped">Shipped</option>
            <option value="delivered">Delivered</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>
      </div>

      <div className="orders-stats">
        <div className="stat-card">
          <h3>Total Orders</h3>
          <p>{Array.isArray(orders) ? orders.length : 0}</p>
        </div>
        <div className="stat-card">
          <h3>Unique Users</h3>
          <p>{Array.isArray(orders) ? new Set(orders.map(o => o.user_email)).size : 0}</p>
        </div>
        <div className="stat-card">
          <h3>Pending</h3>
          <p>{Array.isArray(orders) ? orders.filter(o => o.status === 'pending').length : 0}</p>
        </div>
        <div className="stat-card">
          <h3>Delivered</h3>
          <p>{Array.isArray(orders) ? orders.filter(o => o.status === 'delivered').length : 0}</p>
        </div>
      </div>

      <div className="orders-table-container">
        {filter !== 'all' && (
          <div className="filter-indicator">
            <span>📋 Showing {filter} orders ({filteredOrders.length} of {orders.length} total)</span>
          </div>
        )}
        <table className="orders-table">
          <thead>
            <tr>
              <th>Order ID</th>
              <th>Customer</th>
              <th>Items</th>
              <th>Total</th>
              <th>Status</th>
              <th>Date</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredOrders.map((order) => (
              <tr key={order.id}>
                <td>
                  <strong>{order.order_number}</strong>
                </td>
                <td>
                  <div className="customer-info">
                    <div>{order.user_name}</div>
                    <small>{order.user_email}</small>
                  </div>
                </td>
                <td>
                  <div className="items-info">
                    {order.items.map((item, index) => (
                      <div key={index} className="item">
                        {item.product_name} x {item.quantity}
                      </div>
                    ))}
                  </div>
                </td>
                <td>
                  <strong>₹{order.total_amount}</strong>
                </td>
                <td>
                  {getStatusBadge(order.status)}
                </td>
                <td>
                  {formatDate(order.created_at)}
                </td>
                <td>
                  {order.status !== 'delivered' && order.status !== 'cancelled' && (
                    <button
                      onClick={() => markAsDelivered(order.id)}
                      className="mark-delivered-btn"
                    >
                      Mark as Delivered
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {filteredOrders.length === 0 && (
        <div className="no-orders">
          <p>No {filter === 'all' ? '' : filter} orders found.</p>
          {filter !== 'all' && (
            <p>Try selecting a different filter or check back later.</p>
          )}
        </div>
      )}


    </div>
  );
};

export default AdminOrders;
