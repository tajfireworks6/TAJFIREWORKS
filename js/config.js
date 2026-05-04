/* ============================================
   Taj Fireworks — Configuration
   ============================================
   
   SETUP INSTRUCTIONS:
   1. Create a Firebase project at https://console.firebase.google.com
   2. Enable Authentication > Google Sign-In
   3. Enable Firestore Database
   4. Replace the config below with your Firebase project config
   5. Deploy Google Apps Script and paste the URL below
   
   DEMO MODE:
   When Firebase is not configured (apiKey = "YOUR_API_KEY"),
   the site runs in demo mode with sample products.
   ============================================ */

const FIREBASE_CONFIG = {
    apiKey: "AIzaSyDlb6vvxKXdUrZACb_dJ5oR5MWhENoeccE",
    authDomain: "tajfireworks-20632.firebaseapp.com",
    projectId: "tajfireworks-20632",
    storageBucket: "tajfireworks-20632.firebasestorage.app",
    messagingSenderId: "635481447303",
    appId: "1:635481447303:web:d98a4ed3819289fdcd1122"
};

// Google Apps Script Web App URL
const APPS_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbx2cu-QJhQhn9vP0elQbXBldoIhkQeSRGvDKmdNAO570he6fz3w3wVIhXrIyJKCgkDi/exec";

// Status cache duration (5 minutes)
const STATUS_CACHE_DURATION = 5 * 60 * 1000;

// Check if Firebase is configured
const IS_DEMO_MODE = FIREBASE_CONFIG.apiKey === "YOUR_API_KEY";

// ---- Demo Products (used when Firebase is not configured) ----
const DEMO_PRODUCTS = [
    {
        id: "demo-1",
        name: "Golden Rocket Pack",
        price: 599,
        description: "Pack of 5 premium golden rockets with dazzling trails and thunderous bursts. Reaches heights of 100+ feet for a spectacular sky show.",
        category: "Rockets",
        stock: 50,
        images: ["https://images.unsplash.com/photo-1498931299210-d53b717ccdc5?w=600&h=400&fit=crop"]
    },
    {
        id: "demo-2",
        name: "Royal Ground Chakra",
        price: 349,
        description: "Mesmerizing ground spinner with multi-color flame patterns. Spins for 45 seconds creating beautiful circular light displays.",
        category: "Ground",
        stock: 100,
        images: ["https://images.unsplash.com/photo-1467810563316-b5476525c0f9?w=600&h=400&fit=crop"]
    },
    {
        id: "demo-3",
        name: "Silver Sparkler Bundle",
        price: 199,
        description: "Box of 50 long-lasting silver sparklers. Burns for 60 seconds each with bright white sparks, perfect for celebrations.",
        category: "Sparklers",
        stock: 200,
        images: ["https://images.unsplash.com/photo-1513151233558-d860c5398176?w=600&h=400&fit=crop"]
    },
    {
        id: "demo-4",
        name: "Thunder Bomb 10-Pack",
        price: 449,
        description: "10 high-intensity crackers with deep bass sound effects. Safe fuse design with 5-second delay for easy lighting.",
        category: "Bombs",
        stock: 75,
        images: ["https://images.unsplash.com/photo-1551818255-e6e10975bc17?w=600&h=400&fit=crop"]
    },
    {
        id: "demo-5",
        name: "Rainbow Flower Pot",
        price: 279,
        description: "Beautiful fountain firework erupting in 7 colors. Creates a stunning 3-foot spray of colorful sparks lasting 2 minutes.",
        category: "Ground",
        stock: 60,
        images: ["https://images.unsplash.com/photo-1533230408708-8f9f91d1235a?w=600&h=400&fit=crop"]
    },
    {
        id: "demo-6",
        name: "Sky Phoenix Rocket",
        price: 799,
        description: "Premium aerial rocket that bursts into a phoenix-shaped pattern. Multi-stage propulsion for maximum height and visual impact.",
        category: "Rockets",
        stock: 30,
        images: ["https://images.unsplash.com/photo-1514912885225-5c9d2fa0de51?w=600&h=400&fit=crop"]
    },
    {
        id: "demo-7",
        name: "Color Changing Sparklers",
        price: 299,
        description: "Premium sparklers that change between red, green, blue, and gold. Pack of 30 with extended 90-second burn time.",
        category: "Sparklers",
        stock: 150,
        images: ["https://images.unsplash.com/photo-1481162854517-d3e6b56c4061?w=600&h=400&fit=crop"]
    },
    {
        id: "demo-8",
        name: "Mega Atom Bomb",
        price: 649,
        description: "The loudest cracker in our collection. Triple-layer design creates 3 sequential booms with bright flash effects.",
        category: "Bombs",
        stock: 40,
        images: ["https://images.unsplash.com/photo-1576085898274-069be5a26c58?w=600&h=400&fit=crop"]
    },
    {
        id: "demo-9",
        name: "Dancing Peacock Ground",
        price: 499,
        description: "Stunning ground display that fans out in a peacock tail pattern. Multi-color flames in green, blue, and gold.",
        category: "Ground",
        stock: 45,
        images: ["https://images.unsplash.com/photo-1509335035496-c47fc836bd76?w=600&h=400&fit=crop"]
    },
    {
        id: "demo-10",
        name: "Whistling Rocket Combo",
        price: 899,
        description: "Pack of 8 rockets — 4 whistling + 4 crackling. Each reaches 150 feet with vibrant color payloads and sound effects.",
        category: "Rockets",
        stock: 25,
        images: ["https://images.unsplash.com/photo-1530018607912-eff2daa1bac4?w=600&h=400&fit=crop"]
    },
    {
        id: "demo-11",
        name: "LED Sparkler Wand",
        price: 149,
        description: "Reusable LED sparkler wand with 5 lighting modes. Safe for children, battery-powered with 8-hour life per charge.",
        category: "Sparklers",
        stock: 300,
        images: ["https://images.unsplash.com/photo-1516450137517-162bfbeb8dba?w=600&h=400&fit=crop"]
    },
    {
        id: "demo-12",
        name: "Grand Finale Box",
        price: 1999,
        description: "Premium 200-shot aerial cake with multi-color bursts, crackling tails, and palm effects. The perfect show-stopper.",
        category: "Rockets",
        stock: 15,
        images: ["https://images.unsplash.com/photo-1577985043696-8bd54d9c4389?w=600&h=400&fit=crop"]
    }
];

