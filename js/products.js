const Products = {
    allProducts: [],
    searchQuery: '',
    filters: {
        categories: [],
        stockOnly: false,
        sort: 'default'
    },

    // Fetch products from Firestore or demo data
    async fetchProducts() {
        if (IS_DEMO_MODE) {
            this.allProducts = DEMO_PRODUCTS;
            return this.allProducts;
        }

        try {
            await initFirebase();
            const snapshot = await db.collection('products').get();
            this.allProducts = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            }));
            return this.allProducts;
        } catch (error) {
            console.error('Error fetching products:', error);
            showToast('Using demo products (Firebase not connected)', 'info');
            this.allProducts = DEMO_PRODUCTS;
            return this.allProducts;
        }
    },

    // Get products filtered by search, multiple categories, and stock
    getFilteredProducts() {
        let products = [...this.allProducts];

        // Apply search filter
        if (this.searchQuery) {
            const query = this.searchQuery.toLowerCase();
            products = products.filter(p =>
                (p.name && p.name.toLowerCase().includes(query)) ||
                (p.description && p.description.toLowerCase().includes(query)) ||
                (p.category && p.category.toLowerCase().includes(query))
            );
        }

        // Apply Category filter (Multi-select)
        if (this.filters.categories.length > 0) {
            products = products.filter(p => this.filters.categories.includes(p.category));
        }

        // Apply Stock filter
        if (this.filters.stockOnly) {
            products = products.filter(p => p.stock > 0);
        }

        // Apply Sorting
        if (this.filters.sort === 'price-low') {
            products.sort((a, b) => a.price - b.price);
        } else if (this.filters.sort === 'price-high') {
            products.sort((a, b) => b.price - a.price);
        }

        return products;
    },

    // Render product cards
    renderProducts(products) {
        const grid = document.getElementById('products-grid');
        if (!grid) return;

        // Remove loader
        const loader = document.getElementById('products-loader');
        if (loader) loader.remove();

        if (products.length === 0) {
            grid.innerHTML = `
                <div class="no-products">
                    <div class="empty-icon">🎇</div>
                    <h3>No products found</h3>
                    <p>Try adjusting your filters or search term</p>
                </div>
            `;
            return;
        }

        grid.innerHTML = products.map((product, index) => {
            const imageUrl = (product.images && product.images.length > 0) 
                ? product.images[0] 
                : 'https://placehold.co/400x300/1a1f35/94a3b8?text=No+Image';
            const inStock = product.stock > 0;

            return `
                <div class="product-card" style="animation-delay: ${index * 0.04}s" 
                     onclick="localStorage.setItem('currentProductId', '${product.id}'); window.location.href='product.html?id=${product.id}'">
                    <div class="product-card-image">
                        <img src="${imageUrl}" alt="${product.name}" loading="lazy">
                        <span class="product-card-category">${product.category || 'General'}</span>
                        <span class="product-card-stock ${inStock ? 'in-stock' : 'out-of-stock'}">
                            ${inStock ? 'In Stock' : 'Out of Stock'}
                        </span>
                    </div>
                    <div class="product-card-body">
                        <h3 class="product-card-name">${product.name}</h3>
                        <p class="product-card-desc">${product.description || ''}</p>
                        <div class="product-card-footer">
                            <span class="product-card-price">₹${product.price?.toLocaleString('en-IN') || '0'}</span>
                            ${inStock ? `
                                <button class="btn-add-cart" onclick="event.stopPropagation(); Products.addToCart('${product.id}')">
                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
                                    <span>Add (जोड़ें)</span>
                                </button>
                            ` : ''}
                        </div>
                    </div>
                </div>
            `;
        }).join('');
    },

    addToCart(productId) {
        const product = this.allProducts.find(p => p.id === productId);
        if (product) {
            Cart.addItem(product);
        }
    },

    updateResultsCount(count) {
        const countEl = document.getElementById('search-results-count');
        if (!countEl) return;
        if (this.searchQuery) {
            countEl.style.display = 'block';
            countEl.textContent = count > 0
                ? `${count} product${count > 1 ? 's' : ''} found`
                : 'No products found';
        } else {
            countEl.style.display = 'none';
        }
    },

    initSearch() {
        const searchInput = document.getElementById('product-search');
        const clearBtn = document.getElementById('search-clear');
        if (!searchInput) return;

        searchInput.addEventListener('input', (e) => {
            const value = e.target.value.trim();
            if (clearBtn) clearBtn.style.display = value ? 'flex' : 'none';
            this.searchQuery = value;
            this.applyAllFilters();
        });

        if (clearBtn) {
            clearBtn.addEventListener('click', () => {
                searchInput.value = '';
                clearBtn.style.display = 'none';
                this.searchQuery = '';
                this.applyAllFilters();
            });
        }
    },

    initFilterDrawer() {
        const drawer = document.getElementById('filter-drawer');
        const openBtn = document.getElementById('btn-filter-trigger');
        const closeBtn = document.getElementById('close-filter-drawer');
        const applyBtn = document.getElementById('btn-apply-filters');
        const resetBtn = document.getElementById('btn-reset-filters');

        if (!drawer || !openBtn) return;

        openBtn.addEventListener('click', () => drawer.classList.add('show'));
        closeBtn?.addEventListener('click', () => drawer.classList.remove('show'));
        drawer.addEventListener('click', (e) => {
            if (e.target === drawer) drawer.classList.remove('show');
        });

        applyBtn?.addEventListener('click', () => {
            this.updateFilterState();
            this.applyAllFilters();
            drawer.classList.remove('show');
            showToast('Filters applied!', 'success');
        });

        resetBtn?.addEventListener('click', () => {
            this.resetFilterUI();
            this.updateFilterState();
            this.applyAllFilters();
            showToast('Filters reset', 'info');
        });
    },

    updateFilterState() {
        // Categories
        const catCheckboxes = document.querySelectorAll('#filter-category-options input:checked');
        this.filters.categories = Array.from(catCheckboxes).map(cb => cb.value);

        // Sort
        const sortRadio = document.querySelector('input[name="sort"]:checked');
        this.filters.sort = sortRadio ? sortRadio.value : 'default';

        // Stock
        const stockOnly = document.getElementById('filter-stock-only');
        this.filters.stockOnly = stockOnly ? stockOnly.checked : false;
    },

    resetFilterUI() {
        document.querySelectorAll('#filter-category-options input').forEach(cb => cb.checked = false);
        document.querySelector('input[name="sort"][value="default"]').checked = true;
        const stockOnly = document.getElementById('filter-stock-only');
        if (stockOnly) stockOnly.checked = false;
    },

    applyAllFilters() {
        const filtered = this.getFilteredProducts();
        this.renderProducts(filtered);
        this.updateResultsCount(filtered.length);
    },

    async init() {
        await this.fetchProducts();
        this.renderProducts(this.allProducts);
        this.initSearch();
        this.initFilterDrawer();
    }
};

// Helper for external calls (like from footer)
function filterCategory(category) {
    const section = document.getElementById('products-section');
    if (section) section.scrollIntoView({ behavior: 'smooth' });

    Products.filters.categories = [category];
    
    // Sync UI
    document.querySelectorAll('#filter-category-options input').forEach(cb => {
        cb.checked = (cb.value === category);
    });

    Products.applyAllFilters();
}
