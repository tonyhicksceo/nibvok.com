# Rently Frontend — Turo-Style P2P Vehicle Rental Marketplace

**Author:** Ryder ⚙️ (FOUNDRY)  
**Date:** 2026-10-18  
**Status:** PLAN  
**Reference:** Turo.com UX patterns  
**Backend API:** `workspace/rently/backend/` (port 8000, Stripe-gated)

---

## Architecture

Single-page application (SPA) — vanilla HTML/CSS/JS, no framework. Same pattern as the Business Suite. Served from `workspace/rently/frontend/`.

**Stack:**
- **Tailwind CSS** (CDN) — utility-first styling
- **Leaflet.js** (CDN) — map component for vehicle browse
- **Flatpickr** (CDN) — date range picker
- **Stripe.js** (CDN) — payment redirect
- Inline JS — API calls, state management, routing

---

## Pages / Views

### 1. Home Page (Hero Search)
```
┌──────────────────────────────────────────────────┐
│  Logo                              [Sign In] [Host] │
│                                                       │
│  ┌────── RENTLY ──────────────────────────────┐      │
│  │  Hit the road. Book a car nearby.          │      │
│  │                                            │      │
│  │  [📍 Los Angeles, CA]  [📅 Feb 14 – Feb 17]│      │
│  │  [🔍 Search vehicles]                      │      │
│  └────────────────────────────────────────────┘      │
│                                                       │
│  [How it works: 1. Search → 2. Book → 3. Unlock]     │
│  [Popular locations near you...]                      │
└──────────────────────────────────────────────────┘
```
- Full-screen hero with background image/gradient
- Search bar: location input (autocomplete) + date range picker + Search CTA
- "How it works" step cards
- Popular locations / featured vehicles section

### 2. Search Results Page (Map + List)
```
┌─────────────────────────┬──────────────────────────┐
│  ← Back    Filters [▼]  │                          │
│                         │                          │
│  [Sort: Recommended ▼]  │     [MAP VIEW]           │
│  342 cars available     │                          │
│                         │   ┌─────────────────┐    │
│  ┌─────────────────┐    │   │ /$$$$$$$$$$$$$$\ |    │
│  │ 📷 📷 📷        │    │   │ Leaflet map     │    │
│  │ Toyota Camry    │    │   │ with vehicle     │    │
│  │ 2022 · Sedan    │    │   │ markers showing  │    │
│  │ ★ 4.8 (203 trips)│   │   │ fuzzy locations  │    │
│  │ $45/day         │    │   │ └────────────────┘    │
│  │ ┌──────────────┐│    │                          │
│  │ │ View details ││    │                          │
│  │ └──────────────┘│    │                          │
│  └─────────────────┘    │                          │
│                         │                          │
│  ┌─────────────────┐    │                          │
│  │ 📷 📷 📷        │    │                          │
│  │ Honda Civic     │    │                          │
│  │ 2023 · Sedan    │    │                          │
│  │ etc...          │    │                          │
│  └─────────────────┘    │                          │
└─────────────────────────┴──────────────────────────┘
```
- **Split layout:** left = vehicle list (scrollable cards), right = map
- **Vehicle card:** Photo carousel, make/model/year, daily rate, host rating + trip count, vehicle type badge
- **Map:** Leaflet markers at fuzzy locations (privacy-preserving) — clicking opens vehicle card
- **Filters panel (slide-out):** Price range slider, vehicle type, make/model, features, instant book toggle
- **Pagination:** Infinite scroll or load-more button

### 3. Vehicle Detail Page
```
┌──────────────────────────────────────────────────┐
│  ← Back to results                                │
│                                                    │
│  ┌── Photo Gallery ──────────────────────────┐     │
│  │  [📷][📷][📷][📷] [📷][📷][📷][📷]     │     │
│  └──────────────────────────────────────────┘     │
│                                                    │
│  Toyota Camry 2022                    $45/day      │
│  ★ 4.8 (203 trips) · Sedan · Los Angeles          │
│                                                    │
│  ┌── Booking Card ───────────────────────────┐     │
│  │  📅 Start: [Feb 14 10:00 AM]              │     │
│  │  📅 End:   [Feb 17 10:00 AM]              │     │
│  │  ─────────────────────────────────         │     │
│  │  $45 × 3 days                  $135.00     │     │
│  │  Service fee                    $15.00     │     │
│  │  ─────────────────────────────────         │     │
│  │  Total                          $150.00    │     │
│  │  ┌────────────────────────────────────┐    │     │
│  │  │ Book now — pay later              │    │     │
│  │  └────────────────────────────────────┘    │     │
│  │  Free cancellation within 24h             │     │
│  └──────────────────────────────────────────-┘     │
│                                                    │
│  About this vehicle                                │
│  ─────────────────────                             │
│  Description text from host...                     │
│                                                    │
│  Features: ☑ Bluetooth ☑ Backup camera             │
│            ☑ USB charger ☑ Heated seats            │
│                                                    │
│  ┌── Location ───────────────────────────────┐     │
│  │  📍  Located within 3 miles of Downtown   │     │
│  │  [Exact address shown after booking]      │     │
│  └──────────────────────────────────────────┘     │
│                                                    │
│  About the host: [Sarah M.] ★ 4.9 · Host since    │
│                   2024 · 15 vehicles               │
└──────────────────────────────────────────────────┘
```
- Photo gallery grid/lightbox
- Key info header: title, price, rating, type, location
- Booking sidebar (sticky) — date picker, price breakdown, Book CTA
- Description section
- Features/specs grid
- "Location hidden until booking" privacy notice
- Host profile card
- Reviews section

