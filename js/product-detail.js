/* ============================================
   Taj Fireworks — Product Detail Module
   ============================================ */

const ProductDetail = {
    product: null,
    selectedQty: 1,
    selectedImageIndex: 0,

    // Get product ID from URL or LocalStorage fallback
    getProductId() {
        const params = new URLSearchParams(window.location.search);
        let id = params.get('id');
        if (!id || id === 'undefined') {
            id = localStorage.getItem('currentProductId');
        }
        return id;
    },

    // Fetch single product
    async fetchProduct(id) {
        try {
            await initFirebase();
            const doc = await db.collection('products').doc(id).get();
            if (!doc.exists) {
                showToast('Product not found', 'error');
                return null;
            }
            return { id: doc.id, ...doc.data() };
        } catch (error) {
            console.error('Error fetching product:', error);
            showToast('Failed to load product', 'error');
            return null;
        }
    },

    // Render product detail
    render(product) {
        this.product = product;
        const container = document.getElementById('product-detail-container');
        if (!container || !product) return;

        // Update breadcrumb
        const bcCategory = document.getElementById('breadcrumb-category');
        const bcName = document.getElementById('breadcrumb-name');
        if (bcCategory) bcCategory.textContent = product.category || 'Products';
        if (bcName) bcName.textContent = product.name;

        // Update page title
        document.title = `${product.name} — Taj Fireworks`;

        const images = product.images && product.images.length > 0
            ? product.images
            : ['https://placehold.co/600x400/1a1f35/94a3b8?text=No+Image'];
        
        const inStock = product.stock > 0;

        container.innerHTML = `
            <div class="pd-gallery">
                <div class="pd-main-image">
                    <img src="${images[0]}" alt="${product.name}" id="pd-main-img">
                </div>
                ${images.length > 1 ? `
                    <div class="pd-thumbnails">
                        ${images.map((img, i) => `
                            <div class="pd-thumb ${i === 0 ? 'active' : ''}" onclick="ProductDetail.selectImage(${i})">
                                <img src="${img}" alt="Thumbnail ${i + 1}" loading="lazy">
                            </div>
                        `).join('')}
                    </div>
                ` : ''}
            </div>

            <div class="pd-info">
                <span class="pd-category">${product.category || 'General'}</span>
                <h1 class="pd-name">${product.name}</h1>
                <div class="pd-price">₹${product.price?.toLocaleString('en-IN') || '0'}</div>
                <div class="pd-stock ${inStock ? 'in-stock' : 'out-of-stock'}">
                    ${inStock ? `✓ In Stock (${product.stock} available)` : '✗ Out of Stock'}
                </div>
                <p class="pd-description">${product.description || 'No description available.'}</p>
                
                ${inStock ? `
                    <div class="pd-quantity">
                        <label>Quantity:</label>
                        <div class="qty-controls">
                            <button class="qty-btn" onclick="ProductDetail.changeQty(-1)">−</button>
                            <div class="qty-value" id="qty-display">1</div>
                            <button class="qty-btn" onclick="ProductDetail.changeQty(1)">+</button>
                        </div>
                    </div>
                    <div class="pd-actions">
                        <button class="btn btn-primary" onclick="ProductDetail.addToCart()">
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>
                            Add to Cart (कार्ट में डालें)
                        </button>
                        <a href="cart.html" class="btn btn-outline">View Cart (कार्ट देखें)</a>
                    </div>
                ` : `
                    <div class="pd-actions">
                        <button class="btn btn-primary" disabled style="opacity:0.5;cursor:not-allowed;">Out of Stock (स्टॉक में नहीं)</button>
                    </div>
                `}
            </div>
        `;
    },

    // Select thumbnail image
    selectImage(index) {
        this.selectedImageIndex = index;
        const images = this.product.images || [];
        const mainImg = document.getElementById('pd-main-img');
        if (mainImg && images[index]) {
            mainImg.src = images[index];
        }

        document.querySelectorAll('.pd-thumb').forEach((thumb, i) => {
            thumb.classList.toggle('active', i === index);
        });
    },

    // Change quantity
    changeQty(delta) {
        this.selectedQty = Math.max(1, Math.min(this.selectedQty + delta, this.product?.stock || 99));
        const display = document.getElementById('qty-display');
        if (display) display.textContent = this.selectedQty;
    },

    // Add to cart
    addToCart() {
        if (this.product) {
            Cart.addItem(this.product, this.selectedQty);
        }
    },

    // Initialize
    async init() {
        const productId = this.getProductId();
        if (!productId) {
            showToast('No product specified', 'error');
            return;
        }

        const product = await this.fetchProduct(productId);
        if (product) {
            this.render(product);
        } else {
            const container = document.getElementById('product-detail-container');
            if (container) {
                container.innerHTML = `
                    <div class="no-products" style="grid-column: 1/-1;">
                        <div class="empty-icon">😕</div>
                        <h3>Product not found</h3>
                        <p>The product you're looking for doesn't exist.</p>
                        <a href="index.html" class="btn btn-primary" style="margin-top:16px;">Back to Shop</a>
                    </div>
                `;
            }
        }
    }
};

// Auto-init on page load
document.addEventListener('DOMContentLoaded', () => {
    Auth.init().then(() => ProductDetail.init());
});
