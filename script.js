const canvas = document.getElementById('particles-canvas');
const ctx = canvas.getContext('2d');

let width = (canvas.width = window.innerWidth);
let height = (canvas.height = window.innerHeight);

// Track cursor so nearby particles softly brighten and gently drift away
const pointer = {
    x: -9999,
    y: -9999,
    radius: 160
};

window.addEventListener('mousemove', (e) => {
    pointer.x = e.clientX;
    pointer.y = e.clientY;
});

window.addEventListener('mouseleave', () => {
    pointer.x = -9999;
    pointer.y = -9999;
});

window.addEventListener('resize', () => {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
});

class Particle {
    constructor(isFirefly) {
        this.isFirefly = isFirefly;
        this.reset(true);
    }

    reset(initial = false) {
        this.x = Math.random() * width;
        this.y = initial ? Math.random() * height : height + 10;

        // Fireflies are slightly larger and warmer gold; dust motes are tiny and pale
        this.radius = this.isFirefly
            ? Math.random() * 2.2 + 1.4
            : Math.random() * 1.3 + 0.5;

        // Slow upward & horizontal sinusoidal drift
        this.speedY = this.isFirefly
            ? -(Math.random() * 0.35 + 0.12)
            : -(Math.random() * 0.22 + 0.06);
        this.driftAngle = Math.random() * Math.PI * 2;
        this.driftSpeed = Math.random() * 0.015 + 0.005;
        this.driftAmplitude = this.isFirefly ? 0.45 : 0.25;

        // Pulsing glow cycle
        this.pulseAngle = Math.random() * Math.PI * 2;
        this.pulseSpeed = this.isFirefly
            ? Math.random() * 0.035 + 0.015
            : Math.random() * 0.015 + 0.005;

        this.baseAlpha = this.isFirefly
            ? Math.random() * 0.45 + 0.25
            : Math.random() * 0.25 + 0.08;
    }

    update() {
        this.driftAngle += this.driftSpeed;
        this.pulseAngle += this.pulseSpeed;

        this.x += Math.sin(this.driftAngle) * this.driftAmplitude;
        this.y += this.speedY;

        // Subtle cursor interaction: gentle repulsion + proximity illumination
        const dx = this.x - pointer.x;
        const dy = this.y - pointer.y;
        const dist = Math.hypot(dx, dy);

        this.proximityBoost = 0;
        if (dist < pointer.radius && dist > 0) {
            const force = (pointer.radius - dist) / pointer.radius;
            this.x += (dx / dist) * force * 0.6;
            this.y += (dy / dist) * force * 0.6;
            this.proximityBoost = force * 0.45;
        }

        // Wrap particles smoothly around viewport edges
        if (this.y < -15) this.reset(false);
        if (this.x < -15) this.x = width + 15;
        if (this.x > width + 15) this.x = -15;
    }

    draw() {
        const pulse = (Math.sin(this.pulseAngle) + 1) * 0.5; // 0 to 1
        const alpha = Math.min(1, this.baseAlpha * (0.45 + pulse * 0.75) + this.proximityBoost);

        ctx.save();
        if (this.isFirefly) {
            // Soft outer halo for fireflies
            const glowRadius = this.radius * 5;
            const gradient = ctx.createRadialGradient(
                this.x, this.y, 0,
                this.x, this.y, glowRadius
            );
            gradient.addColorStop(0, `rgba(255, 222, 125, ${alpha})`);
            gradient.addColorStop(0.4, `rgba(212, 175, 55, ${alpha * 0.45})`);
            gradient.addColorStop(1, 'rgba(212, 175, 55, 0)');

            ctx.fillStyle = gradient;
            ctx.beginPath();
            ctx.arc(this.x, this.y, glowRadius, 0, Math.PI * 2);
            ctx.fill();
        } else {
            // Crisp floating dust mote
            ctx.fillStyle = `rgba(235, 230, 215, ${alpha})`;
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.restore();
    }
}

// Create 55 subtle dust motes and 22 warm golden fireflies
const particles = [];
for (let i = 0; i < 55; i++) particles.push(new Particle(false));
for (let i = 0; i < 22; i++) particles.push(new Particle(true));

function animate() {
    ctx.clearRect(0, 0, width, height);

    for (const p of particles) {
        p.update();
        p.draw();
    }

    requestAnimationFrame(animate);
}

animate();