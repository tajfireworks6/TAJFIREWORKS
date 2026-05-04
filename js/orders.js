/* ============================================
   Taj Fireworks — Orders Module
   ============================================ */

const Orders = {
    statusCache: {},

    // Fetch user orders from Firestore
    async fetchOrders() {
        if (!Auth.currentUser) return [];

        try {
            await initFirebase();
            const snapshot = await db.collection('orders')
                .where('userId', '==', Auth.currentUser.uid)
                .get();

            const orders = snapshot.docs.map(doc => ({
                docId: doc.id,
                ...doc.data()
            }));

            // Sort by date descending client-side to avoid Firestore Index requirement
            return orders.sort((a, b) => new Date(b.date) - new Date(a.date));
        } catch (error) {
            console.error('Error fetching orders:', error);
            alert('Firebase Fetch Error: ' + error.message + '\n\nPlease verify your Firestore rules allow reading from /orders');
            showToast('Failed to load orders: ' + error.message, 'error');
            return [];
        }
    },

    // Fetch status from Google Sheets (with caching)
    async fetchSheetStatus(orderId) {
        // Check cache
        const cached = this.statusCache[orderId];
        if (cached && (Date.now() - cached.timestamp < STATUS_CACHE_DURATION)) {
            return cached.status;
        }

        try {
            const response = await fetch(`${APPS_SCRIPT_URL}?type=order&id=${encodeURIComponent(orderId)}`);
            const data = await response.json();

            if (data && data.status && data.status !== 'Not Found') {
                this.statusCache[orderId] = {
                    status: data.status,
                    timestamp: Date.now()
                };
                return data.status;
            }
        } catch (error) {
            console.warn('Sheet status fetch failed for', orderId, error);
        }

        return null;
    },

    // Normalize numeric codes and text variations to standard status info
    normalizeStatus(status) {
        const s = String(status || '').toLowerCase().trim();
        
        // 1 = Pending / Requested
        if (s === '1' || s.includes('pending') || s.includes('request')) {
            return { text: 'Requested (पेंडिंग)', class: 'pending' };
        }
        // 2 = Success / Successful
        if (s === '2' || s.includes('success') || s.includes('secss') || s.includes('accept')) {
            return { text: 'Success (सफल)', class: 'accepted' };
        }
        // 3 = Delivered / Shipped
        if (s === '3' || s.includes('deliv') || s.includes('dilv') || s.includes('ship')) {
            return { text: 'Delivered (डिलीवर)', class: 'shipped' };
        }
        // Rejected / Deleted
        if (s === 'rejected' || s === 'cancelled' || s === 'deleted') {
            return { text: 'Cancelled', class: 'rejected' };
        }
        
        // Default fallback (uses their text but pending color)
        return { text: status || 'Pending', class: 'pending' };
    },

    // Check if order can be cancelled (within 24 hours and status is "1")
    canCancel(dateStr, status) {
        if (status !== '1' && String(status).toLowerCase() !== 'pending') return false;
        try {
            const orderDate = new Date(dateStr).getTime();
            const now = Date.now();
            const diff = now - orderDate;
            return diff < (24 * 60 * 60 * 1000); // 24 hours
        } catch {
            return false;
        }
    },

    // Cancel an order
    async cancelOrder(docId, orderId) {
        const title = 'Delete Order?';
        const message = `⚠️ WARNING / चेतावनी ⚠️\n\nThis will permanently DELETE order ${orderId}. This action CANNOT be undone.\n\nयह आपके ऑर्डर ${orderId} को स्थायी रूप से हटा देगा। इसे वापस नहीं लाया जा सकता।\n\nAre you absolutely sure? (क्या आप सुनिश्चित हैं?)`;
        
        const confirmed = await UI.showConfirm(title, message, 'Delete Order', 'Go Back');
        if (!confirmed) return;

        try {
            await initFirebase();
            await db.collection('orders').doc(docId).delete();

            // Also try to sync with Sheets if possible
            try {
                await fetch(APPS_SCRIPT_URL, {
                    method: 'POST',
                    mode: 'no-cors',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        type: 'cancel_order',
                        data: { orderId: orderId, status: 'Deleted' }
                    })
                });
            } catch {}

            showToast('Order deleted successfully', 'info');
            this.init(); // Re-fetch and re-render
        } catch (error) {
            console.error('Deletion error:', error);
            showToast('Failed to delete order: ' + error.message, 'error');
        }
    },

    // Format date
    formatDate(dateStr) {
        try {
            const d = new Date(dateStr);
            return d.toLocaleDateString('en-IN', {
                day: 'numeric',
                month: 'short',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            });
        } catch {
            return dateStr;
        }
    },

    // Render unified list of orders and bookings
    renderUnified(items) {
        const listEl = document.getElementById('unified-list');
        const emptyEl = document.getElementById('unified-empty');
        const loaderEl = document.getElementById('unified-loader');

        if (loaderEl) loaderEl.remove();

        if (items.length === 0) {
            if (listEl) listEl.style.display = 'none';
            if (emptyEl) emptyEl.style.display = 'block';
            return;
        }

        if (emptyEl) emptyEl.style.display = 'none';
        if (listEl) listEl.style.display = 'block';

        listEl.innerHTML = items.map((item, index) => {
            const statusInfo = this.normalizeStatus(item.status);
            
            if (item.type === 'order') {
                const products = item.items || [];
                return `
                    <div class="order-card" style="animation-delay: ${index * 0.1}s" id="order-${item.orderId}">
                        <div class="order-card-header">
                            <div>
                                <span class="order-id">🛍️ Order: ${item.orderId}</span>
                                <span class="order-date">${this.formatDate(item.date)}</span>
                            </div>
                            <span class="status-badge ${statusInfo.class}" id="status-${item.orderId}">${statusInfo.text}</span>
                        </div>
                        <div class="order-card-body">
                            <div class="order-items">
                                ${products.map(p => `
                                    <div class="order-item">
                                        <div class="order-item-img">
                                            <img src="${p.image || 'https://placehold.co/100x100/1a1f35/94a3b8?text=Item'}" alt="${p.name}" loading="lazy">
                                        </div>
                                        <span class="order-item-name">${p.name}</span>
                                        <span class="order-item-qty">×${p.qty}</span>
                                        <span class="order-item-price">₹${(p.price * p.qty).toLocaleString('en-IN')}</span>
                                    </div>
                                `).join('')}
                            </div>
                            ${item.address ? `<div class="order-address">📍 ${item.address}</div>` : ''}
                            ${item.phone ? `<div class="order-address">📱 ${item.phone}</div>` : ''}
                            ${item.pinCode ? `<div class="order-address">📮 ${item.pinCode}</div>` : ''}
                        </div>
                        <div class="order-card-footer">
                            <div class="order-summary-details">
                                ${item.deliveryCharge > 0 ? `<span class="order-delivery">Delivery: ₹${item.deliveryCharge}</span>` : ''}
                                <div style="display: flex; justify-content: space-between; align-items: center; width: 100%; margin-top: 8px;">
                                    ${this.canCancel(item.date, item.status) ? 
                                        `<button class="btn-cancel" onclick="Orders.cancelOrder('${item.docId}', '${item.orderId}')">Cancel Order (रद्द करें)</button>` : 
                                        '<span></span>'
                                    }
                                    <span class="order-total">Total: ₹${item.totalPrice?.toLocaleString('en-IN') || '0'}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                `;
            } else if (item.type === 'booking') {
                return `
                    <div class="booking-card" style="animation-delay: ${index * 0.1}s" id="booking-${item.bookingId}">
                        <div class="booking-card-header">
                            <div>
                                <span class="booking-id">🎇 Booking: ${item.bookingId}</span>
                                <span class="order-date">${this.formatDate(item.date)}</span>
                            </div>
                            <span class="status-badge ${statusInfo.class}" id="bstatus-${item.bookingId}">${statusInfo.text}</span>
                        </div>
                        <div class="booking-details">
                            <div class="booking-detail"><span class="booking-detail-label">Name</span><span class="booking-detail-value">${item.name}</span></div>
                            <div class="booking-detail"><span class="booking-detail-label">Phone</span><span class="booking-detail-value">${item.phone}</span></div>
                            <div class="booking-detail"><span class="booking-detail-label">Event Date</span><span class="booking-detail-value">${item.eventDate}</span></div>
                            <div class="booking-detail"><span class="booking-detail-label">Event Time</span><span class="booking-detail-value">${item.eventTime}</span></div>
                            <div class="booking-detail"><span class="booking-detail-label">Location</span><span class="booking-detail-value">${item.location}</span></div>
                            <div class="booking-detail"><span class="booking-detail-label">Package</span><span class="booking-detail-value">${item.package}</span></div>
                            <div class="booking-detail"><span class="booking-detail-label">Budget</span><span class="booking-detail-value">₹${Number(item.budget).toLocaleString('en-IN')}</span></div>
                            ${item.needLabour ? `<div class="booking-detail"><span class="booking-detail-label">Labour Charge</span><span class="booking-detail-value">₹600</span></div>` : ''}
                            ${item.notes ? `<div class="booking-detail"><span class="booking-detail-label">Notes</span><span class="booking-detail-value">${item.notes}</span></div>` : ''}
                        </div>
                    </div>
                `;
            }
        }).join('');

        // Fetch live status for both
        items.forEach(item => {
            if (item.type === 'order') {
                this.fetchSheetStatus(item.orderId).then(sheetStatus => {
                    if (sheetStatus) {
                        const badgeEl = document.getElementById(`status-${item.orderId}`);
                        if (badgeEl) {
                            const info = this.normalizeStatus(sheetStatus);
                            badgeEl.className = `status-badge ${info.class}`;
                            badgeEl.textContent = info.text;
                        }
                    }
                });
            } else if (item.type === 'booking') {
                if (typeof Bookings !== 'undefined') {
                    Bookings.fetchSheetStatus(item.bookingId).then(sheetStatus => {
                        if (sheetStatus) {
                            const badgeEl = document.getElementById(`bstatus-${item.bookingId}`);
                            if (badgeEl) {
                                const info = this.normalizeStatus(sheetStatus);
                                badgeEl.className = `status-badge ${info.class}`;
                                badgeEl.textContent = info.text;
                            }
                        }
                    });
                }
            }
        });
    },

    // Initialize
    async init() {
        const authRequired = document.getElementById('auth-required');
        const listEl = document.getElementById('unified-list');

        const user = await Auth.init();

        if (!user) {
            if (authRequired) authRequired.style.display = 'block';
            if (listEl) listEl.style.display = 'none';
            return;
        }

        // Fetch Orders
        let orders = await this.fetchOrders();
        orders = orders.map(o => ({ ...o, type: 'order' }));
        
        // Fetch Bookings
        let bookings = [];
        if (typeof Bookings !== 'undefined') {
            bookings = await Bookings.fetchBookings();
            bookings = bookings.map(b => ({ ...b, type: 'booking' }));
        }

        // Merge and Sort
        const combined = [...orders, ...bookings].sort((a, b) => new Date(b.date) - new Date(a.date));

        this.renderUnified(combined);
    }
};

// Auto-init
document.addEventListener('DOMContentLoaded', () => {
    Orders.init();
});
