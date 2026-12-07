const HEART_COLORS = ['#ff4081', '#ff79b0', '#ff1493', '#ff69b4'];

const CHAPTER_CONFIG = {
    anniversary: {
        sectionId: 'chapter-anniversary',
        pagePrefix: 'page-',
        label: '1st Anniversary',
        titlePrefix: 'Happy Anniversary my Sharu!',
        progressEl: document.getElementById('anniversary-progress'),
        prevBtnEl: document.getElementById('prev-slide-btn')
    },
    birthday: {
        sectionId: 'chapter-birthday',
        pagePrefix: 'birthday-page-',
        label: "Sharu's 21st Birthday",
        titlePrefix: "Sharu's 21st Birthday",
        progressEl: document.getElementById('birthday-progress'),
        prevBtnEl: document.getElementById('birthday-prev-btn')
    }
};

const state = {
    view: 'home',
    slides: {
        anniversary: 1,
        birthday: 1
    },
    heartsPaused: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    heartIntervalId: null
};

const views = {
    home: document.getElementById('home-page'),
    anniversary: document.getElementById('chapter-anniversary'),
    birthday: document.getElementById('chapter-birthday')
};

const heartsContainer = document.querySelector('.hearts-container');
const heartsToggleBtn = document.getElementById('hearts-toggle');

/**
 * Runs a DOM state update inside a directional View Transition when supported.
 */
function runWithViewTransition(updateDOM, direction, focusTarget) {
    const finish = () => {
        if (focusTarget) {
            focusTarget.focus();
        }
    };

    if (!document.startViewTransition) {
        updateDOM();
        finish();
        return;
    }

    let transition;
    const supportsTypes = typeof ViewTransition !== 'undefined' && 'types' in ViewTransition.prototype;
    if (supportsTypes && direction) {
        transition = document.startViewTransition({
            update: updateDOM,
            types: [direction]
        });
    } else {
        transition = document.startViewTransition(updateDOM);
    }

    transition.finished.finally(finish);
}

function getChapterTotalSlides(chapterKey) {
    const config = CHAPTER_CONFIG[chapterKey];
    const section = views[chapterKey];
    if (!config || !section) return 0;
    return section.querySelectorAll('.page').length;
}

function getSlideElement(chapterKey, slideNumber) {
    const config = CHAPTER_CONFIG[chapterKey];
    if (!config) return null;
    return document.getElementById(`${config.pagePrefix}${slideNumber}`);
}

function syncChapterSlides(chapterKey, targetSlide) {
    const config = CHAPTER_CONFIG[chapterKey];
    const totalSlides = getChapterTotalSlides(chapterKey);
    if (!config || totalSlides === 0) return;

    for (let i = 1; i <= totalSlides; i += 1) {
        const pageEl = getSlideElement(chapterKey, i);
        if (!pageEl) continue;
        const isTarget = i === targetSlide;
        pageEl.hidden = !isTarget;
        pageEl.classList.toggle('active', isTarget);
    }

    if (config.progressEl) {
        config.progressEl.textContent = `${config.label} · ${targetSlide} / ${totalSlides}`;
    }

    if (config.prevBtnEl) {
        config.prevBtnEl.hidden = targetSlide <= 1;
    }
}

function pauseAllMedia() {
    document.querySelectorAll('video, audio').forEach((media) => {
        if (!media.paused) {
            media.pause();
        }
    });
}

function showView(targetView, { slide = 1, direction = 'forward' } = {}) {
    const targetSection = views[targetView];
    if (!targetSection) return;

    const chapterConfig = CHAPTER_CONFIG[targetView];
    const totalSlides = chapterConfig ? getChapterTotalSlides(targetView) : 0;
    const clampedSlide = chapterConfig ? Math.min(Math.max(slide, 1), Math.max(totalSlides, 1)) : 1;

    const updateDOM = () => {
        pauseAllMedia();
        Object.entries(views).forEach(([key, section]) => {
            if (!section) return;
            const isTarget = key === targetView;
            section.hidden = !isTarget;
            section.classList.toggle('active', isTarget);
        });

        state.view = targetView;

        if (chapterConfig) {
            state.slides[targetView] = clampedSlide;
            syncChapterSlides(targetView, clampedSlide);
            document.title = `${chapterConfig.titlePrefix} (${clampedSlide}/${totalSlides})`;
        } else {
            document.title = 'Our Love Roadmap | For My Sharu';
        }

        window.scrollTo({ top: 0, behavior: 'instant' });
    };

    let focusTarget = null;
    if (targetView === 'home') {
        focusTarget = document.getElementById('home-heading');
    } else if (chapterConfig) {
        const activeSlideEl = getSlideElement(targetView, clampedSlide);
        focusTarget = activeSlideEl ? activeSlideEl.querySelector('h1') : null;
    }

    runWithViewTransition(updateDOM, direction, focusTarget);
}