### 4. Checkout / Booking Confirmation
```
┌──────────────────────────────────────────────────┐
│  Confirm your booking                             │
│                                                    │
│  Toyota Camry 2022 · Feb 14–Feb 17 (3 days)       │
│                                                    │
│  Pricing:                                          │
│  $45 × 3 days                  $135.00             │
│  Service fee                    $15.00             │
│  ──────────────────────────────────                │
│  Total                          $150.00            │
│                                                    │
│  ┌── Pickup Location ────────────────────────┐     │
│  │  📍 Address will be revealed after        │     │
│  │     payment. Located in Downtown LA area. │     │
│  └──────────────────────────────────────────┘     │
│                                                    │
│  [Confirm & Pay — $150.00]                        │
│  ──────────────────────                            │
│  You won't be charged yet. Stripe Checkout opens.  │
└──────────────────────────────────────────────────┘
```
- Booking summary
- Location privacy notice
- Price breakdown
- "Confirm & Pay" → redirects to Stripe Checkout
- Post-payment: redirect to confirmation page with location reveal

### 5. Trip Confirmation (Post-Payment)
```
┌──────────────────────────────────────────────────┐
│  ✅ Booking confirmed!                             │
│                                                    │
│  Pickup location unlocked:                         │
│  📍 456 Oak Ave, Los Angeles, CA 90012             │
│  [Open in Maps] [Share trip details]               │
│                                                    │
│  Toyota Camry 2022 · Feb 14–Feb 17                 │
│  Confirmation #: RNT-7F3K2                        │
│                                                    │
│  Host: Sarah M. — [Message host]                   │
│  [View trip details] [Cancel booking]              │
└──────────────────────────────────────────────────┘
```
- Success state
- Revealed location (private address)
- Trip details
- "Message host" contact option
- "Cancel booking" with policy

---

## Components (Reusable)

| Component | Description |
|---|---|
| `Header` | Logo, nav (Sign In, Become a Host), mobile hamburger |
| `VehicleCard` | Photo carousel, info, price, rating, click → detail |
| `MapView` | Leaflet map with vehicle markers, click → popup card |
| `DatePicker` | Flatpickr range with time selection |
| `FilterPanel` | Slide-out drawer with all filter options |
| `PriceDisplay` | Format cents → $X.XX, per-day / total |
| `LocationPrivacy` | Badge/notice: "Address shown after booking" |
| `RatingStars` | Render star rating + count |
| `PhotoGallery` | Grid/lightbox for vehicle photos |
| `BookingCard` | Sticky sidebar for date selection + pricing + CTA |
| `StepIndicator` | Search → Book → Unlock flow steps |

---

## API Integration

| Endpoint | Method | Used By |
|---|---|---|
| `GET /vehicles/nearby?lat=&lng=&radius_meters=&limit=&offset=` | JSON | Search results page |
| `GET /vehicles/{id}/reveal` | Auth | Trip confirmation (post-payment) |
| `POST /bookings/checkout` | Auth | Checkout page → Stripe redirect |
| `POST /webhooks/stripe` | Stripe | Backend (booking confirmation) |
| `GET /health` | JSON | App health check |

---

## Build Order

1. **Home page** — hero search bar, location input, date picker, Search CTA
2. **Search results page** — split layout (list + map), vehicle cards, Leaflet integration
3. **Filter panel** — slide-out drawer with price/type/make/features
4. **Vehicle detail page** — photo gallery, booking sidebar, description, host info
5. **Checkout flow** — booking confirmation → Stripe redirect
6. **Confirmation page** — location reveal, trip details
7. **Responsive polish** — mobile-first, tablet breakpoints
8. **Auth integration** — sign-in/sign-up pages when Stripe keys land

---

## Key Differentiator: Pay-to-Reveal

Rently's moat vs Turo: **vehicle location is hidden until payment.**

**UX Pattern:**
1. Search results show vehicles on a map at **fuzzy locations** (randomly offset within the vehicle's radius)
2. Vehicle card shows **city/state only**, not the address
3. Vehicle detail page shows a privacy notice: *"📍 Located within X miles of Downtown — exact address shown after booking"*
4. Only after booking + payment (confirmed by Stripe webhook) is the **`GET /vehicles/{id}/reveal`** endpoint callable, returning the private address
5. Trip confirmation page displays the real address + maps link

**Backend enforcement:** `GET /vehicles/{id}/reveal` returns 403 unless the requesting user has a confirmed/active/completed booking for that vehicle.

---

## File Structure

```
frontend/
├── index.html          # Home page (hero search)
├── search.html         # Search results (list + map)
├── vehicle.html        # Vehicle detail
├── checkout.html       # Booking confirmation
├── confirmation.html   # Trip confirmed + location reveal
├── css/
│   └── style.css       # Custom styles beyond Tailwind
└── js/
    ├── app.js          # Shared state, API helper
    ├── search.js       # Search, map, filters
    ├── booking.js      # Booking flow
    └── auth.js         # Simple auth (X-User-ID header)
```

---

## Next Steps

1. ✅ Plan delivered
2. Build home page (hero search)
3. Build search results (list + map split)
4. Build vehicle detail page (booking card, privacy notice)
5. Build checkout → Stripe redirect
6. Build confirmation page (location reveal)
7. Crystal design review
8. Wire to live API when Stripe keys land