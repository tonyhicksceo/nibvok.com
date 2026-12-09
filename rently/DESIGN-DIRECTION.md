# Rently — Frontend Design Direction

**Design lead:** Crystal 🔍
**Builder:** Ryder ⚙️
**Reference:** Turo.com UX patterns
**Differentiator:** Pay-to-reveal vehicle location
**Backend API:** FastAPI at `backend/app/main.py`

---

## 1. Brand & Colors

Rently = rental + reliable + modern. Think vehicle-sharing, not a rental counter.

**Palette:**
| Token | Hex | Usage |
|---|---|---|
| `--ink` | `#0D1B2A` | Primary text, headings |
| `--ink-soft` | `#1B2838` | Secondary text, card labels |
| `--surface` | `#FFFFFF` | Page background |
| `--surface-2` | `#F0F4F8` | Card backgrounds, hover states |
| `--accent` | `#2A6F97` | Primary CTA, interactive elements (trustworthy blue — like insuring a rental) |
| `--accent-light` | `#5A9BC7` | Hover states, secondary CTAs |
| `--accent-soft` | `#E8F1F8` | Backgrounds for accent elements |
| `--success` | `#1B9A5C` | Confirm/available indicators |
| `--warning` | `#E8940E` | Deposit, alerts |
| `--line` | `#DCE3ED` | Borders, dividers |
| `--rating` | `#F4A261` | Star ratings |

**Typography:**
- Headings: `Inter` (tight tracking, clean)
- Body: `Inter` (same family, different weight)
- Mono: `JetBrains Mono` (if price display needs it)

**Logo concept:** Simple wordmark `Rently` in bold `Inter`, accent-colored dot over the `i`. No icon needed at this stage.

---

## 2. Page Structure — 4 Pages

### 2a. Search / Homepage (`/`)
Turo's homepage is search-first. Ours should be too.

```
┌─────────────────────────────────────────────────────────┐
│  [Rently logo]    [Location] [From] [To] [SEARCH]       │  ← hero bar
├─────────────────────────────────────────────────────────┤
│                                                         │
│  ┌──────┬──────┬──────┬──────┬──────┬──────┬──────┐     │
│  │  RV  │ Trai │ SUV  │ Truck│ Sedan│ Econ │ Lux  │     │  ← vehicle type quick-filter
│  └──────┴──────┴──────┴──────┴──────┴──────┴──────┘     │
│                                                         │
│  ┌──────────────────────────────────────────────────┐   │
│  │  Map view (Leaflet/MapLibre) with fuzzy markers   │   │  ← map + list split
│  │  ┌────────────┐  ┌────────────┐  ┌────────────┐  │   │
│  │  │Vehicle card│  │Vehicle card│  │Vehicle card│  │   │
│  │  └────────────┘  └────────────┘  └────────────┘  │   │
│  └──────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────┘
```

**Search UX:**
- Location input: city or "near me" (geolocation API)
- Date picker: start + end (simple two-field date input — no time picker needed for MVP)
- Search button: prominent, accent-colored
- Below search: vehicle type quick-filter chips (RV, Trailer, SUV, Truck, Sedan, Economy, Luxury)
- Results load below: map + list split view

### 2b. Search Results (`/search?lat=...&lng=...`)
```
┌─────────────────────────────────────────────┐
│  [Back to search]  Filters: [Type] [Price]  │
├──────────────────┬──────────────────────────┤
│                  │                          │
│  Map             │  Vehicle cards (list)    │
│  (fuzzy markers) │                          │
│                  │  ┌────────────────────┐  │
│  Each marker     │  │ Photo  │  Make/Model │  │
│  shows a         │  │        │  ★ 4.8      │  │
│  fuzzy dot —     │  │        │  $45/day    │  │
│  NOT exact       │  │        │  City, ST   │  │
│  location.       │  └────────────────────┘  │
│  Area circle     │  ┌────────────────────┐  │
│  indicates       │  │ ...                │  │
│  pickup zone.    │  └────────────────────┘  │
│                  │                          │
└──────────────────┴──────────────────────────┘
```

**Map UX (crucial — this is the differentiator):**
- Vehicle markers show a **fuzzy position** (random offset within `radius_meters`, served by the backend)
- Clicking a marker pops up: vehicle name, price, photo thumbnail, "View details" button
- A translucent circle around each marker indicates the actual pickup zone
- No exact address on the map — ever. The exact address is locked behind the `/vehicles/{id}/reveal` endpoint

