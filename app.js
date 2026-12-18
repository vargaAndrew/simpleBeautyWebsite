const menu = document.querySelector('#mobile-menu');
const menuLinks = document.querySelector('.navbar__menu');

function closeMobileMenu() {
    menu.classList.remove('is-active');
    menuLinks.classList.remove('active');
}

menu.addEventListener('click', function() {
    menu.classList.toggle('is-active');//check whats mean toggle the classLists
    menuLinks.classList.toggle('active');
});

document.querySelectorAll('.navbar__links').forEach(link => {
    link.addEventListener('click', event => {
        const target = link.hash && document.querySelector(link.hash);

        closeMobileMenu();
        if (!target) return;

        event.preventDefault();

        const startY = window.scrollY;
        const navbarHeight = document.querySelector('.navbar').offsetHeight;
        const endY = target.getBoundingClientRect().top + startY - navbarHeight;
        const duration = 2200; // milliseconds; increase this to scroll more slowly
        const startTime = performance.now();

        function animateScroll(currentTime) {
            const progress = Math.min((currentTime - startTime) / duration, 1);

            window.scrollTo(0, startY + (endY - startY) * progress);

            if (progress < 1) {
                requestAnimationFrame(animateScroll);
            }
        }

        requestAnimationFrame(animateScroll);
    });
});

// FAQ accordion behavior
document.addEventListener('DOMContentLoaded', function() {
    const faqItems = document.querySelectorAll('.faq-item');

    faqItems.forEach(item => {
        const btn = item.querySelector('.faq-question');

        btn.addEventListener('click', () => {
            const isOpen = item.classList.toggle('open');
            btn.setAttribute('aria-expanded', isOpen);
        });
    });
});

// Review carousel behavior
// Function scope for compatibility with older Safari versions.
function initReviewCarousel() {
    const reviewCarousel = document.querySelector('#reviews-carousel');

    if (!reviewCarousel) return;

    const slides = [...reviewCarousel.querySelectorAll('.review-card')];
    const reviewSlides = reviewCarousel.querySelector('.reviews__slides');
    const status = reviewCarousel.querySelector('.reviews__status');
    const previousButton = reviewCarousel.querySelector('.reviews__previous');
    const nextButton = reviewCarousel.querySelector('.reviews__next');

    const prefersReducedMotion = typeof window.matchMedia === 'function'
        && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let currentIndex = 0;
    let autoplayTimer = null;
    let reviewResizeFrame = null;
    let touchStartX = null;
    let touchStartY = null;

    const autoplayInterval = 6000;
    const manualChangeDelay = 10000;
    const swipeThreshold = 40;

    // Calculate the maximum slide height.
    function updateReviewSlidesHeight() {
        if (!reviewSlides) return;

        let maxHeight = 0;

        slides.forEach(slide => {
            const wasHidden = slide.hidden;
            const originalStyle = slide.getAttribute('style');

            slide.hidden = false;
            slide.style.position = 'absolute';
            slide.style.top = '0';
            slide.style.left = '0';
            slide.style.width = '100%';
            slide.style.visibility = 'hidden';

            maxHeight = Math.max(
                maxHeight,
                slide.getBoundingClientRect().height
            );

            slide.hidden = wasHidden;

            if (originalStyle === null) {
                slide.removeAttribute('style');
            } else {
                slide.setAttribute('style', originalStyle);
            }
        });

        reviewSlides.style.setProperty(
            '--review-slides-height',
            `${Math.ceil(maxHeight)}px`
        );
    }

    // Display the selected review.
    function showReview(index) {
        currentIndex = (index + slides.length) % slides.length;

        slides.forEach((slide, slideIndex) => {
            slide.hidden = slideIndex !== currentIndex;
        });

        status.textContent = `${currentIndex + 1} / ${slides.length}`;
    }

    // Automatic review switching.
    function scheduleAutoplay(delay = autoplayInterval) {
        window.clearTimeout(autoplayTimer);

        if (prefersReducedMotion) {
            autoplayTimer = null;
            return;
        }

        autoplayTimer = window.setTimeout(() => {
            showReview(currentIndex + 1);
            scheduleAutoplay();
        }, delay);
    }

    // Manual review switching.
    function changeReviewBy(direction) {
        showReview(currentIndex + direction);
        scheduleAutoplay(manualChangeDelay);
    }

    // Navigation buttons.
    function bindReviewControl(button, direction) {
        if (!button) return;

        button.addEventListener('click', () => {
            changeReviewBy(direction);
        });
    }

    bindReviewControl(previousButton, -1);
    bindReviewControl(nextButton, 1);

    // Touch swipe: starting position.
    reviewCarousel.addEventListener('touchstart', event => {
        const touch = event.changedTouches[0];

        touchStartX = touch.clientX;
        touchStartY = touch.clientY;
    }, { passive: true });

    // Touch swipe: ending position.
    reviewCarousel.addEventListener('touchend', event => {
        if (touchStartX === null || touchStartY === null) return;

        const touch = event.changedTouches[0];

        const horizontalDistance = touch.clientX - touchStartX;
        const verticalDistance = touch.clientY - touchStartY;

        touchStartX = null;
        touchStartY = null;

        if (
            Math.abs(horizontalDistance) < swipeThreshold
            || Math.abs(horizontalDistance) <= Math.abs(verticalDistance)
        ) {
            return;
        }

        showReview(currentIndex + (horizontalDistance < 0 ? 1 : -1));
        scheduleAutoplay(manualChangeDelay);
    }, { passive: true });

    // Update slide height when the window is resized.
    window.addEventListener('resize', () => {
        window.cancelAnimationFrame(reviewResizeFrame);

        reviewResizeFrame = window.requestAnimationFrame(
            updateReviewSlidesHeight
        );
    });

    // Initialize the review carousel.
    updateReviewSlidesHeight();
    showReview(0);
    scheduleAutoplay();

    // Recalculate the height after fonts have loaded.
    if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(updateReviewSlidesHeight);
    }
}

// Start the review carousel.
initReviewCarousel();