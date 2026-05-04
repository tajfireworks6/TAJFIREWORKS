/* ============================================
   Theme & Settings Management
   ============================================ */

document.addEventListener('DOMContentLoaded', () => {
    // Inject Settings Drawer into body if it doesn't exist
    if (!document.getElementById('settings-modal')) {
        const settingsModalHTML = `
        <div class="settings-overlay" id="settings-modal">
            <div class="settings-drawer">
                <div class="settings-header">
                    <h3>⚙️ Settings</h3>
                    <button class="settings-close" id="close-settings" aria-label="Close Settings">
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                    </button>
                </div>
                
                <div class="settings-body">
                    <div class="settings-section">
                        <h4>Appearance</h4>
                        <div class="theme-options">
                            <button class="theme-btn" data-theme="dark">
                                <span>🌙</span> Dark Mode
                            </button>
                            <button class="theme-btn" data-theme="light">
                                <span>☀️</span> Light Mode
                            </button>
                        </div>
                    </div>

                    <div class="settings-section">
                        <h4>Accent Color</h4>
                        <div class="color-options">
                            <button class="color-btn" data-color="orange" style="--btn-color: #FF6B35;"></button>
                            <button class="color-btn" data-color="blue" style="--btn-color: #2874f0;"></button>
                            <button class="color-btn" data-color="purple" style="--btn-color: #8b5cf6;"></button>
                            <button class="color-btn" data-color="green" style="--btn-color: #10b981;"></button>
                        </div>
                    </div>

                    <div class="settings-section">
                        <h4>Layout Density</h4>
                        <div class="segmented-control">
                            <button class="segment-btn" data-density="comfortable">Comfortable</button>
                            <button class="segment-btn" data-density="compact">Compact</button>
                        </div>
                    </div>

                    <div class="settings-section">
                        <h4>Preferences</h4>
                        <div class="setting-toggle-row">
                            <div class="setting-info">
                                <span class="setting-name">Animations</span>
                                <span class="setting-desc">Enable smooth transitions & effects</span>
                            </div>
                            <label class="toggle-switch">
                                <input type="checkbox" id="toggle-animations" checked>
                                <span class="toggle-slider"></span>
                            </label>
                        </div>
                    </div>
                </div>
            </div>
        </div>`;
        document.body.insertAdjacentHTML('beforeend', settingsModalHTML);
    }

    const settingsModal = document.getElementById('settings-modal');
    const closeSettingsBtn = document.getElementById('close-settings');
    
    // Bind all settings buttons that might be in headers/menus
    document.querySelectorAll('.btn-settings').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            settingsModal.classList.add('show');
        });
    });

    if (closeSettingsBtn) {
        closeSettingsBtn.addEventListener('click', () => {
            settingsModal.classList.remove('show');
        });
    }

    // Close on overlay click
    if (settingsModal) {
        settingsModal.addEventListener('click', (e) => {
            if (e.target === settingsModal) {
                settingsModal.classList.remove('show');
            }
        });
    }

    // State management
    const htmlEl = document.documentElement;
    const savedTheme = localStorage.getItem('tajTheme') || 'dark';
    const savedColor = localStorage.getItem('tajColor') || 'orange';
    const savedDensity = localStorage.getItem('tajDensity') || 'comfortable';
    const savedAnimations = localStorage.getItem('tajAnimations');
    const animationsEnabled = savedAnimations === null ? true : savedAnimations === 'true';

    function applyTheme(theme) {
        htmlEl.setAttribute('data-theme', theme);
        localStorage.setItem('tajTheme', theme);
        
        // Update active state on buttons
        document.querySelectorAll('.theme-btn').forEach(btn => {
            if (btn.getAttribute('data-theme') === theme) {
                btn.classList.add('active');
            } else {
                btn.classList.remove('active');
            }
        });
    }

    function applyColor(color) {
        htmlEl.setAttribute('data-color', color);
        localStorage.setItem('tajColor', color);
        
        // Update active state on buttons
        document.querySelectorAll('.color-btn').forEach(btn => {
            if (btn.getAttribute('data-color') === color) {
                btn.classList.add('active');
            } else {
                btn.classList.remove('active');
            }
        });
    }

    function applyDensity(density) {
        htmlEl.setAttribute('data-density', density);
        localStorage.setItem('tajDensity', density);
        
        document.querySelectorAll('.segment-btn').forEach(btn => {
            if (btn.getAttribute('data-density') === density) {
                btn.classList.add('active');
            } else {
                btn.classList.remove('active');
            }
        });
    }

    function applyAnimations(enabled) {
        htmlEl.setAttribute('data-animations', enabled ? 'true' : 'false');
        localStorage.setItem('tajAnimations', enabled);
        
        const toggleEl = document.getElementById('toggle-animations');
        if (toggleEl) toggleEl.checked = enabled;
    }

    // Initial apply
    applyTheme(savedTheme);
    applyColor(savedColor);
    applyDensity(savedDensity);
    applyAnimations(animationsEnabled);

    // Event listeners
    document.querySelectorAll('.theme-btn').forEach(btn => {
        btn.addEventListener('click', () => applyTheme(btn.getAttribute('data-theme')));
    });

    document.querySelectorAll('.color-btn').forEach(btn => {
        btn.addEventListener('click', () => applyColor(btn.getAttribute('data-color')));
    });

    document.querySelectorAll('.segment-btn').forEach(btn => {
        btn.addEventListener('click', () => applyDensity(btn.getAttribute('data-density')));
    });

    const toggleAnimations = document.getElementById('toggle-animations');
    if (toggleAnimations) {
        toggleAnimations.addEventListener('change', (e) => applyAnimations(e.target.checked));
    }
});