**Vehicle card (list view):**
- Photo (first from `vehicle_photos`), make/model/year
- Daily rate (prominent, formatted as `$45/day`)
- Star rating (if we add reviews later — placeholder for now)
- City, State (from `public_city`, `public_state`)
- Vehicle type badge
- "View details" CTA

### 2c. Vehicle Detail (`/vehicles/{id}`)
```
┌─────────────────────────────────────────────┐
│  [Back to results]          [Share] [Save]  │
├─────────────────────────────────────────────┤
│  ┌──────────┐ ┌──────────┐ ┌─────────────┐  │
│  │  Photo   │ │  Photo   │ │ +3 more     │  │  ← photo gallery
│  └──────────┘ └──────────┘ └─────────────┘  │
├─────────────────────────────────────────────┤
│  2022 Ford Transit 350  ·  RV               │  ← vehicle title
│  ★ 4.8 (23 trips)                           │
│                                              │
│  $85/day × 4 days = $340 total              │  ← price box (sticky on mobile)
│  + $200 deposit                              │
│  [Choose dates →]                            │
│                                              │
│  Pickup zone: Portland, OR                   │  ← city/state only
│  ⚠️ Exact address revealed after booking     │  ← pay-to-reveal notice
│                                              │
│  Hosted by: [Name]                           │
│  Member since [date]                         │
│                                              │
│  ─── Description ───                         │
│  [vehicle description]                       │
│                                              │
│  ─── Features ───                            │
│  [feature chips from vehicle type]           │
└─────────────────────────────────────────────┘
```

**Pay-to-reveal UX (the differentiator):**
- The location section shows ONLY city/state + a fuzzy map zone
- Below it: a clear callout box: **"📍 Exact pickup address revealed after booking"**
- A small icon or lock icon next to the location
- No "view on map" — only the fuzzy zone is visible
- After booking (status → `confirmed`), a new section appears: "📍 Pickup location unlocked" with the real address + map pin + gate code from `private_notes`
- The reveal API at `/vehicles/{id}/reveal` returns the address; call it from the booking confirmation page

### 2d. Booking Flow (`/bookings/checkout` → Stripe → `/bookings/confirmed`)
```
┌─────────────────────────────────────────────┐
│  Review & Book                               │
│                                              │
│  2022 Ford Transit 350                       │
│  Dec 15 → Dec 19 (4 days)                    │
│                                              │
│  $85/day  ×  4 days   =   $340              │
│  Deposit                       $200          │
│  Platform fee (10%)              $34          │
│  ─────────────────────────────────          │
│  Total                        $574          │
│                                              │
│  📍 Pickup zone: Portland, OR               │
│  (Address revealed after payment)            │
│                                              │
│  [Continue to payment →]                     │
│                                              │
│  ─── Host's rules ───                       │
│  No smoking · Return with full tank          │
│  Late return: $50/hr                         │
└─────────────────────────────────────────────┘

    ↓ (Stripe Checkout Session)

┌─────────────────────────────────────────────┐
│  ✅ Booking confirmed!                       │
│                                              │
│  📍 Pickup location UNLOCKED:               │
│  1234 SE Stark St                           │
│  Portland, OR 97214                         │
│                                              │
│  Gate code: #4712                           │
│  Keys in lockbox on driver-side wheel well  │
│                                              │
│  [View on map →]     [Add to calendar]      │
│                                              │
│  Your trip: Dec 15–Dec 19                    │
│  2022 Ford Transit 350                       │
│  Host: [Name] — [Message host]              │
└─────────────────────────────────────────────┘
```

**The moment of reveal:** After Stripe payment confirms → booking flips to `confirmed` → call `GET /vehicles/{id}/reveal` → display the exact address + pin + notes. This is the key UX moment — make it feel like unlocking something. An animation or transition would be nice (an envelope opening, a lock clicking open).

---

## 3. UX Flow Diagram (text)

```
Homepage (search)
  │
  ├─ Enter location + dates → search
  │
  ▼
Search Results (map + list split)
  │
  ├─ Filter by type / price
  │
  ▼
Vehicle Detail
  │
  ├─ Select dates → Review booking
  │
  ▼
Checkout → Stripe → Payment confirmed
  │
  ▼
Booking Confirmed → ADDRESS UNLOCKED 🎉
  │
  ├─ View exact location on map
  ├─ Get gate code / access notes
  ├─ Message host
  └─ Add to calendar
```

---

## 4. Component Tree (for Ryder)

