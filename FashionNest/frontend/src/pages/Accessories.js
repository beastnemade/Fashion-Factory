import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useSearchParams, Link } from 'react-router-dom';
import { getProducts, getCategories, getAccessoriesBrands } from '../redux/slices/productSlice';
import ProductCard from '../components/ProductCard';

const Accessories = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [filters, setFilters] = useState({
    category: searchParams.get('category') || '', // Will be set to accessories category
    gender: '', // Accessories can be for any gender
    brand: searchParams.get('brand') || '',
    search: searchParams.get('search') || '',
    ordering: searchParams.get('ordering') || '',
    sale: searchParams.get('sale') || '',
  });

  const dispatch = useDispatch();
  const { products = [], categories = [], brands = [], isLoading = false, isError = false, message = '' } = useSelector((state) => state.products);

  // Handle paginated response structure
  const categoriesArray = categories && categories.results ? categories.results : (Array.isArray(categories) ? categories : []);

  useEffect(() => {
    dispatch(getCategories());
    dispatch(getAccessoriesBrands());
  }, [dispatch]);

  useEffect(() => {
    if (categoriesArray && categoriesArray.length > 0) {
      // Find the accessories category - try multiple variations
      const accessoriesCategory = categoriesArray.find(cat => 
        cat && cat.name && cat.name.toLowerCase().includes('accessories') || 
        cat && cat.slug && cat.slug.toLowerCase().includes('accessories') ||
        cat && cat.name && cat.name.toLowerCase().includes('accessory') ||
        cat && cat.slug && cat.slug.toLowerCase().includes('accessory')
      );
      
      if (accessoriesCategory) {
        setFilters(prev => ({
          ...prev,
          category: accessoriesCategory.id.toString()
        }));
      } else {
        // If no accessories category found, show all products but indicate it's accessories
        console.log('No accessories category found. Available categories:', categoriesArray.map(c => c.name));
      }
    }
  }, [categoriesArray]);

  useEffect(() => {
    // Only fetch products if we have a valid accessories category
    if (filters.category) {
      dispatch(getProducts(filters));
    }
  }, [dispatch, filters]);

  useEffect(() => {
    // Update URL when filters change
    const params = new URLSearchParams();
    Object.keys(filters).forEach(key => {
      if (filters[key]) {
        params.set(key, filters[key]);
      }
    });
    setSearchParams(params);
  }, [filters, setSearchParams]);

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const handleSearch = (e) => {
    e.preventDefault();
    const searchValue = e.target.search.value;
    handleFilterChange('search', searchValue);
  };

  const clearFilters = () => {
    if (categoriesArray && categoriesArray.length > 0) {
      const accessoriesCategory = categoriesArray.find(cat => 
        cat && cat.name && cat.name.toLowerCase().includes('accessories') || 
        cat && cat.slug && cat.slug.toLowerCase().includes('accessories') ||
        cat && cat.name && cat.name.toLowerCase().includes('accessory') ||
        cat && cat.slug && cat.slug.toLowerCase().includes('accessory')
      );
      
      setFilters({
        category: accessoriesCategory ? accessoriesCategory.id.toString() : '',
        gender: '',
        brand: '',
        search: '',
        ordering: '',
        sale: '',
      });
    }
  };

  // Check if we're showing sale products
  const isShowingSaleProducts = filters.sale === 'true';

  // Check if accessories category exists
  const accessoriesCategory = categoriesArray ? categoriesArray.find(cat => 
    cat && cat.name && cat.name.toLowerCase().includes('accessories') || 
    cat && cat.slug && cat.slug.toLowerCase().includes('accessories') ||
    cat && cat.name && cat.name.toLowerCase().includes('accessory') ||
    cat && cat.slug && cat.slug.toLowerCase().includes('accessory')
  ) : null;

  if (isLoading) {
    return (
      <div className="container">
        <div className="loading">Loading accessories...</div>
      </div>
    );
  }

  // Show error if there is one
  if (isError) {
    return (
      <div className="container">
        <div className="page-header" style={{
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          marginBottom: '2rem'
        }}>
          <h1>Accessories Collection</h1>
          <p>Complete your look with our stylish accessories</p>
        </div>
        
        <div className="card text-center">
          <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>⚠️</div>
          <h3>Something went wrong</h3>
          <p style={{ color: '#dc3545' }}>
            {message}
          </p>
          <Link to="/products" className="btn btn-primary">
            Browse All Products
          </Link>
        </div>
      </div>
    );
  }

  // If no accessories category exists, show a message but still allow browsing
  if (!isLoading && categoriesArray && categoriesArray.length > 0 && !accessoriesCategory) {
    // Don't return early, just show a notice and continue with all products
    console.log('No accessories category found. Available categories:', categoriesArray.map(c => c.name));
  }

  return (
    <div className="container">
      {/* Page Header */}
      <div className="page-header" style={{
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        marginBottom: '2rem'
      }}>
        <h1>Accessories Collection</h1>
        <p>Complete your look with our stylish accessories - from bags and jewelry to watches and more</p>
      </div>

      {/* Sale Products Notice */}
      {isShowingSaleProducts && (
        <div style={{ 
          padding: '1rem', 
          backgroundColor: '#fff3cd', 
          borderRadius: '8px', 
          marginBottom: '2rem',
          border: '1px solid #ffeaa7',
          textAlign: 'center'
        }}>
          <p style={{ margin: 0, color: '#856404', fontWeight: '500' }}>
            🎉 Accessories on Sale! Complete your look with these amazing deals.
          </p>
        </div>
      )}

      {/* No Accessories Category Notice */}
      {!isLoading && categoriesArray && categoriesArray.length > 0 && !accessoriesCategory && (
        <div style={{ 
          padding: '1rem', 
          backgroundColor: '#fff3cd', 
          borderRadius: '8px', 
          marginBottom: '2rem',
          border: '1px solid #ffeaa7',
          textAlign: 'center'
        }}>
          <p style={{ margin: 0, color: '#856404', fontWeight: '500' }}>
             No accessories category found. Please contact admin to set up accessories category.
            Available categories: {categoriesArray.map(c => c.name).join(', ')}
          </p>
        </div>
      )}

      {/* Filters */}
      <div className="card" style={{ marginBottom: '2rem' }}>
        <h3>Filter Accessories</h3>
        
        {/* Search */}
        <form onSubmit={handleSearch} style={{ marginBottom: '1rem' }}>
          <div style={{ display: 'flex', gap: '10px' }}>
            <input
              type="text"
              name="search"
              placeholder="Search accessories..."
              className="form-control"
              defaultValue={filters.search}
            />
            <button type="submit" className="btn btn-primary">Search</button>
          </div>
        </form>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
          {/* Gender Filter */}
          <div className="form-group">
            <label className="form-label">Gender</label>
            <select
              className="form-control"
              value={filters.gender}
              onChange={(e) => handleFilterChange('gender', e.target.value)}
            >
              <option value="">All Genders</option>
              <option value="M">Men</option>
              <option value="F">Women</option>
              <option value="U">Unisex</option>
            </select>
          </div>

          {/* Brand Filter */}
          <div className="form-group">
            <label className="form-label">Brand</label>
            <select
              className="form-control"
              value={filters.brand}
              onChange={(e) => handleFilterChange('brand', e.target.value)}
            >
              <option value="">All Brands</option>
              {brands && brands.length > 0 && brands.map(brand => (
                <option key={brand} value={brand}>
                  {brand}
                </option>
              ))}
            </select>
          </div>

          {/* Sort Order */}
          <div className="form-group">
            <label className="form-label">Sort By</label>
            <select
              className="form-control"
              value={filters.ordering}
              onChange={(e) => handleFilterChange('ordering', e.target.value)}
            >
              <option value="">Default</option>
              <option value="price">Price: Low to High</option>
              <option value="-price">Price: High to Low</option>
              <option value="-created_at">Newest First</option>
              <option value="rating">Highest Rated</option>
            </select>
          </div>

          {/* Sale Filter */}
          <div className="form-group">
            <label className="form-label">Price</label>
            <select
              className="form-control"
              value={filters.sale}
              onChange={(e) => handleFilterChange('sale', e.target.value)}
            >
              <option value="">All Prices</option>
              <option value="true">On Sale Only</option>
            </select>
          </div>
        </div>

        <button onClick={clearFilters} className="btn btn-secondary" style={{ marginTop: '1rem' }}>
          Clear Filters
        </button>
      </div>



      {/* Products Grid */}
      {products && products.length > 0 ? (
        <>
          <div style={{ 
            display: 'flex', 
            justifyContent: 'space-between', 
            alignItems: 'center', 
            marginBottom: '1rem' 
          }}>
            <h3 style={{ margin: 0 }}>
              {isShowingSaleProducts ? 'Accessories on Sale' : 'All Accessories'}
            </h3>
            <span style={{ color: '#666' }}>
              {products.length} {products.length === 1 ? 'item' : 'items'} found
            </span>
          </div>
          

          
          <div className="product-grid">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </>
      ) : (
        <div className="card text-center">
          <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>👜</div>
          <h3>No accessories found</h3>
          <p>
            {!accessoriesCategory 
              ? "No accessories category is set up. Please contact admin to configure accessories."
              : isShowingSaleProducts 
                ? "No accessories are currently on sale. Check back later for amazing deals!" 
                : "No accessories match your current filters. Try adjusting your search terms or filters."
            }
          </p>
          <button onClick={clearFilters} className="btn btn-primary">
            View All Accessories
          </button>
        </div>
      )}


    </div>
  );
};

export default Accessories;
