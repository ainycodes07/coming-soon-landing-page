/**
 * ============================================================
 * Yu Zhou — main.js
 * Handles:
 * 1. Mobile navigation
 * 2. Scroll reveal animation
 * 3. Newsletter form validation
 * 4. Webhook submission
 * ============================================================
 */

(function () {
    "use strict";

    /* ============================================================
       CONFIG
       Replace this with your real webhook endpoint
       ============================================================ */

    const WEBHOOK_URL = "PASTE_YOUR_WEBHOOK_URL_HERE";

    /* ============================================================
       HELPERS
       ============================================================ */

    function $(selector, scope = document) {
        return scope.querySelector(selector);
    }

    function $$(selector, scope = document) {
        return scope.querySelectorAll(selector);
    }

    function isValidEmail(email) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
    }

    function showMessage(messageEl, text, type) {
        messageEl.textContent = text;
        messageEl.className = `form-message show ${type}`;
    }

    function clearMessage(messageEl) {
        messageEl.textContent = "";
        messageEl.className = "form-message";
    }

    function setButtonLoading(button, isLoading) {
        const btnText = $(".btn-text", button);

        button.disabled = isLoading;
        button.classList.toggle("is-loading", isLoading);

        if (btnText) {
            btnText.textContent = isLoading ? "Sending..." : "Join Now";
        }
    }

    /* ============================================================
       MOBILE MENU
       ============================================================ */

    function initMobileMenu() {
        const hamburger = $("#hamburger");
        const mobileMenu = $("#mobile-menu");

        if (!hamburger || !mobileMenu) return;

        function closeMenu() {
            hamburger.classList.remove("is-open");
            mobileMenu.classList.remove("is-open");
            hamburger.setAttribute("aria-expanded", "false");
            mobileMenu.setAttribute("aria-hidden", "true");
        }

        hamburger.addEventListener("click", function () {
            const isOpen = hamburger.classList.toggle("is-open");
            mobileMenu.classList.toggle("is-open", isOpen);
            hamburger.setAttribute("aria-expanded", String(isOpen));
            mobileMenu.setAttribute("aria-hidden", String(!isOpen));
        });

        document.addEventListener("click", function (e) {
            if (
                hamburger.classList.contains("is-open") &&
                !hamburger.contains(e.target) &&
                !mobileMenu.contains(e.target)
            ) {
                closeMenu();
            }
        });

        document.addEventListener("keydown", function (e) {
            if (e.key === "Escape" && hamburger.classList.contains("is-open")) {
                closeMenu();
                hamburger.focus();
            }
        });
    }

    /* ============================================================
       SCROLL REVEAL
       ============================================================ */

    function initRevealAnimations() {
        const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        const revealEls = $$(".reveal-up");

        if (!revealEls.length) return;

        if (prefersReduced) {
            revealEls.forEach((el) => el.classList.add("is-visible"));
            return;
        }

        const observer = new IntersectionObserver(
            (entries, obs) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add("is-visible");
                        obs.unobserve(entry.target);
                    }
                });
            },
            {
                threshold: 0.12,
            }
        );

        revealEls.forEach((el) => observer.observe(el));
    }

    /* ============================================================
       NEWSLETTER FORM
       ============================================================ */

    function initNewsletterForm() {
        const form = $("#newsletter-form");
        const emailInput = $("#email-input");
        const checkbox = $("#subscribe-checkbox");
        const messageEl = $("#form-message");
        const submitBtn = $("#submit-btn");

        if (!form || !emailInput || !checkbox || !messageEl || !submitBtn) return;

        function validateForm() {
            const email = emailInput.value.trim();
            const agreed = checkbox.checked;

            clearMessage(messageEl);

            if (!email) {
                showMessage(messageEl, "Please enter your email address.", "error");
                emailInput.focus();
                return false;
            }

            if (!isValidEmail(email)) {
                showMessage(messageEl, "Please enter a valid email address.", "error");
                emailInput.focus();
                return false;
            }

            if (!agreed) {
                showMessage(messageEl, "Please agree to the newsletter subscription.", "error");
                checkbox.focus();
                return false;
            }

            return true;
        }

        async function submitToWebhook(payload) {
            // DEMO MODE if webhook not added
            if (!WEBHOOK_URL || WEBHOOK_URL === "PASTE_YOUR_WEBHOOK_URL_HERE") {
                await new Promise((resolve) => setTimeout(resolve, 1200));
                return { ok: true, demo: true };
            }

            const response = await fetch(WEBHOOK_URL, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(payload),
            });

            if (!response.ok) {
                throw new Error("Webhook submission failed.");
            }

            return await response.json().catch(() => ({ ok: true }));
        }

        form.addEventListener("submit", async function (e) {
            e.preventDefault();

            if (!validateForm()) return;

            const payload = {
                email: emailInput.value.trim(),
                subscribed: checkbox.checked,
                source: "Yu Zhou Coming Soon Landing Page",
                timestamp: new Date().toISOString(),
                userAgent: navigator.userAgent,
                page: window.location.href,
            };

            try {
                setButtonLoading(submitBtn, true);
                clearMessage(messageEl);

                await submitToWebhook(payload);

                showMessage(messageEl, "Thank you! You’re now subscribed.", "success");
                form.reset();
            } catch (error) {
                console.error("Newsletter form error:", error);
                showMessage(
                    messageEl,
                    "Something went wrong. Please try again in a moment.",
                    "error"
                );
            } finally {
                setButtonLoading(submitBtn, false);
            }
        });

        emailInput.addEventListener("input", () => clearMessage(messageEl));
        checkbox.addEventListener("change", () => clearMessage(messageEl));
    }

    /* ============================================================
       INIT
       ============================================================ */

    document.addEventListener("DOMContentLoaded", function () {
        initMobileMenu();
        initRevealAnimations();
        initNewsletterForm();
    });
})();