// ---- Sequential Script Loader ----
function loadScriptSequential(scripts, index, onComplete, onError) {
    if (index >= scripts.length) {
        onComplete();
        return;
    }
    if (document.querySelector(`script[src="${scripts[index]}"]`)) {
        loadScriptSequential(scripts, index + 1, onComplete, onError);
        return;
    }
    const script = document.createElement('script');
    script.src = scripts[index];
    script.onload = () => loadScriptSequential(scripts, index + 1, onComplete, onError);
    script.onerror = onError;
    document.head.appendChild(script);
}

let firebaseInitPromise = null;

// ---- Initialize Firebase ----
function initFirebase() {
    // Demo mode — skip Firebase
    if (IS_DEMO_MODE) {
        return Promise.resolve();
    }

    if (firebaseInitPromise) {
        return firebaseInitPromise;
    }

    firebaseInitPromise = new Promise((resolve, reject) => {
        if (window.firebase && window.db) {
            resolve();
            return;
        }

        const scripts = [
            'https://www.gstatic.com/firebasejs/10.12.0/firebase-app-compat.js',
            'https://www.gstatic.com/firebasejs/10.12.0/firebase-auth-compat.js',
            'https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore-compat.js'
        ];

        loadScriptSequential(scripts, 0, () => {
            try {
                if (!firebase.apps.length) {
                    firebase.initializeApp(FIREBASE_CONFIG);
                }
                window.db = firebase.firestore();
                window.auth = firebase.auth();
                resolve();
            } catch (e) {
                firebaseInitPromise = null; // Allow retry on failure
                reject(e);
            }
        }, (e) => {
            firebaseInitPromise = null;
            reject(e);
        });
    });

    return firebaseInitPromise;
}

// ---- Global Error Logging for Debugging ----
window.addEventListener('unhandledrejection', event => {
    if (typeof showToast === 'function') {
        showToast('System Error: ' + (event.reason && event.reason.message ? event.reason.message : event.reason), 'error');
    }
    console.error('Unhandled Rejection:', event.reason);
});
window.addEventListener('error', event => {
    if (typeof showToast === 'function') {
        showToast('System Error: ' + event.message, 'error');
    }
    console.error('Global Error:', event.error);
});