function goToSlide(chapterKey, nextSlideNumber, direction = 'forward') {
    const chapterConfig = CHAPTER_CONFIG[chapterKey];
    const totalSlides = getChapterTotalSlides(chapterKey);
    if (!chapterConfig || nextSlideNumber < 1 || nextSlideNumber > totalSlides) return;

    const updateDOM = () => {
        pauseAllMedia();
        state.slides[chapterKey] = nextSlideNumber;
        syncChapterSlides(chapterKey, nextSlideNumber);
        document.title = `${chapterConfig.titlePrefix} (${nextSlideNumber}/${totalSlides})`;
        window.scrollTo({ top: 0, behavior: 'instant' });
    };

    const nextEl = getSlideElement(chapterKey, nextSlideNumber);
    const focusTarget = nextEl ? nextEl.querySelector('h1') : null;
    runWithViewTransition(updateDOM, direction, focusTarget);
}

function handleActionClick(event) {
    const trigger = event.target.closest('[data-action]');
    if (!trigger) return;

    const { action, current } = trigger.dataset;

    switch (action) {
        case 'open-anniversary':
            showView('anniversary', { slide: 1, direction: 'forward' });
            break;
        case 'open-birthday':
            showView('birthday', { slide: 1, direction: 'forward' });
            break;
        case 'go-home':
            showView('home', { direction: 'backward' });
            break;
        case 'next-page': {
            if (!CHAPTER_CONFIG[state.view]) break;
            const currentNum = Number(current) || state.slides[state.view];
            goToSlide(state.view, currentNum + 1, 'forward');
            break;
        }
        case 'prev-page': {
            if (!CHAPTER_CONFIG[state.view]) break;
            const currentSlide = state.slides[state.view];
            if (currentSlide > 1) {
                goToSlide(state.view, currentSlide - 1, 'backward');
            } else {
                showView('home', { direction: 'backward' });
            }
            break;
        }
        case 'replay-chapter':
            if (CHAPTER_CONFIG[state.view]) {
                goToSlide(state.view, 1, 'backward');
            }
            break;
        default:
            break;
    }
}

/* Floating Hearts Background */
function spawnHeart() {
    if (!heartsContainer || state.heartsPaused) return;

    const heart = document.createElement('div');
    heart.className = 'heart';
    heart.style.left = `${Math.random() * 100}vw`;
    heart.style.animationDuration = `${Math.random() * 4 + 4}s`;

    const scale = Math.random() * 0.6 + 0.7;
    heart.style.transform = `scale(${scale}) rotate(45deg)`;

    const randomColor = HEART_COLORS[Math.floor(Math.random() * HEART_COLORS.length)];
    heart.style.setProperty('--heart-color', randomColor);

    heartsContainer.appendChild(heart);

    window.setTimeout(() => {
        heart.remove();
    }, 8000);
}

function updateHeartsState() {
    if (!heartsContainer || !heartsToggleBtn) return;

    heartsContainer.classList.toggle('is-paused', state.heartsPaused);
    heartsToggleBtn.textContent = state.heartsPaused ? 'Play Hearts' : 'Pause Hearts';

    if (state.heartsPaused) {
        if (state.heartIntervalId !== null) {
            window.clearInterval(state.heartIntervalId);
            state.heartIntervalId = null;
        }
    } else if (state.heartIntervalId === null) {
        for (let i = 0; i < 10; i += 1) {
            window.setTimeout(spawnHeart, i * 250);
        }
        state.heartIntervalId = window.setInterval(spawnHeart, 360);
    }
}

function init() {
    document.addEventListener('click', handleActionClick);

    if (heartsToggleBtn) {
        heartsToggleBtn.addEventListener('click', () => {
            state.heartsPaused = !state.heartsPaused;
            updateHeartsState();
        });
    }

    document.addEventListener('keydown', (event) => {
        if (!CHAPTER_CONFIG[state.view]) return;
        const currentSlide = state.slides[state.view];
        const totalSlides = getChapterTotalSlides(state.view);
        if (event.key === 'ArrowRight' && currentSlide < totalSlides) {
            goToSlide(state.view, currentSlide + 1, 'forward');
        } else if (event.key === 'ArrowLeft' && currentSlide > 1) {
            goToSlide(state.view, currentSlide - 1, 'backward');
        }
    });

    updateHeartsState();
}

document.addEventListener('DOMContentLoaded', init);
