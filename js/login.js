/* ============================================
   Taj Fireworks — Login Page Module
   ============================================ */

document.addEventListener('DOMContentLoaded', () => {
    // Create particles
    createLoginParticles();

    // Initialize Firebase and check auth
    initFirebase().then(() => {
        auth.onAuthStateChanged((user) => {
            if (user) {
                // Already logged in, redirect to home
                window.location.href = 'index.html';
            }
        });
    });

    // Google Sign-In button
    const googleBtn = document.getElementById('btn-google-signin');
    if (googleBtn) {
        googleBtn.addEventListener('click', async () => {
            googleBtn.disabled = true;
            googleBtn.innerHTML = `
                <div class="loader-spinner" style="width:20px;height:20px;border-width:2px;"></div>
                Signing in...
            `;
            try {
                await initFirebase();
                const provider = new firebase.auth.GoogleAuthProvider();
                await auth.signInWithPopup(provider);
                // onAuthStateChanged will handle redirect
            } catch (error) {
                console.error('Sign-in error:', error);
                googleBtn.disabled = false;
                googleBtn.innerHTML = `
                    <svg width="20" height="20" viewBox="0 0 48 48"><path fill="#FFC107" d="M43.611,20.083H42V20H24v8h11.303c-1.649,4.657-6.08,8-11.303,8c-6.627,0-12-5.373-12-12c0-6.627,5.373-12,12-12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C12.955,4,4,12.955,4,24c0,11.045,8.955,20,20,20c11.045,0,20-8.955,20-20C44,22.659,43.862,21.35,43.611,20.083z"/><path fill="#FF3D00" d="M6.306,14.691l6.571,4.819C14.655,15.108,18.961,12,24,12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C16.318,4,9.656,8.337,6.306,14.691z"/><path fill="#4CAF50" d="M24,44c5.166,0,9.86-1.977,13.409-5.192l-6.19-5.238C29.211,35.091,26.715,36,24,36c-5.202,0-9.619-3.317-11.283-7.946l-6.522,5.025C9.505,39.556,16.227,44,24,44z"/><path fill="#1976D2" d="M43.611,20.083H42V20H24v8h11.303c-0.792,2.237-2.231,4.166-4.087,5.571c0.001-0.001,0.002-0.001,0.003-0.002l6.19,5.238C36.971,39.205,44,34,44,24C44,22.659,43.862,21.35,43.611,20.083z"/></svg>
                    Continue with Google
                `;

                if (error.code === 'auth/popup-closed-by-user') {
                    // User closed the popup, no need for error toast
                } else {
                    alert('Sign-in failed: ' + error.message);
                }
            }
        });
    }
});

// Create floating particles for login visual
function createLoginParticles() {
    const container = document.getElementById('login-particles');
    if (!container) return;

    const colors = ['#3b82f6', '#f59e0b', '#22c55e', '#ec4899', '#8b5cf6'];

    for (let i = 0; i < 30; i++) {
        const particle = document.createElement('div');
        particle.className = 'particle';
        const size = Math.random() * 6 + 2;
        const color = colors[Math.floor(Math.random() * colors.length)];

        particle.style.cssText = `
            width: ${size}px;
            height: ${size}px;
            background: ${color};
            left: ${Math.random() * 100}%;
            animation-duration: ${Math.random() * 8 + 5}s;
            animation-delay: ${Math.random() * 5}s;
            box-shadow: 0 0 ${size * 2}px ${color};
        `;
        container.appendChild(particle);
    }
}
