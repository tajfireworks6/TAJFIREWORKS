/* ============================================
   Taj Fireworks — Cart Page Module
   ============================================ */

const CartPage = {
    // Render cart items
    render() {
        const items = Cart.getItems();
        const cartItems = document.getElementById('cart-items');
        const cartLayout = document.getElementById('cart-layout');
        const cartEmpty = document.getElementById('cart-empty');

        if (!cartItems) return;

        if (items.length === 0) {
            if (cartLayout) cartLayout.style.display = 'none';
            if (cartEmpty) cartEmpty.style.display = 'block';
            return;
        }

        if (cartLayout) cartLayout.style.display = 'grid';
        if (cartEmpty) cartEmpty.style.display = 'none';

        cartItems.innerHTML = items.map(item => `
            <div class="cart-item" data-id="${item.id}">
                <div class="cart-item-image">
                    <img src="${item.image || 'https://placehold.co/200x200/1a1f35/94a3b8?text=No+Image'}" alt="${item.name}" loading="lazy">
                </div>
                <div class="cart-item-info">
                    <div>
                        <h4 class="cart-item-name">${item.name}</h4>
                        <p class="cart-item-price">₹${item.price?.toLocaleString('en-IN')}</p>
                    </div>
                    <div class="cart-item-controls">
                        <div class="cart-qty-controls">
                            <button class="cart-qty-btn" onclick="CartPage.updateQty('${item.id}', ${item.qty - 1})">−</button>
                            <div class="cart-qty-value">${item.qty}</div>
                            <button class="cart-qty-btn" onclick="CartPage.updateQty('${item.id}', ${item.qty + 1})">+</button>
                        </div>
                        <button class="cart-item-remove" onclick="CartPage.removeItem('${item.id}')">Remove (हटाएं)</button>
                    </div>
                </div>
                <div class="cart-item-total">₹${(item.price * item.qty).toLocaleString('en-IN')}</div>
            </div>
        `).join('');

        this.updateSummary();
    },

    // Update summary totals
    updateSummary() {
        const subtotal = Cart.getTotal();
        const deliveryCharge = subtotal < 2000 && subtotal > 0 ? 99 : 0;
        const total = subtotal + deliveryCharge;

        const subtotalEl = document.getElementById('cart-subtotal');
        const deliveryEl = document.getElementById('cart-delivery');
        const totalEl = document.getElementById('cart-total');

        if (subtotalEl) subtotalEl.textContent = `₹${subtotal.toLocaleString('en-IN')}`;
        
        if (deliveryEl) {
            if (deliveryCharge > 0) {
                deliveryEl.textContent = `₹${deliveryCharge}`;
                deliveryEl.className = 'delivery-charge'; // Remove delivery-free class if it existed
            } else {
                deliveryEl.textContent = 'FREE (मुफ़्त)';
                deliveryEl.className = 'delivery-free';
            }
        }

        if (totalEl) totalEl.textContent = `₹${total.toLocaleString('en-IN')}`;
    },

    // Update quantity
    updateQty(productId, qty) {
        if (qty < 1) {
            this.removeItem(productId);
            return;
        }
        Cart.updateQty(productId, qty);
        this.render();
    },

    // Remove item
    removeItem(productId) {
        Cart.removeItem(productId);
        this.render();
        showToast('Item removed from cart', 'info');
    },

    // Checkout
    async checkout() {
        if (!Auth.currentUser) {
            showToast('Please sign in to place an order', 'error');
            window.location.href = 'login.html';
            return;
        }

        const phone = document.getElementById('checkout-phone')?.value?.trim();
        const pinCode = document.getElementById('checkout-pincode')?.value?.trim();
        const address = document.getElementById('checkout-address')?.value?.trim();

        if (!phone || !/^[0-9]{10}$/.test(phone)) {
            showToast('Please enter a valid 10-digit phone number', 'error');
            return;
        }

        if (pinCode !== '273303') {
            showToast('PIN code must be 273303', 'error');
            return;
        }

        if (!address) {
            showToast('Please enter a delivery address', 'error');
            return;
        }

        const termsChecked = document.getElementById('checkout-terms')?.checked;
        if (!termsChecked) {
            showToast('Please agree to the Terms & Conditions', 'error');
            return;
        }

        const items = Cart.getItems();
        if (items.length === 0) {
            showToast('Your cart is empty', 'error');
            return;
        }

        const btn = document.getElementById('btn-checkout');
        if (btn) {
            btn.disabled = true;
            btn.textContent = 'Placing Order... (ऑर्डर हो रहा है...)';
        }

        try {
            const orderId = 'ORD-' + Date.now() + '-' + Math.random().toString(36).substr(2, 5).toUpperCase();
            const orderData = {
                orderId: orderId,
                userId: Auth.currentUser.uid,
                userEmail: Auth.currentUser.email,
                userName: Auth.currentUser.displayName || '',
                phone: Number(phone),
                pinCode: 273303,
                items: items.map(item => ({
                    name: item.name,
                    price: item.price,
                    qty: item.qty,
                    image: item.image || ''
                })),
                subtotal: Cart.getTotal(),
                deliveryCharge: Cart.getTotal() < 2000 ? 99 : 0,
                totalPrice: Cart.getTotal() + (Cart.getTotal() < 2000 ? 99 : 0),
                address: address,
                date: new Date().toISOString(),
                status: '1'
            };

            // Save to Firestore
            await initFirebase();
            await db.collection('orders').add(orderData);

            // Send to Google Sheets
            try {
                await fetch(APPS_SCRIPT_URL, {
                    method: 'POST',
                    mode: 'no-cors',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        type: 'order',
                        data: {
                            orderId: orderData.orderId,
                            name: orderData.userName,
                            email: orderData.userEmail,
                            items: JSON.stringify(orderData.items),
                            subtotal: orderData.subtotal,
                            deliveryCharge: orderData.deliveryCharge,
                            total: orderData.totalPrice,
                            address: orderData.address,
                            phone: orderData.phone,
                            pinCode: orderData.pinCode,
                            date: orderData.date,
                            status: orderData.status
                        }
                    })
                });
            } catch (sheetError) {
                console.warn('Google Sheets sync failed (non-critical):', sheetError);
            }

            Cart.clear();
            showToast('Order placed successfully! 🎉', 'success');
            
            setTimeout(() => {
                window.location.href = 'orders.html';
            }, 1500);

        } catch (error) {
            console.error('Checkout error:', error);
            alert('Firebase Database Error: ' + error.message + '\n\nPlease check your Firestore Security Rules in the Firebase Console.');
            showToast('Failed to place order: ' + error.message, 'error');
            if (btn) {
                btn.disabled = false;
                btn.textContent = 'Place Order (ऑर्डर करें)';
            }
        }
    },

    // Initialize
    init() {
        this.render();
        const checkoutBtn = document.getElementById('btn-checkout');
        if (checkoutBtn) {
            checkoutBtn.addEventListener('click', () => this.checkout());
        }
    }
};

// Auto-init
document.addEventListener('DOMContentLoaded', () => {
    Auth.init().then(() => CartPage.init());
});
