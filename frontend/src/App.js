import React, { useState, useEffect } from "react";
import axios from "axios";
import ProductList from "./components/ProductList";
import ProductDetailsModal from "./components/ProductDetailsModal";
import EnquiryModal from "./components/EnquiryModal";

const API_BASE_URL =
  process.env.REACT_APP_API_URL || "http://localhost:5000/api";

function App() {
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Search and Filter
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;

  // Modals
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showEnquiryModal, setShowEnquiryModal] = useState(false);

  // Fetch products on mount
  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async (search = "", category = "") => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (search) params.append("search", search);
      if (category) params.append("category", category);

      const response = await axios.get(
        `${API_BASE_URL}/products?${params.toString()}`
      );
      const productsData = response.data || [];
      setProducts(productsData);
      setFilteredProducts(productsData);
      setCurrentPage(1);

      // Extract unique categories
      const uniqueCategories = [
        ...new Set(productsData.map((p) => p.category)),
      ].sort();
      setCategories(uniqueCategories);
    } catch (err) {
      console.error("Error fetching products:", err);
      setError("Failed to load products. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    const value = e.target.value;
    setSearchTerm(value);
    setCurrentPage(1);
  };

  const handleCategoryChange = (e) => {
    const value = e.target.value;
    setSelectedCategory(value);
    setCurrentPage(1);
  };

  const handleFilter = async () => {
    await fetchProducts(searchTerm, selectedCategory);
  };

  const handleReset = async () => {
    setSearchTerm("");
    setSelectedCategory("");
    await fetchProducts("", "");
  };

  const handleProductClick = async (productId) => {
    try {
      const response = await axios.get(`${API_BASE_URL}/products/${productId}`);
      setSelectedProduct(response.data);
      setShowDetailsModal(true);
    } catch (err) {
      console.error("Error fetching product details:", err);
      setError("Failed to load product details.");
    }
  };

  const handleEnquireClick = () => {
    setShowDetailsModal(false);
    setShowEnquiryModal(true);
  };

  const handleEnquirySubmit = async (enquiryData) => {
    try {
      await axios.post(`${API_BASE_URL}/enquiries`, enquiryData);
      setShowEnquiryModal(false);
      setSelectedProduct(null);
    } catch (err) {
      console.error("Error submitting enquiry:", err);
      throw err;
    }
  };

  // Pagination logic
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedProducts = filteredProducts.slice(
    startIndex,
    startIndex + itemsPerPage
  );
  const totalPages = Math.ceil(filteredProducts.length / itemsPerPage);

  return (
    <div className="App">
      {/* Header */}
      <div className="header">
        <div className="container">
          <h1>Product Showcase & Enquiry</h1>
          <p>Discover our products and get in touch with us</p>
        </div>
      </div>

      <div className="container">
        {/* Error Message */}
        {error && (
          <div
            style={{
              backgroundColor: "#fee",
              color: "#c22",
              padding: "15px",
              borderRadius: "4px",
              marginBottom: "20px",
              border: "1px solid #fcc",
            }}
          >
            {error}
          </div>
        )}

        {/* Search and Filter Section */}
        <div className="search-filter-section">
          <input
            type="text"
            placeholder="Search products..."
            value={searchTerm}
            onChange={handleSearch}
            aria-label="Search products by name or description"
          />
          <select
            value={selectedCategory}
            onChange={handleCategoryChange}
            aria-label="Filter products by category"
          >
            <option value="">All Categories</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
          <button onClick={handleFilter} aria-label="Apply search and filter">
            Search
          </button>
          <button
            onClick={handleReset}
            style={{ backgroundColor: "#999" }}
            aria-label="Reset search and filter"
          >
            Reset
          </button>
        </div>

        {/* Product List */}
        {loading ? (
          <div className="loading">Loading products...</div>
        ) : filteredProducts.length === 0 ? (
          <div className="empty-state">
            <h3>No products found</h3>
            <p>Try adjusting your search or filter criteria.</p>
          </div>
        ) : (
          <>
            <ProductList
              products={paginatedProducts}
              onProductClick={handleProductClick}
            />

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="pagination">
                <button
                  onClick={() =>
                    setCurrentPage((prev) => Math.max(prev - 1, 1))
                  }
                  disabled={currentPage === 1}
                  aria-label="Previous page"
                >
                  ← Previous
                </button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                  (page) => (
                    <button
                      key={page}
                      onClick={() => setCurrentPage(page)}
                      className={currentPage === page ? "active" : ""}
                      aria-label={`Go to page ${page}`}
                      aria-current={currentPage === page ? "page" : undefined}
                    >
                      {page}
                    </button>
                  )
                )}
                <button
                  onClick={() =>
                    setCurrentPage((prev) => Math.min(prev + 1, totalPages))
                  }
                  disabled={currentPage === totalPages}
                  aria-label="Next page"
                >
                  Next →
                </button>
              </div>
            )}
          </>
        )}
      </div>

      {/* Product Details Modal */}
      {showDetailsModal && selectedProduct && (
        <ProductDetailsModal
          product={selectedProduct}
          onClose={() => setShowDetailsModal(false)}
          onEnquireClick={handleEnquireClick}
        />
      )}

      {/* Enquiry Modal */}
      {showEnquiryModal && selectedProduct && (
        <EnquiryModal
          productId={selectedProduct.id}
          productName={selectedProduct.name}
          onClose={() => setShowEnquiryModal(false)}
          onSubmit={handleEnquirySubmit}
        />
      )}
    </div>
  );
}

export default App;
