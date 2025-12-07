const sqlite3 = require("sqlite3").verbose();
const path = require("path");

const db = new sqlite3.Database(path.join(__dirname, "app.db"));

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

  // Check if data already exists
  db.get("SELECT COUNT(*) as count FROM products", (err, row) => {
    if (err) {
      console.error("Error checking products:", err);
      return;
    }

    if (row.count === 0) {
      // Insert sample products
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
    } else {
      console.log("Database already contains data. Skipping seed.");
    }
  });
});

db.close();
