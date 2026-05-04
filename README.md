# 🎆 Taj Fireworks — Premium eCommerce + Wedding Booking Platform

A complete serverless eCommerce platform built with Firebase, Google Sheets, and vanilla HTML/CSS/JS. Compatible with GitHub Pages.

## 📁 Project Structure

```
taj-fireworks/
├── index.html              → Product listing (home)
├── product.html            → Product detail page
├── cart.html               → Cart & checkout
├── orders.html             → My Orders (protected)
├── bookings.html           → Wedding bookings (protected)
├── login.html              → Google Sign-In
├── firestore.rules         → Firestore security rules
├── css/
│   ├── global.css          → Design system & tokens
│   ├── header.css          → Header & navigation
│   ├── hero.css            → Hero section
│   ├── products.css        → Product grid & cards
│   ├── product-detail.css  → Product detail page
│   ├── cart.css             → Cart page
│   ├── orders.css           → Orders page
│   ├── bookings.css         → Bookings page
│   ├── login.css            → Login page
│   └── footer.css           → Footer
├── js/
│   ├── config.js            → Firebase config + Apps Script URL
│   ├── auth.js              → Authentication module
│   ├── cart.js              → Cart (LocalStorage)
│   ├── products.js          → Product listing & filter
│   ├── product-detail.js    → Product detail page
│   ├── cart-page.js         → Cart page & checkout
│   ├── orders.js            → Orders page
│   ├── bookings.js          → Bookings page
│   ├── login.js             → Login page
│   ├── ui.js                → UI utilities
│   └── app.js               → Main entry point
└── google-apps-script/
    └── Code.gs              → Google Apps Script code
```

## 🚀 Setup Guide

### Step 1: Firebase Setup

1. Go to [Firebase Console](https://console.firebase.google.com)
2. Create a new project (e.g., "taj-fireworks")
3. **Enable Authentication:**
   - Go to Authentication > Sign-in method
   - Enable **Google** provider
   - Add your domain to Authorized domains
4. **Enable Firestore:**
   - Go to Firestore Database > Create database
   - Start in production mode
   - Copy rules from `firestore.rules` into Rules tab
5. **Get Firebase Config:**
   - Go to Project Settings > General > Your apps > Web app
   - Click "Add app" if needed
   - Copy the config object

### Step 2: Update Firebase Config

Open `js/config.js` and replace the placeholder values:

```javascript
const FIREBASE_CONFIG = {
    apiKey: "YOUR_ACTUAL_API_KEY",
    authDomain: "your-project.firebaseapp.com",
    projectId: "your-project-id",
    storageBucket: "your-project.appspot.com",
    messagingSenderId: "123456789",
    appId: "1:123456789:web:abc123"
};
```

### Step 3: Add Products to Firestore

In Firebase Console > Firestore, create a collection called `products`. Add documents with these fields:

| Field       | Type   | Example                              |
|-------------|--------|--------------------------------------|
| name        | string | "Golden Rocket Pack"                 |
| price       | number | 599                                  |
| description | string | "5 premium golden rockets..."        |
| category    | string | "Rockets" (Ground/Rockets/Bombs/Sparklers) |
| stock       | number | 50                                   |
| images      | array  | ["https://your-image-url.jpg"]       |

### Step 4: Google Sheets Setup

1. Create a new Google Sheet
2. Create two tabs:
   - **Orders** — Headers: `Order ID | Name | Email | Items | Total | Address | Date | Status`
   - **Bookings** — Headers: `Booking ID | Name | Phone | Date | Time | Location | Package | Budget | Notes | Status`

### Step 5: Google Apps Script

1. Go to [script.google.com](https://script.google.com)
2. Create new project
3. Paste code from `google-apps-script/Code.gs`
4. Replace `YOUR_SPREADSHEET_ID_HERE` with your Sheet ID
5. Deploy > New Deployment > Web App
   - Execute as: **Me**
   - Who has access: **Anyone**
6. Copy the deployment URL

### Step 6: Update Apps Script URL

In `js/config.js`, replace:
```javascript
const APPS_SCRIPT_URL = "YOUR_GOOGLE_APPS_SCRIPT_WEB_APP_URL";
```

### Step 7: Deploy to GitHub Pages

```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/YOUR_USERNAME/taj-fireworks.git
git push -u origin main
```

Then go to repo Settings > Pages > Source: main branch.

## 🔧 Managing Orders & Bookings

- **View/Update Status:** Open your Google Sheet
- **Change status:** Edit the Status column (Pending → Accepted → Shipped / Rejected)
- The website automatically fetches the latest status from the Sheet

## 🎨 Features

- ✅ Firebase Google Authentication
- ✅ Firestore product catalog
- ✅ Cart system (LocalStorage)
- ✅ Order placement with Firestore + Google Sheets
- ✅ Wedding booking system
- ✅ Real-time status from Google Sheets
- ✅ Status caching for performance
- ✅ Responsive design (mobile/tablet/desktop)
- ✅ Glassmorphism UI with animations
- ✅ Category filtering
- ✅ Image gallery on product pages
- ✅ Firestore security rules
- ✅ No backend server required
