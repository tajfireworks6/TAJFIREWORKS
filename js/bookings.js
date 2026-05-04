/* ============================================
   Taj Fireworks — Bookings Module
   ============================================ */

const Bookings = {
    statusCache: {},

    // Submit new booking
    async submitBooking(formData) {
        if (!Auth.currentUser) {
            showToast('Please sign in to book', 'error');
            window.location.href = 'login.html';
            return;
        }

        try {
            const bookingId = 'BK-' + Date.now() + '-' + Math.random().toString(36).substr(2, 5).toUpperCase();
            const bookingData = {
                bookingId: bookingId,
                userId: Auth.currentUser.uid,
                name: formData.name,
                phone: formData.phone,
                eventDate: formData.eventDate,
                eventTime: formData.eventTime,
                location: formData.location,
                package: formData.package,
                budget: formData.budget || 0,
                needLabour: formData.needLabour || false,
                labourCharge: formData.needLabour ? 600 : 0,
                notes: formData.notes || '',
                date: new Date().toISOString(),
                status: '1'
            };

            await initFirebase();
            await db.collection('weddingBookings').add(bookingData);

            // Send to Google Sheets
            try {
                await fetch(APPS_SCRIPT_URL, {
                    method: 'POST',
                    mode: 'no-cors',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        type: 'booking',
                        data: {
                            bookingId: bookingData.bookingId,
                            name: bookingData.name,
                            phone: bookingData.phone,
                            eventDate: bookingData.eventDate,
                            eventTime: bookingData.eventTime,
                            location: bookingData.location,
                            package: bookingData.package,
                            budget: bookingData.budget,
                            needLabour: bookingData.needLabour,
                            labourCharge: bookingData.labourCharge,
                            notes: bookingData.notes,
                            status: bookingData.status
                        }
                    })
                });
            } catch (sheetError) {
                console.warn('Google Sheets sync failed (non-critical):', sheetError);
            }

            showToast('Booking submitted successfully! 🎉', 'success');
            return bookingData;

        } catch (error) {
            console.error('Booking error:', error);
            alert('Firebase Database Error: ' + error.message + '\n\nPlease check your Firestore Security Rules.');
            showToast('Failed to submit booking: ' + error.message, 'error');
            throw error;
        }
    },

    // Fetch user bookings
    async fetchBookings() {
        if (!Auth.currentUser) return [];

        try {
            await initFirebase();
            const snapshot = await db.collection('weddingBookings')
                .where('userId', '==', Auth.currentUser.uid)
                .get();

            const bookings = snapshot.docs.map(doc => ({
                docId: doc.id,
                ...doc.data()
            }));

            // Sort by date descending client-side to avoid Firestore Index requirement
            return bookings.sort((a, b) => new Date(b.date) - new Date(a.date));
        } catch (error) {
            console.error('Error fetching bookings:', error);
            alert('Firebase Fetch Error: ' + error.message + '\n\nPlease verify your Firestore rules allow reading from /weddingBookings');
            return [];
        }
    },

    // Fetch status from Google Sheets
    async fetchSheetStatus(bookingId) {
        const cached = this.statusCache[bookingId];
        if (cached && (Date.now() - cached.timestamp < STATUS_CACHE_DURATION)) {
            return cached.status;
        }

        try {
            const response = await fetch(`${APPS_SCRIPT_URL}?type=booking&id=${encodeURIComponent(bookingId)}`);
            const data = await response.json();
            if (data && data.status && data.status !== 'Not Found') {
                this.statusCache[bookingId] = {
                    status: data.status,
                    timestamp: Date.now()
                };
                return data.status;
            }
        } catch (error) {
            console.warn('Sheet status fetch failed for', bookingId, error);
        }
        return null;
    },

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
        
        // Default fallback
        return { text: status || 'Pending', class: 'pending' };
    },

    // Render bookings list
    renderBookings(bookings) {
        const listEl = document.getElementById('bookings-list');
        const emptyEl = document.getElementById('bookings-empty');
        const loaderEl = document.getElementById('bookings-loader');

        if (loaderEl) loaderEl.remove();

        if (!listEl && !emptyEl) return; // Exit if elements don't exist on this page

        if (bookings.length === 0) {
            if (listEl) listEl.innerHTML = '';
            if (emptyEl) emptyEl.style.display = 'block';
            return;
        }

        if (emptyEl) emptyEl.style.display = 'none';
        if (listEl) listEl.style.display = 'block';

        listEl.innerHTML = bookings.map((booking, index) => {
            const statusInfo = this.normalizeStatus(booking.status);
            return `
                <div class="booking-card" style="animation-delay: ${index * 0.1}s" id="booking-${booking.bookingId}">
                    <div class="booking-card-header">
                        <span class="booking-id">${booking.bookingId}</span>
                        <span class="status-badge ${statusInfo.class}" id="bstatus-${booking.bookingId}">${statusInfo.text}</span>
                    </div>
                    <div class="booking-details">
                        <div class="booking-detail"><span class="booking-detail-label">Name</span><span class="booking-detail-value">${booking.name}</span></div>
                        <div class="booking-detail"><span class="booking-detail-label">Phone</span><span class="booking-detail-value">${booking.phone}</span></div>
                        <div class="booking-detail"><span class="booking-detail-label">Event Date</span><span class="booking-detail-value">${booking.eventDate}</span></div>
                        <div class="booking-detail"><span class="booking-detail-label">Event Time</span><span class="booking-detail-value">${booking.eventTime}</span></div>
                        <div class="booking-detail"><span class="booking-detail-label">Location</span><span class="booking-detail-value">${booking.location}</span></div>
                        <div class="booking-detail"><span class="booking-detail-label">Package</span><span class="booking-detail-value">${booking.package}</span></div>
                        <div class="booking-detail"><span class="booking-detail-label">Budget</span><span class="booking-detail-value">₹${Number(booking.budget).toLocaleString('en-IN')}</span></div>
                        ${booking.needLabour ? `<div class="booking-detail"><span class="booking-detail-label">Labour Charge</span><span class="booking-detail-value">₹600</span></div>` : ''}
                        ${booking.notes ? `<div class="booking-detail"><span class="booking-detail-label">Notes</span><span class="booking-detail-value">${booking.notes}</span></div>` : ''}
                    </div>
                </div>
            `;
        }).join('');

        bookings.forEach(booking => {
            this.fetchSheetStatus(booking.bookingId).then(sheetStatus => {
                if (sheetStatus) {
                    const badgeEl = document.getElementById(`bstatus-${booking.bookingId}`);
                    if (badgeEl) {
                        const info = this.normalizeStatus(sheetStatus);
                        badgeEl.className = `status-badge ${info.class}`;
                        badgeEl.textContent = info.text;
                    }
                }
            });
        });
    },

    // Initialize form
    initForm() {
        const form = document.getElementById('booking-form');
        if (!form) return;

        form.addEventListener('submit', async (e) => {
            e.preventDefault();

            const btn = document.getElementById('btn-submit-booking');
            if (btn) { btn.disabled = true; btn.textContent = 'Submitting...'; }

            try {
                const formData = {
                    name: document.getElementById('booking-name').value.trim(),
                    phone: document.getElementById('booking-phone').value.trim(),
                    eventDate: document.getElementById('booking-date').value,
                    eventTime: document.getElementById('booking-time').value,
                    location: document.getElementById('booking-location').value.trim(),
                    package: document.getElementById('booking-package').value,
                    budget: parseFloat(document.getElementById('booking-budget').value) || 0,
                    needLabour: document.getElementById('booking-labour').checked,
                    notes: document.getElementById('booking-notes').value.trim()
                };

                const termsChecked = document.getElementById('booking-terms')?.checked;
                if (!termsChecked) {
                    showToast('Please agree to the Terms & Conditions', 'error');
                    return;
                }

                await this.submitBooking(formData);
                form.reset();

                // Refresh bookings list
                const bookings = await this.fetchBookings();
                this.renderBookings(bookings);

            } catch (error) {
                // Error already shown by submitBooking
            } finally {
                if (btn) { btn.disabled = false; btn.textContent = 'Submit Booking'; }
            }
        });
    },

    // Full init
    async init() {
        const authRequired = document.getElementById('auth-required-booking');
        const formSection = document.getElementById('booking-form');
        const myBookingsSection = document.getElementById('my-bookings-section');

        const user = await Auth.init();

        if (!user) {
            if (authRequired) authRequired.style.display = 'block';
            if (formSection) formSection.style.display = 'none';
            if (myBookingsSection) myBookingsSection.style.display = 'none';
            return;
        }

        if (authRequired) authRequired.style.display = 'none';
        if (formSection) formSection.style.display = 'block';

        // If we are not on the bookings page, just fetch for other scripts to use
        if (!document.getElementById('booking-form') && !document.getElementById('my-bookings-section')) {
            return;
        }

        this.initForm();
        const bookings = await this.fetchBookings();

        // --- DIAGNOSTIC DEBUG REMOVED ---

        this.renderBookings(bookings);
    }
};

document.addEventListener('DOMContentLoaded', () => {
    Bookings.init();
});