```
App
├── NavBar
│   ├── Logo
│   ├── SearchBar (compact, if not on homepage)
│   └── UserMenu (login/signup/profile)
│
├── HomePage
│   ├── HeroSearch
│   │   ├── LocationInput
│   │   ├── DateRangePicker
│   │   └── SearchButton
│   └── VehicleTypeFilters (chips)
│
├── SearchResultsPage
│   ├── FilterBar
│   ├── MapView (Leaflet/MapLibre)
│   │   ├── FuzzyMarker (marker at fuzzy location)
│   │   ├── PickupZoneCircle (radius_meters as translucent circle)
│   │   └── MarkerPopup (thumbnail, price, "View details")
│   └── VehicleList
│       └── VehicleCard (photo, title, price, rating, city)
│
├── VehicleDetailPage
│   ├── PhotoGallery
│   ├── VehicleInfo (title, rating, price)
│   ├── DateSelector
│   ├── PriceBreakdown (daily rate × days + deposit + fee)
│   ├── LocationSection
│   │   ├── FuzzyZoneDisplay (city/state + map zone)
│   │   └── PayToRevealNotice ("Exact address after booking" callout)
│   ├── HostSection
│   └── DescriptionSection
│
├── CheckoutPage
│   ├── BookingSummary
│   ├── PriceBreakdown
│   └── StripeCheckoutButton (redirects to Stripe)
│
└── BookingConfirmedPage
    ├── SuccessHeader ("🎉 Booking confirmed!")
    ├── RevealedLocation (the pay-to-reveal payoff)
    │   ├── ExactAddress
    │   ├── GateCode / PrivateNotes
    │   └── ExactMapPin
    ├── TripDetails
    └── ActionButtons (add to calendar, message host)
```

---

## 5. Key UX Decisions

### Pay-to-reveal — the moment matters
The address reveal is the **core differentiator** from Turo. On Turo, you see the host's general area but not the exact spot until booking. We make this explicit with:
- A lock icon 🗝️ or 📍 on the detail page
- A clear callout: "Exact address revealed after booking"
- After payment, an **unlock animation** or transition
- The private notes (gate code, lockbox location) appear only after reveal

### Map — fuzzy by design
- Markers use the `fuzzy_location` from the API (random offset within `radius_meters`)
- A translucent circle shows the actual pickup zone
- No "center on vehicle" action — only the zone
- On booking confirmed page: the map shows the **exact** pinned address

### Mobile-first
- Sticky price bar at bottom on vehicle detail (mobile)
- Search bar collapses into nav on scroll
- Map collapses to a smaller panel or behind a toggle on mobile search results

### No reviews for MVP
- Rating is a placeholder field in the schema — show a grey star with "No reviews yet" until we add it
- Don't block launch on reviews

### Vehicle type filters — flexible set
- MVP filter chips: RV, Trailer, SUV, Truck, Sedan, Economy, Luxury (Lex-approved 2026-10-18)
- Seed data is basic; add/remove types as real vehicles get listed

### Date picker
- Simple two-field input for MVP (start date, end date)
- Pre-populate from search params
- No time picker — default check-in/check-out at noon (Lex-confirmed 2026-10-18)
- Time selection added post-launch

---

## 6. API Integration Points

| Component | Endpoint | Method | Purpose |
|---|---|---|---|
| Search results | `/vehicles/nearby?lat=...&lng=...&radius_meters=...` | GET | Fetch vehicles within area |
| Search results | `fuzzy_location` from response | — | Position map markers |
| Vehicle detail | `GET /vehicles/{id}` (needs a single-vehicle endpoint) | GET | Full vehicle details + photos |
| Vehicle detail | `POST /bookings/checkout` | POST | Create Stripe session |
| Booking confirmed | `GET /vehicles/{id}/reveal` | GET | Unlock address (requires `X-User-ID` header + confirmed booking) |

**Note:** The vehicles router has `/nearby` but no `GET /vehicles/{id}` endpoint yet. Ryder will need to add one for the detail page — returning the single vehicle with all photos.

---

## 7. Implementation Priority

1. **Homepage + search** — Location input, date picker, vehicle type chips
2. **Search results** — Map with fuzzy markers + vehicle card list
3. **Vehicle detail** — Photo gallery (no carousel library needed, just clickable thumbnails for MVP), price box, date selector
4. **Pay-to-reveal display** — Fuzzy zone on detail page, locked-state callout
5. **Checkout → Stripe** — Redirect flow, handle `success_url` and `cancel_url`
6. **Booking confirmed + address unlock** — The reveal moment, exact map pin, gate code display
7. **Auth** — Simple header-based auth for MVP (`X-User-ID`), JWT later

---

**Filed:** 2026-10-18  
**Design lead:** Crystal 🔍  
**Status:** Ready for Ryder to build. Start with homepage → search → detail → checkout flow.