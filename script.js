function nextPage(current) {
    const currentPage = document.getElementById(`page-${current}`);
    const nextPage = document.getElementById(`page-${current + 1}`);
    
    if (currentPage && nextPage) {
        // Add a slight fade out effect before switching
        currentPage.style.opacity = '0';
        currentPage.style.transition = 'opacity 0.4s ease';
        
        setTimeout(() => {
            currentPage.classList.remove('active');
            currentPage.style.opacity = '1'; // Reset for future if needed
            nextPage.classList.add('active');
            
            // Scroll to top when going to the moments page
            if (current + 1 === 8) {
                window.scrollTo(0, 0);
            }
        }, 400);
    }
}

// Generate floating hearts
function createHearts() {
    const container = document.querySelector('.hearts-container');
    const colors = ['#ff4081', '#ff79b0', '#ff1493', '#ff69b4'];
    
    for (let i = 0; i < 25; i++) {
        setTimeout(() => {
            createSingleHeart(container, colors);
        }, i * 300);
    }
}

function createSingleHeart(container, colors) {
    const heart = document.createElement('div');
    heart.classList.add('heart');
    
    // Randomize position and animation speed
    heart.style.left = Math.random() * 100 + 'vw';
    heart.style.animationDuration = (Math.random() * 4 + 4) + 's';
    
    // Randomize size slightly
    const scale = Math.random() * 0.6 + 0.7;
    heart.style.transform = `scale(${scale}) rotate(45deg)`;
    
    // Randomize color slightly
    const randomColor = colors[Math.floor(Math.random() * colors.length)];
    heart.style.background = randomColor;
    // We can't directly change pseudo-element colors via JS inline styles easily, 
    // so we will rely on the main CSS color for the before/after, or define CSS variables.
    // For simplicity, we just change the main body of the heart and set a custom property for pseudo elements.
    heart.style.setProperty('--heart-color', randomColor);
    
    container.appendChild(heart);
    
    // Remove and recreate heart after animation ends
    setTimeout(() => {
        heart.remove();
        createSingleHeart(container, colors);
    }, 8000);
}

// Inject CSS for dynamic pseudo-element colors
const style = document.createElement('style');
style.innerHTML = `
    .heart::before, .heart::after {
        background: var(--heart-color, #ff4081) !important;
    }
`;
document.head.appendChild(style);

document.addEventListener('DOMContentLoaded', createHearts);
