import axios from 'axios';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method Not Allowed' });
  }

  const SHOP = process.env.SHOP;
  const SHOPIFY_ACCESS_TOKEN = process.env.SHOPIFY_ACCESS_TOKEN;

  const product = req.body;
  const variantId = product?.variants?.[0]?.id;

  if (!variantId) {
    return res.status(400).json({ error: 'Variant ID not found' });
  }

  const generatedSKU = `SKU-${Date.now()}`;

  try {
    const url = `https://${SHOP}/admin/api/2023-07/variants/${variantId}.json`;

    await axios.put(
      url,
      {
        variant: {
          id: variantId,
          sku: generatedSKU,
        },
      },
      {
        headers: {
          'X-Shopify-Access-Token': SHOPIFY_ACCESS_TOKEN,
          'Content-Type': 'application/json',
        },
      }
    );

    return res.status(200).json({ message: 'SKU updated successfully', sku: generatedSKU });
  } catch (error) {
    console.error(error.response?.data || error.message);
    return res.status(500).json({ error: 'Failed to update SKU' });
  }
}
