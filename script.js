/**
 * Premium Portfolio Interactions - Mohammed Saad
 * Custom Script for Theme Toggling, Scroll Animations, and Navigation
 */

document.addEventListener('DOMContentLoaded', () => {
    // ==========================================================================
    // Theme Management (Light / Dark Mode)
    // ==========================================================================
    const themeToggleBtn = document.getElementById('themeToggle');
    const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)');
    
    // Determine initial theme: saved value or system setting
    const getInitialTheme = () => {
        const savedTheme = localStorage.getItem('theme');
        if (savedTheme) return savedTheme;
        return systemPrefersDark.matches ? 'dark' : 'light';
    };
    
    const setTheme = (theme) => {
        document.documentElement.setAttribute('data-theme', theme);
        localStorage.setItem('theme', theme);
    };
    
    // Set initial theme
    const initialTheme = getInitialTheme();
    setTheme(initialTheme);
    
    // Toggle theme on button click
    themeToggleBtn.addEventListener('click', () => {
        const currentTheme = document.documentElement.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        setTheme(newTheme);
    });
    
    // Listen for system preference changes
    systemPrefersDark.addEventListener('change', (e) => {
        if (!localStorage.getItem('theme')) {
            setTheme(e.matches ? 'dark' : 'light');
        }
    });

    // ==========================================================================
    // Navigation Menu (Mobile Menu & Scroll Effects)
    // ==========================================================================
    const hamburgerMenu = document.getElementById('hamburgerMenu');
    const navMenu = document.getElementById('navMenu');
    const navLinks = document.querySelectorAll('.nav-link');
    const header = document.querySelector('.site-header');
    
    // Open/Close Mobile Menu
    const toggleMenu = () => {
        const isOpen = navMenu.classList.contains('open');
        hamburgerMenu.classList.toggle('open');
        navMenu.classList.toggle('open');
        hamburgerMenu.setAttribute('aria-expanded', !isOpen);
        
        // Prevent body scrolling when menu is open
        document.body.style.overflow = isOpen ? '' : 'hidden';
    };
    
    hamburgerMenu.addEventListener('click', toggleMenu);
    
    // Close menu when a link is clicked
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            if (navMenu.classList.contains('open')) {
                toggleMenu();
            }
        });
    });

    // Close mobile menu if resized to desktop viewport
    window.addEventListener('resize', () => {
        if (window.innerWidth > 768 && navMenu.classList.contains('open')) {
            hamburgerMenu.classList.remove('open');
            navMenu.classList.remove('open');
            hamburgerMenu.setAttribute('aria-expanded', 'false');
            document.body.style.overflow = '';
        }
    });

    // Adjust sticky header layout on scroll
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            header.style.padding = '0.6rem 0';
            header.style.boxShadow = 'var(--shadow-premium)';
        } else {
            header.style.padding = '';
            header.style.boxShadow = '';
        }
    });

    // ==========================================================================
    // Active Section Link Highlighting on Scroll
    // ==========================================================================
    const sections = document.querySelectorAll('section');
    const activeLinkObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const sectionId = entry.target.getAttribute('id');
                navLinks.forEach(link => {
                    if (link.getAttribute('href') === `#${sectionId}`) {
                        link.classList.add('active');
                    } else {
                        link.classList.remove('active');
                    }
                });
            }
        });
    }, {
        root: null,
        rootMargin: '-30% 0px -60% 0px' // Trigger active state when section is centered
    });

    sections.forEach(section => activeLinkObserver.observe(section));

    // ==========================================================================
    // Scroll Reveal Animations
    // ==========================================================================
    const revealElements = document.querySelectorAll('.scroll-reveal');
    const timeline = document.querySelector('.timeline');

    if ('IntersectionObserver' in window) {
        const revealObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('active');
                    
                    if (entry.target.classList.contains('experience-section') && timeline) {
                        timeline.classList.add('active');
                    }
                    
                    observer.unobserve(entry.target);
                }
            });
        }, {
            root: null,
            threshold: 0.01,
            rootMargin: '0px 0px 100px 0px'
        });

        revealElements.forEach(element => {
            revealObserver.observe(element);
            // Immediately activate elements that are near top
            const rect = element.getBoundingClientRect();
            if (rect.top < window.innerHeight) {
                element.classList.add('active');
            }
        });
    } else {
        // Fallback if IntersectionObserver is not supported
        revealElements.forEach(element => element.classList.add('active'));
        if (timeline) timeline.classList.add('active');
    }

    // ==========================================================================
    // Count-Up Animation for Metric Cards
    // ==========================================================================
    const easeOutExpo = (t) => (t === 1 ? 1 : 1 - Math.pow(2, -10 * t));

    const animateCount = (el, target, duration = 1600) => {
        const start = performance.now();
        const update = (now) => {
            const elapsed = now - start;
            const progress = Math.min(elapsed / duration, 1);
            const eased = easeOutExpo(progress);
            el.textContent = Math.round(eased * target);
            if (progress < 1) requestAnimationFrame(update);
        };
        requestAnimationFrame(update);
    };

    const statCards = document.querySelectorAll('.stat-card[data-once]');

    const countObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting && !entry.target.classList.contains('counted')) {
                entry.target.classList.add('counted');
                const countEl = entry.target.querySelector('[data-count]');
                if (countEl) {
                    const target = parseInt(countEl.dataset.count, 10);
                    animateCount(countEl, target);
                }
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.3 });

    statCards.forEach(card => countObserver.observe(card));

    // ==========================================================================
    // Contact Form Submission with Validation
    // ==========================================================================
    const contactForm = document.getElementById('contactForm');
    const formStatus = document.getElementById('formStatus');

    if (contactForm) {
        const nameInput = document.getElementById('name');
        const emailInput = document.getElementById('email');
        const messageInput = document.getElementById('message');
        const nameError = document.getElementById('nameError');
        const emailError = document.getElementById('emailError');
        const messageError = document.getElementById('messageError');

        // Clear error on input
        [nameInput, emailInput, messageInput].forEach(input => {
            if (input) {
                input.addEventListener('input', () => {
                    input.classList.remove('invalid');
                    const errorEl = document.getElementById(input.id + 'Error');
                    if (errorEl) errorEl.textContent = '';
                });
            }
        });

        const validateForm = () => {
            let isValid = true;

            // Name
            if (!nameInput.value.trim()) {
                nameInput.classList.add('invalid');
                nameError.textContent = 'Please enter your name.';
                isValid = false;
            }

            // Email
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailInput.value.trim()) {
                emailInput.classList.add('invalid');
                emailError.textContent = 'Please enter your email address.';
                isValid = false;
            } else if (!emailRegex.test(emailInput.value.trim())) {
                emailInput.classList.add('invalid');
                emailError.textContent = 'Please enter a valid email address.';
                isValid = false;
            }

            // Message
            if (!messageInput.value.trim()) {
                messageInput.classList.add('invalid');
                messageError.textContent = 'Please enter a message.';
                isValid = false;
            }

            return isValid;
        };

        contactForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            // Run validation
            if (!validateForm()) return;

            // Google Apps Script Web App endpoint
            const APPS_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbxn3OZUT7sIggq4LCiUrJcIikF-6MyLq8CggtBrymSwKClvTr3I4YT5sNjhKUwP2feD/exec';

            // Show loading state
            const submitBtn = contactForm.querySelector('.btn-submit');
            submitBtn.disabled = true;
            submitBtn.classList.add('loading');

            try {
                const payload = {
                    name:    document.getElementById('name').value.trim(),
                    email:   document.getElementById('email').value.trim(),
                    subject: document.getElementById('subject').value.trim(),
                    message: document.getElementById('message').value.trim()
                };

                const response = await fetch(APPS_SCRIPT_URL, {
                    method: 'POST',
                    headers: { 'Content-Type': 'text/plain' }, // must be text/plain for no-cors
                    body: JSON.stringify(payload),
                    mode: 'no-cors'   // Apps Script requires no-cors
                });

                // no-cors means response is opaque — if no exception was thrown, assume success
                formStatus.className = 'form-status success';
                formStatus.textContent = 'Thanks! Your message has been sent.';
                formStatus.style.display = 'block';
                contactForm.reset();

            } catch (err) {
                formStatus.className = 'form-status error';
                formStatus.textContent = 'Something went wrong. Please try again.';
                formStatus.style.display = 'block';
            } finally {
                submitBtn.disabled = false;
                submitBtn.classList.remove('loading');

                // Auto-hide status after 5 seconds
                setTimeout(() => {
                    formStatus.style.display = 'none';
                    formStatus.className = 'form-status';
                }, 5000);
            }
        });
    }

    // ==========================================================================
    // Button Ripple Effect
    // ==========================================================================
    const buttons = document.querySelectorAll('.btn, .btn-card, .btn-submit');
    buttons.forEach(btn => {
        btn.addEventListener('click', function(e) {
            if (this.classList.contains('disabled')) return;
            
            const rect = this.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            
            const ripple = document.createElement('span');
            ripple.classList.add('ripple-effect');
            ripple.style.left = `${x}px`;
            ripple.style.top = `${y}px`;
            
            this.appendChild(ripple);
            
            setTimeout(() => {
                ripple.remove();
            }, 600);
        });
    });

    // ==========================================================================
    // AI Product Genie Showcase Modal
    // ==========================================================================
    const genieModal = document.getElementById('genieShowcaseModal');
    const openGenieBtn = document.getElementById('openGenieShowcaseBtn');
    const closeGenieBtn = document.getElementById('closeGenieShowcaseBtn');
    const closeGenieBackdrop = document.getElementById('closeGenieShowcaseBackdrop');
    const genieIframe = document.getElementById('genieIframe');
    const genieLoader = document.getElementById('genieIframeLoader');
    const genieFallback = document.getElementById('genieFallbackWrapper');
    const genieIframeWrapper = document.getElementById('genieIframeWrapper');

    if (genieModal && openGenieBtn) {
        let loadTimeout;

        const showFallback = () => {
            if (genieLoader) genieLoader.style.display = 'none';
            if (genieIframeWrapper) genieIframeWrapper.style.display = 'none';
            if (genieFallback) genieFallback.style.display = 'flex';
        };

        const openModal = () => {
            genieModal.classList.add('open');
            genieModal.setAttribute('aria-hidden', 'false');
            document.body.style.overflow = 'hidden';

            if (genieIframe && (genieIframe.getAttribute('src') === 'about:blank' || !genieIframe.src || genieIframe.src === 'about:blank')) {
                const liveUrl = genieIframe.getAttribute('data-src');
                genieIframe.src = liveUrl;

                // 6s timeout if iframe is blocked by X-Frame-Options or fails to respond
                loadTimeout = setTimeout(() => {
                    if (genieLoader && genieLoader.style.display !== 'none') {
                        showFallback();
                    }
                }, 6000);

                genieIframe.onload = () => {
                    clearTimeout(loadTimeout);
                    if (genieLoader) {
                        genieLoader.style.opacity = '0';
                        setTimeout(() => { genieLoader.style.display = 'none'; }, 400);
                    }
                };

                genieIframe.onerror = () => {
                    clearTimeout(loadTimeout);
                    showFallback();
                };
            }
        };

        const closeModal = () => {
            genieModal.classList.remove('open');
            genieModal.setAttribute('aria-hidden', 'true');
            document.body.style.overflow = '';
        };

        openGenieBtn.addEventListener('click', openModal);
        if (closeGenieBtn) closeGenieBtn.addEventListener('click', closeModal);
        if (closeGenieBackdrop) closeGenieBackdrop.addEventListener('click', closeModal);

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && genieModal.classList.contains('open')) {
                closeModal();
            }
        });
    }
});
