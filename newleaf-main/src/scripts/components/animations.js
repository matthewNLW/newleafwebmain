/**
 * Animations Component - New Leaf
 * Handles scroll reveals, hero entrances, and specialized interactions.
 */

export const initAnimations = () => {
    // 1. Scroll Reveal IntersectionObserver
    const revealOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('is-revealed');
                // stop observing once revealed
                revealObserver.unobserve(entry.target);
            }
        });
    }, revealOptions);

    const revealElements = document.querySelectorAll('.reveal, .reveal--stagger');
    revealElements.forEach(el => revealObserver.observe(el));

    // 2. Hero Entrance (Trigger on load)
    const heroElements = document.querySelectorAll('.hero-reveal');
    if (heroElements.length > 0) {
        // Small timeout to ensure browser has painted
        setTimeout(() => {
            heroElements.forEach(el => el.classList.add('is-revealed'));
        }, 100);
    }
};

/**
 * Services Interactions
 * Retained as a safe no-op export for bundle initialization.
 */
export const initServicesInteractions = () => {};

/**
 * Contact Form Logic
 * Simple feedback simulation.
 */
export const initContactForm = () => {
    const form = document.querySelector('.nl-contact-form');
    if (!form) return;

    // Pre-select topic tile & pre-populate message prompt if visitor arrived via an offer link (?offer=...)
    const messageInput = form.querySelector('#message');
    const websiteInput = form.querySelector('#website');
    const websiteReqNote = form.querySelector('#website-req-note');
    const params = new URLSearchParams(window.location.search);
    const offer = params.get('offer');

    const offerTopicMap = {
        'free-report': 'free-report',
        'report-card': 'free-report',
        'starter-build': 'monthly-build',
        'growth-build': 'monthly-build',
        'signature-build': 'monthly-build'
    };

    if (offer && Object.hasOwn(offerTopicMap, offer)) {
        const matchingRadio = form.querySelector(`input[name="topic"][data-topic-key="${offerTopicMap[offer]}"]`);
        if (matchingRadio) {
            matchingRadio.checked = true;
        }
    }

    const offerPrompts = {
        'free-report': "I'd like to request a Free 3 Point Website Check. Here is what I'm hoping to improve: ",
        'report-card': "I have a question about the $99 Website & Local Search Report Card: ",
        'starter-build': "I'm interested in the Starter Launch Site ($500/mo for 3 months). Here's a bit about my business: ",
        'growth-build': "I'm interested in the Growth Core Build ($750/mo for 6 months). Here's what we're looking to accomplish: ",
        'signature-build': "I'm interested in the Signature Conversion & Systems Build ($850/mo for 10 months). Here's what we're planning: "
    };

    if (messageInput && !messageInput.value && offer && Object.hasOwn(offerPrompts, offer)) {
        messageInput.value = offerPrompts[offer];
    }

    // Make Current Website URL required whenever Free 3 Point Check is selected
    const topicRadios = form.querySelectorAll('input[name="topic"]');
    const syncUrlRequirement = () => {
        if (!websiteInput) return;
        const selected = form.querySelector('input[name="topic"]:checked');
        const isFreeCheck = selected?.dataset.topicKey === 'free-report';

        websiteInput.required = isFreeCheck;
        if (isFreeCheck) {
            websiteInput.setAttribute('aria-required', 'true');
            websiteInput.placeholder = 'yourdomain.com (required)';
            if (websiteReqNote) {
                websiteReqNote.textContent = '(required)';
                websiteReqNote.classList.add('is-required');
            }
        } else {
            websiteInput.removeAttribute('aria-required');
            websiteInput.placeholder = 'yourdomain.com';
            if (websiteReqNote) {
                websiteReqNote.textContent = '(optional)';
                websiteReqNote.classList.remove('is-required');
            }
        }
    };
    topicRadios.forEach(radio => radio.addEventListener('change', syncUrlRequirement));
    syncUrlRequirement();

    form.addEventListener('submit', () => {
        const btn = form.querySelector('button[type="submit"]');
        if (btn) {
            btn.textContent = 'Sending...';
        }
    });
};

/**
 * Explore Page Interactions
 * Handles theme detail expansion.
 */
export const initExploreInteractions = () => {
    const toggles = document.querySelectorAll('.nl-details-toggle');
    
    toggles.forEach(toggle => {
        toggle.addEventListener('click', () => {
            const targetId = toggle.getAttribute('data-target');
            const target = document.getElementById(targetId);
            
            if (target) {
                const isActive = target.classList.contains('is-active');
                
                // Toggle current
                target.classList.toggle('is-active');
                toggle.textContent = isActive ? 'View style details' : 'Close details';
            }
        });
    });
};
