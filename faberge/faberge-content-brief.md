# Faberge — Content Brief for Z.ai Redesign

## Overview
White-label product storefront at nibvok.com/faberge/. Three categories: Clothing, Beauty, Accessories. Target audience: creators, influencers, and small businesses who want to sell branded merchandise without inventory risk.

## Brand Voice
- Premium but accessible
- Minimalist, modern
- B2B wholesale (not consumer retail)
- Tone: clean, confident, straightforward

## Page Structure

### Hero Section
- Tag: "White Label Collection"
- Headline: "Faberge"
- Subtitle: "Premium white-label products in clothing, beauty, and accessories. Brand-ready inventory. Yours to sell."

### Category Grid (3 columns)
Each category card shows: icon, name, short description, product count.

### Product Grids (grouped by category)
Each product card: image placeholder, category tag, product name, one-line description, wholesale price, minimum order quantity.

### CTA Section
- Headline: "Brand It. Sell It. Scale It."
- Body: "All products are white-label ready. Add your logo, packaging, and brand identity. We handle sourcing and fulfillment."
- CTA: "Get Wholesale Pricing →" (mailto:data@nibvok.com)

## Products by Category

### Clothing (12 products)
| Product | Description | Wholesale | MOQ |
|---------|-------------|-----------|-----|
| Premium Cotton Tee | 280gsm ring-spun cotton. Unisex. 8 sizes. | $4.50 | 50 |
| Classic Hoodie | 400gsm fleece. Kangaroo pocket. 6 colors. | $12.00 | 50 |
| Structured Cap | Cotton twill. Pre-curved brim. Adjustable. | $3.80 | 100 |
| Performance Tee | Moisture-wicking polyester. Athletic fit. | $6.50 | 50 |
| Zip-Up Jacket | Lightweight nylon. 3 colors. Unisex. | $18.00 | 50 |
| Jogger Sweatpant | French terry. Elastic cuffs. 5 sizes. | $9.00 | 50 |
| Tank Top | 180gsm cotton. Racerback. 6 colors. | $3.50 | 100 |
| Crewneck Sweater | 300gsm cotton blend. 5 colors. | $14.00 | 50 |
| Denim Jacket | Classic 5-pocket. 2 washes. Unisex. | $28.00 | 25 |
| Button-Down Shirt | Oxford cotton. 4 colors. Slim fit. | $11.00 | 50 |
| Crop Top | 200gsm. 8 colors. Box fit. | $4.00 | 100 |
| Windbreaker | Packable nylon. 2 colors. Unisex. | $16.00 | 50 |

### Beauty (10 products)
| Product | Description | Wholesale | MOQ |
|---------|-------------|-----------|-----|
| Daily Moisturizer | Lightweight hyaluronic formula. 50ml. | $6.00 | 100 |
| Matte Lipstick | Long-wear. 12 shades. Creamy formula. | $3.20 | 200 |
| Vitamin C Serum | 15% Vitamin C + E. 30ml dropper. | $7.50 | 100 |
| Hair Oil Treatment | Argan & coconut oil blend. 100ml. | $5.00 | 100 |
| Face Mask Set | 5-pack sheet masks. Bamboo charcoal. | $4.50 | 200 |
| Eye Shadow Palette | 12 neutral shades. Matte/shimmer. | $8.00 | 100 |
| Lash & Brow Serum | Peptide formula. 5ml tube. | $6.50 | 200 |
| Body Butter | Shea & cocoa. 200ml jar. 3 scents. | $7.00 | 100 |
| Micellar Water | 200ml. Sensitive skin. No-rinse. | $4.00 | 200 |
| Nail Polish Set | 6 colors. Quick-dry. Vegan. | $5.50 | 150 |

### Accessories (8 products)
| Product | Description | Wholesale | MOQ |
|---------|-------------|-----------|-----|
| Tote Bag | Canvas. 2 sizes. 6 colors. Reinforced handles. | $5.50 | 100 |
| Minimalist Watch | Stainless steel. Quartz. 3 dial colors. | $18.00 | 50 |
| Leather Bracelet | Genuine leather. Adjustable. 5 colors. | $4.00 | 200 |
| UV Sunglasses | UV400 protection. 4 frame styles. | $6.50 | 100 |
| Beanie Hat | Acrylic knit. 8 colors. One size. | $3.50 | 100 |
| Phone Grip | Universal adhesive. 10 designs. | $2.00 | 250 |
| Scarf | Modal blend. 3 patterns. 70cm. | $6.00 | 100 |
| Crossbody Bag | Vegan leather. Adjustable strap. 4 colors. | $14.00 | 50 |

## Design Requirements
- Modern, premium e-commerce feel (think: Celine, Aesop, Maharam)
- Clean product grid with whitespace
- Mobile-first responsive
- Dark hero, light product grids (or whatever Z.ai recommends)
- Product images are placeholders — Z.ai can decide on image style (flat lay, model, product-only)
- **No shopping cart/checkout** — this is a wholesale catalog with "contact us" CTA

## Technical Notes
- Page lives at /faberge/index.html on the backend
- Static HTML (no JS framework)
- Ryder can provide nginx route and any backend wiring
- Content is in the HTML currently at frontend/faberge/index.html