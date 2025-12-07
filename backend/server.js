require("dotenv").config();
const express = require("express");
const cors = require("cors");
const bodyParser = require("body-parser");
const db = require("./db");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Initialize database on server start
const initializeDatabase = () => {
  db.serialize(() => {
    // Create products table
    db.run(`
      CREATE TABLE IF NOT EXISTS products (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        category TEXT NOT NULL,
        short_desc TEXT,
        long_desc TEXT,
        price DECIMAL(10, 2) NOT NULL,
        image_url TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Create enquiries table
    db.run(`
      CREATE TABLE IF NOT EXISTS enquiries (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        product_id INTEGER NOT NULL,
        name TEXT NOT NULL,
        email TEXT NOT NULL,
        phone TEXT,
        message TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (product_id) REFERENCES products(id)
      )
    `);

    // Seed sample data if table is empty
    db.get("SELECT COUNT(*) as count FROM products", (err, row) => {
      if (err) {
        console.error("Error checking products:", err);
        return;
      }

      if (row.count === 0) {
        const products = [
          [
            "Wireless Headphones",
            "Electronics",
            "Premium sound quality headphones",
            "Experience crystal-clear audio with active noise cancellation and 30-hour battery life. Perfect for music lovers and professionals.",
            12999,
            "https://shop.zebronics.com/cdn/shop/files/Zeb-Duke-pic-1.jpg?v=1710569970&width=1200",
          ],
          [
            "USB-C Hub",
            "Electronics",
            "Multi-port USB-C hub for laptops",
            "Connect multiple devices with this 7-in-1 USB-C hub. Features HDMI, USB 3.0, SD card reader, and 100W power delivery.",
            4999,
            "https://m.media-amazon.com/images/I/51AXDxd3RqL.jpg",
          ],
          [
            "Mechanical Keyboard",
            "Electronics",
            "RGB mechanical keyboard with custom switches",
            "Gaming-grade mechanical keyboard with RGB lighting, customizable switches, and premium aluminum frame.",
            15999,
            "https://m.media-amazon.com/images/I/61P7MvyRbUL.jpg",
          ],
          [
            "4K Webcam",
            "Electronics",
            "Ultra HD webcam for streaming and video calls",
            "4K resolution with auto-focus, wide-angle lens, and built-in microphone. Perfect for content creators and professionals.",
            9999,
            "https://m.media-amazon.com/images/I/61WQr6U3mwL.jpg",
          ],
          [
            "Portable SSD",
            "Storage",
            "1TB portable solid-state drive",
            "Fast portable SSD with 1050MB/s read speed, compact design, and durable aluminum shell. Great for on-the-go professionals.",
            8999,
            "https://m.media-amazon.com/images/I/71bBCTIvIIL.jpg",
          ],
          [
            "Laptop Stand",
            "Accessories",
            "Ergonomic aluminum laptop stand",
            "Adjustable laptop stand made from premium aluminum. Improves posture and reduces neck strain during long work sessions.",
            3999,
            "https://deq64r0ss2hgl.cloudfront.net/images/product/laptop-stand-96949611553662.jpg",
          ],
          [
            "Wireless Mouse",
            "Electronics",
            "Precision wireless mouse with silent clicking",
            "Ergonomic wireless mouse with 2.4GHz connection, silent click technology, and 18-month battery life.",
            3499,
            "https://m.media-amazon.com/images/I/51KmxQjXBlL.jpg",
          ],
          [
            "Monitor Light Bar",
            "Accessories",
            "Innovative screen light bar",
            "Auto-dimming light bar that reduces eye strain and improves screen visibility. USB powered and easy to install.",
            6999,
            "https://static.wixstatic.com/media/8ce1e2_58c14a31b34d42afa53f5485ef235494~mv2.png/v1/fill/w_980,h_980,al_c,q_90,usm_0.66_1.00_0.01,enc_avif,quality_auto/8ce1e2_58c14a31b34d42afa53f5485ef235494~mv2.png",
          ],
          [
            "Phone Stand",
            "Accessories",
            "Adjustable phone and tablet stand",
            "Universal phone and tablet stand with adjustable angles. Perfect for video calls, streaming, and content creation.",
            1999,
            "https://www.portronics.com/cdn/shop/products/Modesk-1.jpg?v=1647446052",
          ],
          [
            "USB Cable Set",
            "Accessories",
            "Premium braided cable set (5-pack)",
            "Durable braided cables in USB-A, USB-C, and Lightning variants. Great for charging and data transfer with lifetime warranty.",
            2499,
            "https://m.media-amazon.com/images/I/614bAingvVL.jpg",
          ],
        ];

        const stmt = db.prepare(
          "INSERT INTO products (name, category, short_desc, long_desc, price, image_url) VALUES (?, ?, ?, ?, ?, ?)"
        );
        products.forEach((product) => {
          stmt.run(product);
        });
        stmt.finalize();
        console.log("Sample products inserted successfully");
      }
    });
  });
};

initializeDatabase();

// Validation functions
const validateEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

const validatePhone = (phone) => {
  if (!phone) return true; // Phone is optional
  const phoneRegex = /^[\d\s\-\+\(\)]{7,}$/;
  return phoneRegex.test(phone);
};

// Routes

// GET /api/products - Get all products with search and filter
app.get("/api/products", (req, res) => {
  try {
    const { search = "", category = "" } = req.query;
    let query = "SELECT * FROM products WHERE 1=1";
    const params = [];

    if (search) {
      query += " AND (name LIKE ? OR short_desc LIKE ?)";
      params.push(`%${search}%`, `%${search}%`);
    }

    if (category) {
      query += " AND category = ?";
      params.push(category);
    }

    query += " ORDER BY created_at DESC";

    db.all(query, params, (err, rows) => {
      if (err) {
        console.error("Database error:", err);
        return res.status(500).json({ error: "Failed to fetch products" });
      }
      res.json(rows || []);
    });
  } catch (error) {
    console.error("Error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// GET /api/products/:id - Get product details
app.get("/api/products/:id", (req, res) => {
  try {
    const { id } = req.params;

    if (!id || isNaN(id)) {
      return res.status(400).json({ error: "Invalid product ID" });
    }

    db.get("SELECT * FROM products WHERE id = ?", [id], (err, row) => {
      if (err) {
        console.error("Database error:", err);
        return res.status(500).json({ error: "Failed to fetch product" });
      }

      if (!row) {
        return res.status(404).json({ error: "Product not found" });
      }

      res.json(row);
    });
  } catch (error) {
    console.error("Error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// POST /api/enquiries - Create an enquiry
app.post("/api/enquiries", (req, res) => {
  try {
    const { product_id, name, email, phone, message } = req.body;

    // Validation
    const errors = [];

    if (!product_id || isNaN(product_id)) {
      errors.push("Valid product ID is required");
    }

    if (!name || typeof name !== "string" || name.trim().length === 0) {
      errors.push("Name is required");
    }

    if (!email || !validateEmail(email)) {
      errors.push("Valid email is required");
    }

    if (phone && !validatePhone(phone)) {
      errors.push("Invalid phone number format");
    }

    if (
      !message ||
      typeof message !== "string" ||
      message.trim().length === 0
    ) {
      errors.push("Message is required");
    }

    if (errors.length > 0) {
      return res.status(400).json({ errors });
    }

    // Check if product exists
    db.get(
      "SELECT id FROM products WHERE id = ?",
      [product_id],
      (err, product) => {
        if (err) {
          console.error("Database error:", err);
          return res.status(500).json({ error: "Failed to create enquiry" });
        }

        if (!product) {
          return res.status(404).json({ error: "Product not found" });
        }

        // Insert enquiry
        db.run(
          "INSERT INTO enquiries (product_id, name, email, phone, message) VALUES (?, ?, ?, ?, ?)",
          [
            product_id,
            name.trim(),
            email.trim(),
            phone ? phone.trim() : null,
            message.trim(),
          ],
          function (err) {
            if (err) {
              console.error("Database error:", err);
              return res
                .status(500)
                .json({ error: "Failed to create enquiry" });
            }

            res.status(201).json({
              id: this.lastID,
              product_id,
              name,
              email,
              phone: phone || null,
              message,
              created_at: new Date().toISOString(),
            });
          }
        );
      }
    );
  } catch (error) {
    console.error("Error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// GET /api/enquiries - Get all enquiries (for admin)
app.get("/api/enquiries", (req, res) => {
  try {
    const query = `
      SELECT 
        e.id, 
        e.product_id, 
        e.name, 
        e.email, 
        e.phone, 
        e.message, 
        e.created_at,
        p.name as product_name
      FROM enquiries e
      LEFT JOIN products p ON e.product_id = p.id
      ORDER BY e.created_at DESC
    `;

    db.all(query, (err, rows) => {
      if (err) {
        console.error("Database error:", err);
        return res.status(500).json({ error: "Failed to fetch enquiries" });
      }
      res.json(rows || []);
    });
  } catch (error) {
    console.error("Error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Health check endpoint
app.get("/api/health", (req, res) => {
  res.json({ status: "Server is running" });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error("Unhandled error:", err);
  res.status(500).json({ error: "Internal server error" });
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

// Graceful shutdown
process.on("SIGINT", () => {
  console.log("Shutting down gracefully...");
  db.close((err) => {
    if (err) console.error("Error closing database:", err);
    process.exit(0);
  });
});
