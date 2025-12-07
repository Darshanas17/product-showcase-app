import React from "react";

function ProductList({ products, onProductClick }) {
  return (
    <div className="products-grid">
      {products.map((product) => (
        <div
          key={product.id}
          className="product-card"
          onClick={() => onProductClick(product.id)}
          role="button"
          tabIndex="0"
          onKeyPress={(e) => {
            if (e.key === "Enter") onProductClick(product.id);
          }}
        >
          <img
            src={product.image_url}
            alt={product.name}
            className="product-image"
          />
          <div className="product-content">
            <div className="product-category">{product.category}</div>
            <h3 className="product-name">{product.name}</h3>
            <p className="product-desc">{product.short_desc}</p>
            <div className="product-footer">
              <span className="product-price">
                ₹{parseFloat(product.price).toFixed(2)}
              </span>
              <button
                className="product-btn"
                aria-label={`View details for ${product.name}`}
              >
                View
              </button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export default ProductList;
