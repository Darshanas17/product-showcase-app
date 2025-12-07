import React from "react";

function ProductDetailsModal({ product, onClose, onEnquireClick }) {
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{product.name}</h2>
          <button
            className="modal-close"
            onClick={onClose}
            aria-label="Close product details modal"
          >
            ×
          </button>
        </div>

        <div className="modal-body">
          <div className="product-details-grid">
            <div>
              <img
                src={product.image_url}
                alt={product.name}
                className="product-details-image"
              />
            </div>

            <div className="product-details-info">
              <h3>Category</h3>
              <p>{product.category}</p>

              <h3>Price</h3>
              <p className="product-details-price">
                ₹{parseFloat(product.price).toFixed(2)}
              </p>

              <h3>Description</h3>
              <p>{product.long_desc || product.short_desc}</p>

              <button
                className="enquire-btn"
                onClick={onEnquireClick}
                aria-label={`Submit enquiry for ${product.name}`}
              >
                Enquire Now
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ProductDetailsModal;
