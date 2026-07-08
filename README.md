# Ornativa Luxury Jewellery Website

A static, minimalist luxury website for **Ornativa**, a Modern Maharani-inspired Indian jewellery brand.

## What is included

- Static HTML/CSS/JavaScript website
- Product catalogue loaded from `data/products.json`
- Search and filters for category, metal, gemstone, occasion, collection, and price range
- Download full catalogue as PDF
- Download filtered catalogue as PDF
- Original uploaded catalogue PDF stored in `downloads/Jewellery+Details.pdf`
- Generated brand and product image assets
- Flowise chatbot embed placeholder
- SEO metadata, Open Graph tags, product schema, and JewelryStore schema
- Dockerfile for local container testing
- GitHub Pages-ready structure

## Folder structure

```text
ornativa/
  index.html
  products.html
  about.html
  contact.html
  data/
    products.json
  assets/
    css/styles.css
    js/app.js
    images/logo.png
    images/hero.png
    images/products/*.png
  downloads/
    Jewellery+Details.pdf
  Dockerfile
  README.md
  robots.txt
  sitemap.xml
```

## Run locally

Do not open `index.html` directly from the file system because browser security may block loading `data/products.json`.

Use a local server instead:

```bash
cd ornativa
python -m http.server 8000
```

Then open:

```text
http://localhost:8000
```

## Run with Docker

```bash
cd ornativa
docker build -t ornativa-site .
docker run --rm -p 8080:80 ornativa-site
```

Then open:

```text
http://localhost:8080
```

## Deploy to GitHub Pages

1. Create a new GitHub repository.
2. Upload all files inside the `ornativa` folder.
3. Go to repository **Settings → Pages**.
4. Choose deployment from the `main` branch and root folder.
5. Update the canonical URL, sitemap URL, and Open Graph URLs in `index.html` and `sitemap.xml`.

## Add products in future

Edit `data/products.json` and add another object with the same fields:

```json
{
  "id": "NEW001",
  "name": "New Product Name",
  "category": "Ring",
  "collection": "Noor Heritage",
  "material": "18K Gold + Diamond",
  "metal": "18K Gold",
  "gemstone": "Diamond",
  "occasion": "Bridal",
  "weight": "5.0 g",
  "price": 100000,
  "priceDisplay": "₹1,00,000",
  "stock": "Available",
  "image": "assets/images/products/new-product-name.png",
  "description": "Short luxury product description."
}
```

Add the corresponding image file in:

```text
assets/images/products/
```

## Add Flowise chatbot

In `index.html`, find:

```html
<!-- FLOWISE EMBED PLACEHOLDER
```

Replace that block with your Flowise embed script.

Example structure:

```html
<script type="module">
  import Chatbot from "https://cdn.jsdelivr.net/npm/flowise-embed/dist/web.js"
  Chatbot.init({
    chatflowid: "YOUR_CHATFLOW_ID",
    apiHost: "YOUR_FLOWISE_API_HOST"
  })
</script>
```

For production, prefer the official Flowise embed widget rather than calling the prediction endpoint directly from frontend JavaScript.

## Future scalability notes

The website is static-first, but structured so it can later connect to:

- Shopify product APIs
- Amazon marketplace listings
- Razorpay, Stripe, PayPal, or other payment gateways
- Inventory systems
- CRM/contact form backends
- Automated PDF ingestion pipeline
- Flowise concierge assistant with product lookup



## Flowise chatbot

The Flowise Cloud embed snippet has been added to `index.html` before the closing `</body>` tag. Run with `py -m http.server 8000` and open `http://localhost:8000`. If the chat bubble does not appear, open Developer Tools > Console and check for script, network, or CORS errors.
