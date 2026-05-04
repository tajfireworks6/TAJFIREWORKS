/* ============================================
   Taj Fireworks — Main App Entry Point
   ============================================ */

document.addEventListener('DOMContentLoaded', async () => {
    try {
        // Initialize auth first
        await Auth.init();

        // Initialize products (index page only)
        if (typeof Products !== 'undefined') {
            await Products.init();
        }

    } catch (error) {
        console.error('App initialization error:', error);
    }
});
