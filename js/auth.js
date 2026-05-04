/* ============================================
   Taj Fireworks — Authentication Module
   ============================================ */

const Auth = {
    currentUser: null,

    // Initialize auth state listener
    init() {
        // Demo mode — no auth
        if (IS_DEMO_MODE) {
            this.updateUI(null);
            return Promise.resolve(null);
        }

        return initFirebase().then(() => {
            return new Promise((resolve) => {
                auth.onAuthStateChanged((user) => {
                    Auth.currentUser = user;
                    Auth.updateUI(user);
                    resolve(user);
                });
            });
        }).catch((err) => {
            console.warn('Auth init failed:', err);
            this.updateUI(null);
            return null;
        });
    },

    // Google Sign-In
    signIn() {
        if (IS_DEMO_MODE) {
            showToast('Demo mode — configure Firebase to enable sign-in', 'info');
            return Promise.reject(new Error('Demo mode'));
        }
        const provider = new firebase.auth.GoogleAuthProvider();
        return auth.signInWithPopup(provider).then((result) => {
            showToast('Welcome, ' + result.user.displayName + '!', 'success');
            return result.user;
        }).catch((error) => {
            console.error('Sign-in error:', error);
            if (error.code !== 'auth/popup-closed-by-user') {
                showToast('Sign-in failed. Please try again.', 'error');
            }
            throw error;
        });
    },

    // Sign Out
    signOut() {
        if (IS_DEMO_MODE) {
            showToast('Demo mode — not signed in', 'info');
            return Promise.resolve();
        }
        return auth.signOut().then(() => {
            showToast('Signed out successfully', 'info');
        }).catch((error) => {
            console.error('Sign-out error:', error);
            showToast('Sign-out failed', 'error');
        });
    },

    // Update header UI based on auth state
    updateUI(user) {
        const profileEl = document.getElementById('user-profile');
        const loginBtn = document.getElementById('btn-login-link');
        const avatarEl = document.getElementById('user-avatar');
        const nameEl = document.getElementById('user-name');

        if (!profileEl || !loginBtn) return;

        if (user) {
            profileEl.style.display = 'flex';
            loginBtn.style.display = 'none';
            if (avatarEl) avatarEl.src = user.photoURL || '';
            if (nameEl) nameEl.textContent = user.displayName || 'User';
        } else {
            profileEl.style.display = 'none';
            loginBtn.style.display = 'inline-flex';
        }
    },

    // Check if user is authenticated
    requireAuth() {
        if (!Auth.currentUser) {
            if (IS_DEMO_MODE) {
                showToast('Demo mode — sign in is disabled. Configure Firebase to enable.', 'info');
            } else {
                window.location.href = 'login.html';
            }
            return false;
        }
        return true;
    }
};

// Attach logout button event
document.addEventListener('DOMContentLoaded', () => {
    const logoutBtn = document.getElementById('btn-logout');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => Auth.signOut());
    }
});
