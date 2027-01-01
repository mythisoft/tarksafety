# TARK SAFETY — Corporate Website & MERN Admin CMS

Full-stack MERN web application (`client/` + `server/`) for **TARK SAFETY** (*"Safety Comes First"*), an industrial Personal Protective Equipment (PPE) & workplace safety solutions company.

---

## Tech Stack

- **Frontend (`client/`):** React 19, Vite 6, Tailwind CSS 4, React Router DOM 7, Framer Motion, Lucide React
- **Backend (`server/`):** Node.js (ESM), Express 4, MongoDB Atlas (Mongoose 8), JWT (`jsonwebtoken`), `bcryptjs`
- **Media Storage:** Cloudinary (`multer` memory storage — no local disk uploads)
- **Notifications:** `nodemailer` (SMTP email), CallMeBot / Meta WhatsApp Cloud API, plus `wa.me` & `mailto:` client fallbacks

---

## Project Structure

```text
TK/
├── client/
│   ├── public/images/              # Static fallback/branding assets
│   └── src/
│       ├── components/
│       │   ├── admin/              # AboutManagement, BannerManagement, EnquiryManagement,
│       │   │                       # PartnerBrandManagement, SiteContentManagement
│       │   ├── FeaturedProductsSection.jsx
│       │   ├── FloatingWhatsApp.jsx
│       │   ├── Footer.jsx
│       │   ├── HomeMetricsSection.jsx
│       │   ├── ImageUploadField.jsx
│       │   ├── IndustryDetailModal.jsx
│       │   ├── Navbar.jsx
│       │   ├── PageBannerSlider.jsx
│       │   ├── PartnerBrandsSection.jsx
│       │   └── WhyChooseSection.jsx
│       ├── config/                 # iconRegistry.js, siteConfig.js
│       ├── context/                # AppContext.jsx, AuthContext.jsx
│       ├── pages/                  # HomePage, CataloguePage, AboutPage, ContactPage,
│       │                           # AdminDashboard, StaffPortal, LoginPage
│       └── services/api.js
└── server/
    ├── config/                     # db.js, cloudinary.js
    ├── controllers/                # bannerController.js, partnerController.js
    ├── middleware/                 # auth.js (protect, requireRole), upload.js
    ├── models/                     # User, Category, Product, Banner, Partner,
    │                               # AboutContent, Testimonial, Inquiry, SiteSetting
    ├── routes/                     # authRoutes, categoryRoutes, productRoutes, bannerRoutes,
    │                               # partnerRoutes, aboutRoutes, testimonialRoutes, inquiryRoutes,
    │                               # userRoutes, settingRoutes, uploadRoutes
    ├── seed/                       # seedData.js (Super Admin initialization)
    ├── utils/                      # notifyInquiry.js, fallbackStore.js
    └── server.js
```

---

## Key Features

### Public Website
- **Homepage (`/`):** 3D hero/page banner slider (desktop & mobile image support, configurable 3D transitions), scroll-animated floating metrics cards, continuous category marquee, Why Choose & About TARK SAFETY cards, Industries We Serve, Partner Brands marquee, Featured Safety Products + Expert Assistance, Client Testimonials, and CTA bar.
- **Product Catalogue (`/catalogue`, `/catalogue/:categorySlug`):** Category sidebar/chips, live search, category showcase, product cards with safety standards, and a Product Specifications modal with direct WhatsApp & Quote actions.
- **About Us (`/about`):** Database-driven company story, Mission/Vision/Values, Why Choose benefits, interactive Industries modal, verified Quality & Safety Standards, and CTA.
- **Contact (`/contact`):** Database-driven contact cards, interactive Google Maps embed (auto-resolves embed URLs or falls back to company address), and enquiry form with **Send via WhatsApp** and **Send via Email** actions.

### Content Management (Admin CMS)
- **Banners:** Create, edit, schedule, and order desktop/mobile hero & page banners with configurable 3D transitions (`cube`, `cuboid`, `cuboid-parallax`, `cuboid-parallax-mouse`, `layered`, `parallax`, `zoom`).
- **Categories & Products:** Full CRUD with Cloudinary image upload, category filtering, featured homepage product selection, safety standards, and automatic category sync on rename.
- **About Us & Industries:** Database-driven company story, Mission/Vision/Values, Why Choose benefit cards, reorderable Industries We Serve cards, and Quality & Safety Standards certifications.
- **Site Content & Settings:** Manage Navbar links, Footer content (`Developed by Mythisoft Innovation Pvt Ltd`), Homepage sections, Catalogue/Contact headings, WhatsApp number, CallMeBot API key, Google Maps URLs, and corporate contact info.
- **Inquiries & Role Management:** Track customer enquiries and manage team roles (`superadmin`, `admin`, `staff`).

---

## Setup & Running Locally

### 1. Backend (`server`)

```bash
cd server
npm install
```

Create `server/.env` (see `server/.env.example`):

```env
PORT=5055
MONGODB_URI=your_mongodb_atlas_connection_string
JWT_SECRET=your_jwt_secret
CLIENT_URL=http://localhost:5173
WHATSAPP_NUMBER=91XXXXXXXXXX
WHATSAPP_GREETING=Hello TARK SAFETY! I would like to enquire about your industrial safety products.
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

Optional backend notification env vars (for automatic server-side Email / Meta Cloud API):
- **SMTP Email:** `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `NOTIFY_EMAIL_TO`
- **WhatsApp:** `CALLMEBOT_API_KEY` (can also be set per-number in **Admin Dashboard → Settings**), `WHATSAPP_CLOUD_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID`, `WHATSAPP_NOTIFY_TO`

Start the server:

```bash
npm run dev
```

Runs on `http://localhost:5055`.

### 2. Frontend (`client`)

```bash
cd client
npm install
npm run dev
```

Runs on `http://localhost:5173` (with `/api` proxied to `http://localhost:5055`).

Production build:

```bash
npm run build
```

---

## Image Upload Specifications
- **Allowed Formats:** `JPG`, `JPEG`, `PNG`, `WebP` (max `8 MB` per image, stored on Cloudinary).
- **Category / Catalogue Images:** `800 × 600 px` (`4:3`) or `1000 × 750 px`.
- **Product Images:** `800 × 800 px` (`1:1`) or `1000 × 800 px` (`5:4`).

---

## Main API Endpoints

| Endpoint | Description |
| :--- | :--- |
| `GET /api/health` | API & database connection status |
| `GET /api/banners/active`, `/api/banners/admin` | Public active & Admin CRUD banners |
| `GET /api/categories`, `POST/PUT/DELETE` | Categories (syncs linked products on rename) |
| `GET /api/products`, `POST/PUT/DELETE` | Products (supports `?category=`, `?search=`, `?featured=`, `?all=`) |
| `GET /api/partner-brands`, `/api/partners` | Partner brands CRUD & ordering |
| `GET/PUT /api/about` | About Us content, industries & certifications |
| `GET/PUT /api/settings` | Site-wide & page content settings |
| `POST /api/inquiries` | Public contact enquiry + WhatsApp/Email dispatch |
| `GET/POST/PUT/DELETE /api/users` | Super Admin user management |
| `POST /api/upload` | Direct Cloudinary image upload (`Admin` / `Super Admin`) |
