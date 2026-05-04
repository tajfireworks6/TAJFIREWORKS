/* ============================================
   Taj Fireworks — Cart Module (LocalStorage)
   ============================================ */

const Cart = {
    STORAGE_KEY: 'taj_fireworks_cart',

    // Get all cart items
    getItems() {
        try {
            return JSON.parse(localStorage.getItem(this.STORAGE_KEY)) || [];
        } catch {
            return [];
        }
    },

    // Save cart items
    saveItems(items) {
        localStorage.setItem(this.STORAGE_KEY, JSON.stringify(items));
        this.updateBadge();
    },

    // Add item to cart
    addItem(product, qty = 1) {
        const items = this.getItems();
        const existing = items.find(item => item.id === product.id);

        if (existing) {
            existing.qty += qty;
        } else {
            items.push({
                id: product.id,
                name: product.name,
                price: product.price,
                image: (product.images && product.images.length > 0) ? product.images[0] : '',
                qty: qty
            });
        }

        this.saveItems(items);
        showToast(`${product.name} added to cart!`, 'success');
    },

    // Remove item from cart
    removeItem(productId) {
        let items = this.getItems();
        items = items.filter(item => item.id !== productId);
        this.saveItems(items);
    },

    // Update quantity
    updateQty(productId, qty) {
        const items = this.getItems();
        const item = items.find(i => i.id === productId);
        if (item) {
            item.qty = Math.max(1, qty);
            this.saveItems(items);
        }
    },

    // Get total price
    getTotal() {
        return this.getItems().reduce((total, item) => total + (item.price * item.qty), 0);
    },

    // Get total items count
    getCount() {
        return this.getItems().reduce((count, item) => count + item.qty, 0);
    },

    // Clear cart
    clear() {
        localStorage.removeItem(this.STORAGE_KEY);
        this.updateBadge();
    },

    // Update cart badge in header
    updateBadge() {
        const count = this.getCount();
        // Desktop badge
        const badge = document.getElementById('cart-badge');
        if (badge) {
            badge.textContent = count;
            badge.classList.toggle('show', count > 0);
        }
        // Mobile badge
        const mobileBadge = document.getElementById('mobile-cart-badge');
        if (mobileBadge) {
            mobileBadge.textContent = count;
            mobileBadge.classList.toggle('show', count > 0);
        }
    }
};

// Initialize badge on load
document.addEventListener('DOMContentLoaded', () => {
    Cart.updateBadge();
});
