import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import './AdminProducts.css';

const AdminProducts = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    sale_price: '',
    category: '',
    gender: '',
    brand: '',
    stock_quantity: '',
    sizes: [],
    colors: [],
    is_active: true,
    image: null,
    is_featured: false,
  });

  useEffect(() => {
    fetchProducts();
    fetchCategories();
  }, []);

  // Refetch categories when form is shown to ensure they're available
  useEffect(() => {
    if (showAddForm && categories.length === 0) {
      fetchCategories();
    }
  }, [showAddForm]);

  const fetchProducts = async () => {
    try {
      console.log('Fetching products...');
      const response = await fetch('http://localhost:8000/api/products/');
      console.log('Response status:', response.status);
      console.log('Response headers:', Object.fromEntries(response.headers.entries()));
      
      if (response.ok) {
        const responseText = await response.text();
        console.log('Response text (first 500 chars):', responseText.substring(0, 500));
        
        let data;
        try {
          data = JSON.parse(responseText);
        } catch (parseError) {
          console.error('JSON parse error:', parseError);
          console.error('Response text:', responseText);
          toast.error('Invalid JSON response from server');
          setProducts([]);
          return;
        }
        
        // Ensure products is always an array
        const productsArray = Array.isArray(data) ? data : (data.results || []);
        console.log('Products fetched:', productsArray.length);
        // Debug: Log products with images
        productsArray.forEach(product => {
          if (product.primary_image) {
            console.log(`Product "${product.name}" has primary image:`, product.primary_image);
          }
        });
        setProducts(productsArray);
      } else {
        console.error('Response not ok:', response.status, response.statusText);
        toast.error('Failed to fetch products');
        setProducts([]); // Set empty array on error
      }
    } catch (error) {
      console.error('Error fetching products:', error);
      toast.error('Error fetching products');
      setProducts([]); // Set empty array on error
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const response = await fetch('http://localhost:8000/api/categories/');
      if (response.ok) {
        const data = await response.json();
        // Handle paginated response
        const categoriesArray = Array.isArray(data) ? data : (data.results || []);
        setCategories(categoriesArray);
      } else {
        console.error('Failed to fetch categories:', response.status);
        setCategories([]); // Set empty array on error
      }
    } catch (error) {
      console.error('Error fetching categories:', error);
      setCategories([]); // Set empty array on error
    }
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked, files } = e.target;
    
    if (type === 'checkbox') {
      setFormData(prev => ({
        ...prev,
        [name]: checked
      }));
    } else if (type === 'file') {
      setFormData(prev => ({
        ...prev,
        [name]: files[0] || null
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      price: '',
      sale_price: '',
      category: '',
      gender: '',
      brand: '',
      stock_quantity: '',
      sizes: [],
      colors: [],
      is_active: true,
      image: null,
      is_featured: false,
    });
    setEditingProduct(null);
    setShowAddForm(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    
    console.log('=== FORM SUBMISSION START ===');
    console.log('Form data before validation:', formData);
    
    try {
      // Validate required fields FIRST
      if (!formData.name || !formData.description || !formData.price || !formData.category || !formData.brand) {
        console.log('Validation failed - missing required fields:', {
          name: !!formData.name,
          description: !!formData.description,
          price: !!formData.price,
          category: !!formData.category,
          brand: !!formData.brand
        });
        toast.error('Please fill in all required fields');
        setSubmitting(false);
        return;
      }
      
      console.log('Validation passed - all required fields present');

      // Simplified approach - always use JSON for now
      const productData = {
        name: formData.name.trim(),
        description: formData.description.trim(),
        price: parseFloat(formData.price),
        category: parseInt(formData.category),
        brand: formData.brand.trim(),
        stock_quantity: parseInt(formData.stock_quantity) || 0,
        is_active: formData.is_active || true,
        is_featured: formData.is_featured || false
      };

      // Add optional fields only if they have values
      if (formData.sale_price && formData.sale_price.trim()) {
        productData.sale_price = parseFloat(formData.sale_price);
      }
      if (formData.gender && formData.gender.trim()) {
        productData.gender = formData.gender;
      }
      if (Array.isArray(formData.sizes) && formData.sizes.length > 0) {
        productData.sizes = formData.sizes;
      }
      if (Array.isArray(formData.colors) && formData.colors.length > 0) {
        productData.colors = formData.colors;
      }

      const headers = {
        'Content-Type': 'application/json',
      };
      
      const requestBody = JSON.stringify(productData);

      const url = editingProduct 
        ? `http://localhost:8000/api/products/${editingProduct.slug}/update/`
        : 'http://localhost:8000/api/products/create/';
      
      const method = editingProduct ? 'PUT' : 'POST';

      console.log('=== PRODUCT CREATION DEBUG ===');
      console.log('Form data:', formData);
      console.log('Product data to send:', productData);
      console.log('URL:', url);
      console.log('Method:', method);
      console.log('Headers:', headers);
      console.log('Request body (JSON):', requestBody);

      const response = await fetch(url, {
        method,
        headers,
        body: requestBody,
      });

      console.log('Response status:', response.status);
      console.log('Response headers:', Object.fromEntries(response.headers.entries()));
      
      if (response.ok) {
        const responseText = await response.text();
        console.log('Success response text:', responseText);
        
        let successData;
        try {
          successData = JSON.parse(responseText);
        } catch (parseError) {
          console.error('JSON parse error in success response:', parseError);
          console.error('Response text:', responseText);
          toast.error('Invalid JSON response from server');
          return;
        }
        
        console.log('Success response:', successData);
        toast.success(editingProduct ? 'Product updated successfully!' : 'Product added successfully!');
        resetForm();
        fetchProducts();
      } else {
        const responseText = await response.text();
        console.log('Error response text:', responseText);
        
        let errorData;
        try {
          errorData = JSON.parse(responseText);
        } catch (parseError) {
          console.error('JSON parse error in error response:', parseError);
          console.error('Response text:', responseText);
          toast.error('Server error - invalid response');
          return;
        }
        
        console.error('Product creation failed:', {
          status: response.status,
          error: errorData
        });
        toast.error(errorData.error || errorData.message || errorData.detail || 'Failed to save product');
      }
    } catch (error) {
      console.error('Network error:', error);
      toast.error('Network error: ' + error.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (product) => {
    setEditingProduct(product);
    setFormData({
      name: product.name || '',
      description: product.description || '',
      price: product.price || '',
      sale_price: product.sale_price || '',
      category: product.category?.id ? String(product.category.id) : '',
      gender: product.gender || '',
      brand: product.brand || '',
      stock_quantity: product.stock_quantity || '',
      sizes: product.sizes || [],
      colors: product.colors || [],
      is_active: product.is_active !== undefined ? product.is_active : true,
      image: null,
      is_featured: product.is_featured || false,
    });
    setShowAddForm(true);
  };

  const handleDelete = async (product) => {
    if (!window.confirm('Are you sure you want to delete this product?')) {
      return;
    }

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:8000/api/products/${product.slug}/delete/`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        toast.success('Product deleted successfully!');
        fetchProducts();
      } else {
        const errorData = await response.json();
        toast.error(errorData.error || errorData.message || 'Failed to delete product');
      }
    } catch (error) {
      console.error('Error deleting product:', error);
      toast.error('Error deleting product');
    }
  };



  if (loading) {
    return (
      <div className="admin-products">
        <div className="loading">Loading products...</div>
      </div>
    );
  }

  return (
    <div className="admin-products">
      <div className="products-header">
        <h2>Products Management</h2>
        <div className="header-buttons">
          <button 
            onClick={() => {
              resetForm();
              setShowAddForm(true);
            }}
            className="add-product-btn"
          >
            ➕ Add New Product
          </button>



        </div>
      </div>

      {showAddForm && (
        <div className="product-form-container">
          <div className="product-form">
            <div className="form-header">
              <h3>{editingProduct ? 'Edit Product' : 'Add New Product'}</h3>
              <button onClick={resetForm} className="close-btn">✕</button>
            </div>
            
            <form onSubmit={handleSubmit}>
              <div className="form-row">
                <div className="form-group">
                  <label>Product Name *</label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Brand *</label>
                  <input
                    type="text"
                    name="brand"
                    value={formData.brand}
                    onChange={handleInputChange}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Description *</label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  rows="4"
                  required
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Price *</label>
                  <input
                    type="number"
                    name="price"
                    value={formData.price}
                    onChange={handleInputChange}
                    step="0.01"
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Sale Price</label>
                  <input
                    type="number"
                    name="sale_price"
                    value={formData.sale_price}
                    onChange={handleInputChange}
                    step="0.01"
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Category *</label>
                  <select
                    name="category"
                    value={formData.category}
                    onChange={handleInputChange}
                    required
                  >
                    <option value="">Select Category</option>
                    {(Array.isArray(categories) ? categories : []).map(category => (
                      <option key={category.id} value={String(category.id)}>
                        {category.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label>Gender</label>
                  <select
                    name="gender"
                    value={formData.gender}
                    onChange={handleInputChange}
                  >
                    <option value="">Select Gender</option>
                    <option value="M">Men</option>
                    <option value="F">Women</option>
                    <option value="U">Unisex</option>
                  </select>
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Stock *</label>
                  <input
                    type="number"
                    name="stock_quantity"
                    value={formData.stock_quantity}
                    onChange={handleInputChange}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Product Image (Temporarily Disabled)</label>
                  <input
                    type="file"
                    name="image"
                    onChange={handleInputChange}
                    accept="image/*"
                    disabled
                    style={{ opacity: 0.5 }}
                  />
                  <small style={{ color: '#666' }}>Image upload temporarily disabled for debugging</small>
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Sizes (comma-separated)</label>
                  <input
                    type="text"
                    name="sizes"
                    value={Array.isArray(formData.sizes) ? formData.sizes.join(', ') : formData.sizes}
                    onChange={(e) => {
                      const sizesArray = e.target.value.split(',').map(size => size.trim()).filter(size => size);
                      setFormData(prev => ({ ...prev, sizes: sizesArray }));
                    }}
                    placeholder="XS, S, M, L, XL"
                  />
                </div>
                <div className="form-group">
                  <label>Colors (comma-separated)</label>
                  <input
                    type="text"
                    name="colors"
                    value={Array.isArray(formData.colors) ? formData.colors.join(', ') : formData.colors}
                    onChange={(e) => {
                      const colorsArray = e.target.value.split(',').map(color => color.trim()).filter(color => color);
                      setFormData(prev => ({ ...prev, colors: colorsArray }));
                    }}
                    placeholder="Red, Blue, Green"
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group checkbox-group">
                  <label>
                    <input
                      type="checkbox"
                      name="is_active"
                      checked={formData.is_active}
                      onChange={handleInputChange}
                    />
                    Active Product
                  </label>
                </div>
              </div>

              <div className="form-row">
                <div className="form-group checkbox-group">
                  <label>
                    <input
                      type="checkbox"
                      name="is_featured"
                      checked={formData.is_featured}
                      onChange={handleInputChange}
                    />
                    Featured Product
                  </label>
                </div>
              </div>

              <div className="form-actions">
                <button type="submit" className="save-btn" disabled={submitting}>
                  {submitting ? 'Saving...' : (editingProduct ? 'Update Product' : 'Add Product')}
                </button>
                <button type="button" onClick={resetForm} className="cancel-btn" disabled={submitting}>
                  Cancel
                </button>
                <button 
                  type="button" 
                  onClick={() => {
                    console.log('=== FORM DATA DEBUG ===');
                    console.log('Current form data:', formData);
                    console.log('Form data types:', {
                      name: typeof formData.name,
                      description: typeof formData.description,
                      price: typeof formData.price,
                      category: typeof formData.category,
                      brand: typeof formData.brand,
                      stock_quantity: typeof formData.stock_quantity,
                      is_active: typeof formData.is_active,
                      is_featured: typeof formData.is_featured,
                      image: typeof formData.image,
                      sizes: Array.isArray(formData.sizes),
                      colors: Array.isArray(formData.colors)
                    });
                  }} 
                  className="debug-btn"
                  style={{ backgroundColor: '#ff6b6b', color: 'white', padding: '8px 16px', border: 'none', borderRadius: '4px', marginLeft: '10px' }}
                >
                  Debug Form
                </button>
                <button 
                  type="button" 
                  onClick={async () => {
                    console.log('=== SIMPLE TEST ===');
                    try {
                      const testData = {
                        name: 'Test Product',
                        description: 'Test description',
                        price: '999.00',
                        category: 2,
                        brand: 'Test Brand',
                        stock_quantity: 10,
                        is_active: true,
                        is_featured: false
                      };
                      
                      console.log('Sending test data:', testData);
                      
                      const response = await fetch('http://localhost:8000/api/products/create/', {
                        method: 'POST',
                        headers: {
                          'Content-Type': 'application/json',
                        },
                        body: JSON.stringify(testData)
                      });
                      
                      console.log('Test response status:', response.status);
                      const responseText = await response.text();
                      console.log('Test response text:', responseText);
                      
                      if (response.ok) {
                        toast.success('Test product created successfully!');
                        fetchProducts(); // Refresh the product list
                      } else {
                        toast.error('Test failed: ' + responseText);
                      }
                    } catch (error) {
                      console.error('Test error:', error);
                      toast.error('Test error: ' + error.message);
                    }
                  }} 
                  className="test-btn"
                  style={{ backgroundColor: '#4CAF50', color: 'white', padding: '8px 16px', border: 'none', borderRadius: '4px', marginLeft: '10px' }}
                >
                  Test API
                </button>
                <button 
                  type="button" 
                  onClick={async () => {
                    console.log('=== FORM DATA TEST ===');
                    try {
                      // Use the current form data
                      const formDataToSend = {
                        name: formData.name.trim(),
                        description: formData.description.trim(),
                        price: formData.price,
                        category: parseInt(formData.category),
                        brand: formData.brand.trim(),
                        stock_quantity: parseInt(formData.stock_quantity) || 0,
                        is_active: formData.is_active || true,
                        is_featured: formData.is_featured || false
                      };
                      
                      console.log('Sending form data:', formDataToSend);
                      
                      const response = await fetch('http://localhost:8000/api/products/create/', {
                        method: 'POST',
                        headers: {
                          'Content-Type': 'application/json',
                        },
                        body: JSON.stringify(formDataToSend)
                      });
                      
                      console.log('Form test response status:', response.status);
                      const responseText = await response.text();
                      console.log('Form test response text:', responseText);
                      
                      if (response.ok) {
                        toast.success('Form data test successful!');
                        fetchProducts(); // Refresh the product list
                      } else {
                        toast.error('Form data test failed: ' + responseText);
                      }
                    } catch (error) {
                      console.error('Form data test error:', error);
                      toast.error('Form data test error: ' + error.message);
                    }
                  }} 
                  className="form-test-btn"
                  style={{ backgroundColor: '#FF9800', color: 'white', padding: '8px 16px', border: 'none', borderRadius: '4px', marginLeft: '10px' }}
                >
                  Test Form Data
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

            <div className="products-grid">
        {(Array.isArray(products) ? products : []).map((product) => (
          <div key={product.id} className="product-card">
            <div className="product-image">
              {product.primary_image ? (
                <img 
                  src={product.primary_image.image} 
                  alt={product.name}
                  onError={(e) => {
                    console.log('Image load error for:', product.name, 'URL:', product.primary_image.image);
                    e.target.style.display = 'none';
                    e.target.nextSibling.style.display = 'flex';
                  }}
                />
              ) : product.images && product.images.length > 0 ? (
                <img 
                  src={product.images[0].image} 
                  alt={product.name}
                  onError={(e) => {
                    console.log('Image load error for:', product.name, 'URL:', product.images[0].image);
                    e.target.style.display = 'none';
                    e.target.nextSibling.style.display = 'flex';
                  }}
                />
              ) : null}
              <div className="no-image" style={{ display: (product.primary_image || (product.images && product.images.length > 0)) ? 'none' : 'flex' }}>
                No Image
              </div>
            </div>
            <div className="product-info">
              <h4>{product.name}</h4>
              <p className="product-brand">{product.brand}</p>
              <div className="product-price">
                <span className="price">₹{product.price}</span>
                {product.sale_price && (
                  <span className="sale-price">₹{product.sale_price}</span>
                )}
              </div>
              <p className="product-stock">Stock: {product.stock_quantity}</p>
              {product.sizes && product.sizes.length > 0 && (
                <p className="product-sizes">Sizes: {Array.isArray(product.sizes) ? product.sizes.join(', ') : product.sizes}</p>
              )}
              {product.colors && product.colors.length > 0 && (
                <p className="product-colors">Colors: {Array.isArray(product.colors) ? product.colors.join(', ') : product.colors}</p>
              )}
              <div className="product-badges">
                {product.is_featured && <span className="badge featured">Featured</span>}
                {product.is_on_sale && <span className="badge sale">Sale</span>}
                {!product.is_active && <span className="badge inactive">Inactive</span>}
              </div>
            </div>
            <div className="product-actions">
              <button onClick={() => handleEdit(product)} className="edit-btn">
                ✏️ Edit
              </button>
              <button onClick={() => handleDelete(product)} className="delete-btn">
                🗑️ Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      {(Array.isArray(products) ? products : []).length === 0 && (
        <div className="no-products">
          <p>No products found. Add your first product!</p>
        </div>
      )}
    </div>
  );
};

export default AdminProducts;
