# CraftGrid Web Studio — Multi-Page Website with Authentication & Financial Accuracy (v5)

A complete **9-page** web development agency website & portal with role-guarded authentication, salted SHA-256 password hashing, strict form validation, and 18% GST financial reconciliation.

## Folder & Page Structure
```text
craftgrid-multipage/
├── index.html               # Home / Overview
├── services.html            # Detailed Services & 5-Stage SLA Matrix
├── portfolio.html           # Filterable Case Studies
├── pricing.html             # ₹ INR Packages + Interactive 18% GST Quote Calculator
├── contact.html             # Validated Project Inquiry Form (syncs to Admin Leads)
├── login.html               # Role-aware Login Page with lockout protection
├── register.html            # Verified Registration (Indian mobile, GSTIN, password strength)
├── client-dashboard.html    # Auth-guarded Client Portal (Projects, Inputs, GST Invoices, UPI/Card Checkout)
├── admin-dashboard.html     # Auth-guarded Admin Console (Work Manager, GST Billing, Clients, Leads, Audit Log)
├── css/styles.css           # Shared responsive stylesheet & print-ready GST receipts
└── js/
    ├── store.js             # Pure-JS SHA-256, 18% GST math, INR words converter, reconciliation & storage
    ├── auth.js              # Session tokens, expiry, route guards & shared Navbar/Footer
    ├── public.js            # Portfolio filter, GST calculator, Contact form validation
    ├── client.js            # Client dashboard logic
    └── admin.js             # Admin console logic
```

## How to Run
1. Extract the ZIP archive.
2. Open the `craftgrid-multipage/` folder in **VS Code** and launch `index.html` with **Live Server** — or open `index.html` directly in Chrome, Edge, or Safari (works offline via `file://` as well as on Netlify / Vercel / GitHub Pages).

## Demo Credentials & Admin Invite Code
| Role | Email | Password |
| :--- | :--- | :--- |
| **Client** | `arjun@vermatech.in` | `Client@123` |
| **Client 2** | `meera@spiceroute.in` | `Client@123` |
| **Admin** | `admin@craftgrid.in` | `Admin@123` |

* **Agency Admin Registration Invite Code:** `CRAFTGRID-ADMIN-2026`
* **Test Route Guards:** Try opening `client-dashboard.html` or `admin-dashboard.html` while logged out — it automatically redirects to `login.html?reason=auth_required&next=...`.
