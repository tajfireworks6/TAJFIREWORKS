/* ============================================
   Taj Fireworks — UI Utilities Module
   ============================================ */

// ---- Toast Notifications ----
function showToast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `toast ${type}`;

    const icons = {
        success: '✅',
        error: '❌',
        info: 'ℹ️'
    };

    toast.innerHTML = `<span>${icons[type] || 'ℹ️'}</span><span>${message}</span>`;
    container.appendChild(toast);

    // Auto remove
    setTimeout(() => {
        toast.classList.add('toast-exit');
        setTimeout(() => toast.remove(), 300);
    }, 3500);
}

// ---- Header Scroll Effect ----
function initHeaderScroll() {
    const header = document.getElementById('main-header');
    if (!header) return;

    let lastScroll = 0;
    window.addEventListener('scroll', () => {
        const currentScroll = window.scrollY;
        header.classList.toggle('scrolled', currentScroll > 50);
        lastScroll = currentScroll;
    }, { passive: true });
}

// ---- Mobile Menu Toggle ----
function initMobileMenu() {
    const hamburger = document.getElementById('hamburger-btn');
    const mobileNav = document.getElementById('mobile-nav');
    if (!hamburger || !mobileNav) return;

    hamburger.addEventListener('click', () => {
        hamburger.classList.toggle('active');
        mobileNav.classList.toggle('open');
    });

    // Close on link click
    mobileNav.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', () => {
            hamburger.classList.remove('active');
            mobileNav.classList.remove('open');
        });
    });

    // Close on outside click
    document.addEventListener('click', (e) => {
        if (!hamburger.contains(e.target) && !mobileNav.contains(e.target)) {
            hamburger.classList.remove('active');
            mobileNav.classList.remove('open');
        }
    });
}

// ---- Hero Particles ----
function initHeroParticles() {
    const container = document.getElementById('hero-particles');
    if (!container) return;

    const colors = ['#3b82f6', '#f59e0b', '#22c55e', '#ec4899', '#8b5cf6', '#06b6d4'];

    for (let i = 0; i < 40; i++) {
        const particle = document.createElement('div');
        particle.className = 'particle';
        const size = Math.random() * 5 + 2;
        const color = colors[Math.floor(Math.random() * colors.length)];

        particle.style.cssText = `
            width: ${size}px;
            height: ${size}px;
            background: ${color};
            left: ${Math.random() * 100}%;
            animation-duration: ${Math.random() * 10 + 6}s;
            animation-delay: ${Math.random() * 8}s;
            box-shadow: 0 0 ${size * 3}px ${color};
        `;
        container.appendChild(particle);
    }
}

// ---- Firework Animation (Hero) ----
function initFireworkAnimation() {
    const container = document.getElementById('firework-anim');
    if (!container) return;

    const colors = ['#3b82f6', '#f59e0b', '#22c55e', '#ec4899', '#8b5cf6'];

    function createBurst() {
        const burst = document.createElement('div');
        burst.className = 'fw-burst';
        const size = Math.random() * 30 + 10;
        const color = colors[Math.floor(Math.random() * colors.length)];

        burst.style.cssText = `
            width: ${size}px;
            height: ${size}px;
            background: radial-gradient(circle, ${color}, transparent);
            top: ${Math.random() * 80 + 10}%;
            left: ${Math.random() * 80 + 10}%;
            animation-duration: ${Math.random() * 2 + 1.5}s;
            animation-delay: ${Math.random() * 0.5}s;
        `;

        container.appendChild(burst);
        setTimeout(() => burst.remove(), 3500);
    }

    // Create initial bursts
    for (let i = 0; i < 5; i++) {
        setTimeout(() => createBurst(), i * 300);
    }

    // Continuous bursts
    setInterval(() => {
        createBurst();
    }, 800);
}

// ---- Custom Confirm Modal ----
const UI = {
    showConfirm(title, message, confirmText = 'Yes', cancelText = 'No') {
        return new Promise((resolve) => {
            // Create modal elements
            const overlay = document.createElement('div');
            overlay.className = 'modal-overlay';
            
            const modal = document.createElement('div');
            modal.className = 'confirm-modal';
            
            modal.innerHTML = `
                <div class="modal-content">
                    <div class="modal-icon">⚠️</div>
                    <h3 class="modal-title">${title}</h3>
                    <p class="modal-message">${message.replace(/\n/g, '<br>')}</p>
                    <div class="modal-actions">
                        <button class="btn btn-outline modal-cancel">${cancelText}</button>
                        <button class="btn btn-primary modal-confirm" style="background: #ef4444; border-color: #ef4444;">${confirmText}</button>
                    </div>
                </div>
            `;
            
            overlay.appendChild(modal);
            document.body.appendChild(overlay);
            
            // Trigger animation
            setTimeout(() => overlay.classList.add('show'), 10);
            
            // Event listeners
            const handleAction = (val) => {
                overlay.classList.remove('show');
                setTimeout(() => overlay.remove(), 300);
                resolve(val);
            };
            
            modal.querySelector('.modal-confirm').onclick = () => handleAction(true);
            modal.querySelector('.modal-cancel').onclick = () => handleAction(false);
            overlay.onclick = (e) => { if (e.target === overlay) handleAction(false); };
        });
    }
};

// ---- Smooth Scroll ----
function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const href = this.getAttribute('href');
            if (href === '#') return; // Ignore empty anchor links
            
            try {
                const target = document.querySelector(href);
                if (target) {
                    e.preventDefault();
                    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }
            } catch (err) {
                // Ignore invalid selectors
            }
        });
    });
}

// ---- Initialize All UI ----
document.addEventListener('DOMContentLoaded', () => {
    initHeaderScroll();
    initMobileMenu();
    initHeroParticles();
    initFireworkAnimation();
    initSmoothScroll();
    
    // Create toast container if it doesn't exist
    if (!document.getElementById('toast-container')) {
        const container = document.createElement('div');
        container.id = 'toast-container';
        container.className = 'toast-container';
        document.body.appendChild(container);
    }
});
