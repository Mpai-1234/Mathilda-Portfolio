(function () {
    'use strict';

    /* ================================================================
       UTILITY — Safe DOM Query
       ================================================================ */
    function qs(selector, parent) {
        if (!selector) return null;
        return (parent || document).querySelector(selector);
    }

    function qsa(selector, parent) {
        if (!selector) return [];
        return (parent || document).querySelectorAll(selector);
    }

    /* ================================================================
       THEME MANAGEMENT
       ================================================================ */
    function initTheme() {
        var toggle = qs('#themeToggle');
        var icon   = qs('#themeIcon');
        var html   = document.documentElement;
        var key    = 'portfolio-theme';

        function systemPref() {
            return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
        }

        function apply(theme) {
            if (theme === 'dark') {
                html.setAttribute('data-theme', 'dark');
                if (icon) icon.className = 'fa-solid fa-moon';
            } else {
                html.setAttribute('data-theme', 'light');
                if (icon) icon.className = 'fa-solid fa-sun';
            }
        }

        // Initial theme
        var saved = localStorage.getItem(key);
        apply(saved || systemPref());

        // Toggle button
        if (toggle) {
            toggle.addEventListener('click', function () {
                var current = html.getAttribute('data-theme');
                var next    = current === 'dark' ? 'light' : 'dark';
                apply(next);
                localStorage.setItem(key, next);
            });
        }

        // System preference change (only when no manual override saved)
        var mq = window.matchMedia('(prefers-color-scheme: dark)');
        if (typeof mq.addEventListener === 'function') {
            mq.addEventListener('change', function (e) {
                if (!localStorage.getItem(key)) {
                    apply(e.matches ? 'dark' : 'light');
                }
            });
        }
    }

    /* ================================================================
       NAVIGATION
       ================================================================ */
    function initNav() {
        var hamburger  = qs('#navHamburger');
        var navLinks   = qs('#navLinks');
        var navWrapper = qs('#navWrapper');
        var links      = qsa('.nav__link');

        // Mobile hamburger toggle
        if (hamburger && navLinks) {
            hamburger.addEventListener('click', function () {
                var isOpen = navLinks.classList.toggle('is-open');
                hamburger.classList.toggle('is-active');
                hamburger.setAttribute('aria-expanded', String(isOpen));
            });

            // Close on link click
            links.forEach(function (link) {
                link.addEventListener('click', function () {
                    navLinks.classList.remove('is-open');
                    if (hamburger) {
                        hamburger.classList.remove('is-active');
                        hamburger.setAttribute('aria-expanded', 'false');
                    }
                });
            });
        }

        // Scroll shrink effect
        if (navWrapper) {
            var onScroll = function () {
                if (window.scrollY > 50) {
                    navWrapper.classList.add('is-scrolled');
                } else {
                    navWrapper.classList.remove('is-scrolled');
                }
            };
            window.addEventListener('scroll', onScroll, { passive: true });
            onScroll(); // Set initial state
        }

        // Active link highlight on scroll
        var sections = qsa('section[id]');
        if (links.length && sections.length) {
            window.addEventListener('scroll', function () {
                var scrollY = window.scrollY;
                var current = '';
                sections.forEach(function (section) {
                    var top = section.offsetTop - 140;
                    if (scrollY >= top) {
                        current = section.getAttribute('id');
                    }
                });
                links.forEach(function (link) {
                    link.classList.remove('is-active');
                    if (link.getAttribute('href') === '#' + current) {
                        link.classList.add('is-active');
                    }
                });
            }, { passive: true });
        }

        // Smooth scroll for anchor links
        links.forEach(function (link) {
            link.addEventListener('click', function (e) {
                var href = this.getAttribute('href');
                if (href && href.charAt(0) === '#') {
                    e.preventDefault();
                    var target = qs(href);
                    if (target) {
                        var offset = 80;
                        var top = target.getBoundingClientRect().top + window.scrollY - offset;
                        window.scrollTo({ top: top, behavior: 'smooth' });
                    }
                }
            });
        });

        // Footer back-to-top smooth scroll
        var backTop = qs('.footer__links a');
        if (backTop) {
            backTop.addEventListener('click', function (e) {
                e.preventDefault();
                window.scrollTo({ top: 0, behavior: 'smooth' });
            });
        }
    }

    /* ================================================================
       SCROLL PROGRESS BAR
       ================================================================ */
    function initScrollProgress() {
        var bar = qs('#scrollProgress');
        if (!bar) return;

        window.addEventListener('scroll', function () {
            var scrollTop  = window.scrollY;
            var docHeight  = document.documentElement.scrollHeight - window.innerHeight;
            var progress   = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
            bar.style.width = progress + '%';
        }, { passive: true });
    }

    /* ================================================================
       TYPING EFFECT
       ================================================================ */
    function initTypingEffect() {
        var el = qs('#typedText');
        if (!el) return;

        var strings = [
            'Full-Stack Web Developer',
            'Data Scientist',
            'AI & Security Researcher',
            'B.Tech CSE Graduate'
        ];

        var stringIdx  = 0;
        var charIdx    = 0;
        var isDeleting = false;
        var typeSpeed  = 75;
        var delSpeed   = 40;
        var pauseEnd   = 2200;
        var pauseStart = 400;

        // Respect reduced motion
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            el.textContent = strings[0];
            return;
        }

        function tick() {
            var current = strings[stringIdx];

            if (isDeleting) {
                charIdx--;
                el.textContent = current.substring(0, charIdx);
            } else {
                charIdx++;
                el.textContent = current.substring(0, charIdx);
            }

            var delay = isDeleting ? delSpeed : typeSpeed;

            if (!isDeleting && charIdx === current.length) {
                delay = pauseEnd;
                isDeleting = true;
            } else if (isDeleting && charIdx === 0) {
                isDeleting = false;
                stringIdx = (stringIdx + 1) % strings.length;
                delay = pauseStart;
            }

            setTimeout(tick, delay);
        }

        // Small delay before starting
        setTimeout(tick, 800);
    }

    /* ================================================================
       SCROLL REVEAL — IntersectionObserver
       ================================================================ */
    function initScrollReveal() {
        var elements = qsa('.reveal');
        if (!elements.length) return;

        // Fallback for browsers without IntersectionObserver
        if (!('IntersectionObserver' in window)) {
            elements.forEach(function (el) { el.classList.add('is-visible'); });
            return;
        }

        var observer = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    entry.target.classList.add('is-visible');
                    observer.unobserve(entry.target);
                }
            });
        }, {
            threshold: 0.12,
            rootMargin: '0px 0px -30px 0px'
        });

        elements.forEach(function (el) { observer.observe(el); });
    }

    /* ================================================================
       ANIMATED COUNTERS
       ================================================================ */
    function initCounters() {
        var counters = qsa('[data-count]');
        if (!counters.length) return;

        if (!('IntersectionObserver' in window)) {
            counters.forEach(function (el) { el.textContent = el.dataset.count; });
            return;
        }

        var observer = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    var el       = entry.target;
                    var target   = parseInt(el.dataset.count, 10);
                    var duration = 1400;
                    var start    = performance.now();

                    function update(now) {
                        var elapsed  = now - start;
                        var progress = Math.min(elapsed / duration, 1);
                        // Ease-out quad
                        var eased = 1 - (1 - progress) * (1 - progress);
                        el.textContent = Math.round(eased * target);

                        if (progress < 1) {
                            requestAnimationFrame(update);
                        } else {
                            el.textContent = target;
                        }
                    }

                    requestAnimationFrame(update);
                    observer.unobserve(el);
                }
            });
        }, { threshold: 0.5 });

        counters.forEach(function (el) { observer.observe(el); });
    }

    /* ================================================================
       BACKGROUND ORB PARALLAX + FLOAT
       ================================================================ */
    function initParallax() {
        var orbs = qsa('.orb');
        if (!orbs.length) return;

        // Respect reduced motion
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

        var mouseX = 0;
        var mouseY = 0;
        var targetX = 0;
        var targetY = 0;

        document.addEventListener('mousemove', function (e) {
            targetX = (e.clientX / window.innerWidth  - 0.5) * 2;
            targetY = (e.clientY / window.innerHeight - 0.5) * 2;
        }, { passive: true });

        function animate() {
            // Smooth interpolation toward target
            mouseX += (targetX - mouseX) * 0.04;
            mouseY += (targetY - mouseY) * 0.04;

            var time = Date.now() * 0.001;

            orbs.forEach(function (orb, i) {
                var factor  = (i + 1) * 14;
                var floatX  = Math.sin(time * 0.25 + i * 2.1) * 22;
                var floatY  = Math.cos(time * 0.18 + i * 1.7) * 18;
                var finalX  = (mouseX * factor) + floatX;
                var finalY  = (mouseY * factor) + floatY;
                orb.style.transform = 'translate(' + finalX + 'px, ' + finalY + 'px)';
            });

            requestAnimationFrame(animate);
        }

        animate();
    }

    /* ================================================================
       CONTACT FORM HANDLER
       ================================================================ */
    function initContactForm() {
        var form = qs('#contactForm');
        if (!form) return;

        form.addEventListener('submit', function (e) {
            e.preventDefault();

            var nameField    = qs('#formName', form);
            var emailField   = qs('#formEmail', form);
            var messageField = qs('#formMessage', form);

            if (!nameField || !emailField || !messageField) return;

            var name    = nameField.value.trim();
            var email   = emailField.value.trim();
            var message = messageField.value.trim();

            // Validation
            if (!name || !email || !message) {
                showToast('Please fill in all fields before sending.');
                return;
            }

            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
                showToast('Please enter a valid email address.');
                return;
            }

            // Simulate submission
            var btn  = qs('button[type="submit"]', form);
            var span = btn ? qs('span', btn) : null;

            if (btn) btn.disabled = true;
            if (span) span.textContent = 'Sending...';

            setTimeout(function () {
                showToast('Message sent successfully! I\'ll get back to you soon.');
                form.reset();
                if (btn) btn.disabled = false;
                if (span) span.textContent = 'Send Message';
            }, 1200);
        });
    }

    /* ================================================================
       TOAST NOTIFICATION SYSTEM
       ================================================================ */
    function showToast(message) {
        var container = qs('#toastContainer');
        if (!container) return;

        var toast = document.createElement('div');
        toast.className = 'toast';
        toast.textContent = message;
        container.appendChild(toast);

        setTimeout(function () {
            if (toast.parentNode) {
                toast.parentNode.removeChild(toast);
            }
        }, 3200);
    }

    /* ================================================================
       INITIALIZE ALL MODULES
       ================================================================ */
    document.addEventListener('DOMContentLoaded', function () {
        initTheme();
        initNav();
        initScrollProgress();
        initTypingEffect();
        initScrollReveal();
        initCounters();
        initParallax();
        initContactForm();
    });

})();