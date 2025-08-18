import express from "express";
import axios from "axios";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(express.json());

// SKU generator function
function generateSKU(productTitle, productId) {
  const prefix = productTitle.substring(0, 3).toUpperCase();
  const randomNum = Math.floor(1000 + Math.random() * 9000);
  return `${prefix}-${productId}-${randomNum}`;
}

// Webhook endpoint (products/create)
app.post("/webhooks/products/create", async (req, res) => {
  try {
    const product = req.body;
    const sku = generateSKU(product.title, product.id);

    // Update product variant with generated SKU
    await axios.put(
      `https://${process.env.SHOPIFY_STORE}/admin/api/2025-01/products/${product.id}.json`,
      {
        product: {
          id: product.id,
          variants: product.variants.map(v => ({
            id: v.id,
            sku: sku
          }))
        }
      },
      {
        headers: {
          "X-Shopify-Access-Token": process.env.SHOPIFY_TOKEN,
          "Content-Type": "application/json"
        }
      }
    );

    console.log(`✅ SKU generated: ${sku}`);
    res.status(200).send("SKU generated successfully");
  } catch (err) {
    console.error("❌ Error:", err.message);
    res.status(500).send("Error generating SKU");
  }
});

app.listen(3000, () => console.log("🚀 App running on port 3000"));
