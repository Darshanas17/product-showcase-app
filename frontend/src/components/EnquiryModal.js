import React, { useState } from "react";
import axios from "axios";

const API_BASE_URL =
  process.env.REACT_APP_API_URL || "http://localhost:5000/api";

function EnquiryModal({ productId, productName, onClose, onSubmit }) {
  const [formData, setFormData] = useState({
    product_id: productId,
    name: "",
    email: "",
    phone: "",
    message: "",
  });

  const [errors, setErrors] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const validateEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const validatePhone = (phone) => {
    if (!phone) return true; // Phone is optional
    const phoneRegex = /^[\d\s\-\+\(\)]{7,}$/;
    return phoneRegex.test(phone);
  };

  const validateForm = () => {
    const newErrors = [];

    if (!formData.name || formData.name.trim().length === 0) {
      newErrors.push("Name is required");
    }

    if (!formData.email) {
      newErrors.push("Email is required");
    } else if (!validateEmail(formData.email)) {
      newErrors.push("Please enter a valid email address");
    }

    if (formData.phone && !validatePhone(formData.phone)) {
      newErrors.push("Please enter a valid phone number (at least 7 digits)");
    }

    if (!formData.message || formData.message.trim().length === 0) {
      newErrors.push("Message is required");
    }

    setErrors(newErrors);
    return newErrors.length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    if (errors.length > 0) {
      setErrors([]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setSubmitting(true);
    try {
      await axios.post(`${API_BASE_URL}/enquiries`, formData);
      setSubmitted(true);

      // Close modal after 2 seconds
      setTimeout(() => {
        onClose();
      }, 2000);
    } catch (err) {
      console.error("Error submitting enquiry:", err);
      if (err.response?.data?.errors) {
        setErrors(err.response.data.errors);
      } else {
        setErrors(["Failed to submit enquiry. Please try again."]);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Enquire About: {productName}</h2>
          <button
            className="modal-close"
            onClick={onClose}
            aria-label="Close enquiry modal"
          >
            ×
          </button>
        </div>

        <div className="modal-body">
          {submitted ? (
            <div className="success-message">
              <strong>Thank you!</strong> Your enquiry has been submitted
              successfully. We'll get back to you soon.
            </div>
          ) : (
            <>
              {errors.length > 0 && (
                <div className="form-errors">
                  <ul>
                    {errors.map((error, index) => (
                      <li key={index}>{error}</li>
                    ))}
                  </ul>
                </div>
              )}

              <form onSubmit={handleSubmit}>
                <div className="form-group">
                  <label htmlFor="name">
                    Name <span className="required">*</span>
                  </label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="Your full name"
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="email">
                    Email <span className="required">*</span>
                  </label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="your.email@example.com"
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="phone">Phone (Optional)</label>
                  <input
                    type="tel"
                    id="phone"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="Your phone number"
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="message">
                    Message <span className="required">*</span>
                  </label>
                  <textarea
                    id="message"
                    name="message"
                    value={formData.message}
                    onChange={handleChange}
                    placeholder="Tell us about your inquiry..."
                    required
                  />
                </div>

                <button
                  type="submit"
                  className="submit-btn"
                  disabled={submitting}
                  aria-label="Submit enquiry"
                >
                  {submitting ? "Submitting..." : "Submit Enquiry"}
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default EnquiryModal;
