export class Bird {
    constructor(canvasWidth, canvasHeight) {
        this.canvasWidth = canvasWidth;
        this.canvasHeight = canvasHeight;
        // Position
        this.x = Math.random() * canvasWidth;
        this.y = Math.random() * canvasHeight * 0.7; // Keep mostly in upper/mid area

        // Config
        this.size = Math.random() * 8 + 6; // Much larger: 6px to 14px size base
        this.wingSpan = this.size * 2.2;
        this.color = `rgba(45, 58, 55, ${Math.random() * 0.4 + 0.4})`; // Darker, more visible

        // Physics
        this.speed = Math.random() * 1.5 + 0.5;
        this.angle = Math.random() * Math.PI * 2;
        this.velocity = {
            x: Math.cos(this.angle) * this.speed,
            y: Math.sin(this.angle) * this.speed
        };

        // Animation
        this.flapSpeed = Math.random() * 0.15 + 0.1;
        this.flapPhase = Math.random() * Math.PI * 2;
        this.isGliding = Math.random() > 0.5;
        this.glideTimer = 0;
    }

    update(mouse, scrollDelta) {
        // 1. Behavior State Machine (Glide vs Flap)
        if (this.glideTimer > 0) {
            this.glideTimer--;
            this.flapSpeed = 0.02; // Slow flap when gliding/soaring
        } else {
            this.flapSpeed = 0.2; // Fast flap
            if (Math.random() < 0.01) {
                this.startGlide();
            }
        }

        // 2. Movement
        this.x += this.velocity.x;
        this.y += this.velocity.y;

        // Gentle turning - noise-like behavior
        this.angle += (Math.random() - 0.5) * 0.05;
        // Align velocity to angle
        const currentSpeed = Math.sqrt(this.velocity.x ** 2 + this.velocity.y ** 2);
        this.velocity.x = Math.cos(this.angle) * currentSpeed;
        this.velocity.y = Math.sin(this.angle) * currentSpeed;

        // 3. Screen Wrap
        const padding = 50;
        if (this.x < -padding) this.x = this.canvasWidth + padding;
        if (this.x > this.canvasWidth + padding) this.x = -padding;
        if (this.y < -padding) this.y = this.canvasHeight + padding;
        if (this.y > this.canvasHeight + padding) this.y = -padding;

        // 4. Parallax & Mouse Avoidance
        if (scrollDelta) {
            this.y -= scrollDelta * 0.8;
        }

        // Mouse repulsion
        const dx = this.x - mouse.x;
        const dy = this.y - mouse.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 150) {
            const force = (150 - dist) / 150;
            this.velocity.x += dx / dist * force * 0.5;
            this.velocity.y += dy / dist * force * 0.5;
            this.startFlapping(); // Panic flap
        }

        // Update animation phase
        this.flapPhase += this.flapSpeed;
    }

    startGlide() {
        this.isGliding = true;
        this.glideTimer = Math.random() * 100 + 50; // Glide for 50-150 frames
    }

    startFlapping() {
        this.isGliding = false;
        this.glideTimer = 0;
    }

    draw(ctx) {
        ctx.save();
        ctx.translate(this.x, this.y);

        // Calculate rotation: velocity direction
        const flightAngle = Math.atan2(this.velocity.y, this.velocity.x);
        ctx.rotate(flightAngle);

        ctx.fillStyle = this.color;
        ctx.beginPath();

        // Detailed Bird Shape using quadratic curves
        // Wing oscillation (-1 to 1)
        const flap = Math.sin(this.flapPhase);
        const wingY = flap * this.size * 0.8;

        // Center logic
        const bodyLen = this.size * 0.6;

        // 1. Head
        ctx.arc(bodyLen, 0, this.size * 0.25, 0, Math.PI * 2);

        // 2. Left Wing
        ctx.moveTo(0, 0);
        // Control point is out and based on "shoulder" of wing
        // Tip of wing depends on flap
        ctx.quadraticCurveTo(
            -this.size * 0.5, // Control X
            wingY - this.size, // Control Y (Up)
            -this.size, // Tip X
            wingY       // Tip Y
        );
        // Back of wing
        ctx.quadraticCurveTo(
            -this.size * 0.2,
            wingY + this.size * 0.2,
            0, 0
        );

        // 3. Right Wing (symmetrical in 2D side view?? No, this is top-down-ish or side?)
        // Actually, let's do a silhouette that looks good from side/3/4 view.
        // Let's emulate a "V" shape but with body.

        // Simplified elegant silhouette
        //       / \
        //      ( o )>
        //       \ /

        // Redraw for simple elegance
        ctx.closePath(); // Clear previous path work
        ctx.beginPath();

        // Body is a small oval
        ctx.ellipse(0, 0, this.size * 0.8, this.size * 0.3, 0, 0, Math.PI * 2);
        ctx.fill();

        // Wings
        ctx.beginPath();
        ctx.moveTo(0, 0);
        const wingTipX = -this.size * 0.5;
        const wingTipY = -this.size * 1.5 * Math.abs(flap) - 2; // Always flap up? or up/down

        // Left Wing (Background)
        ctx.globalAlpha = 0.7;
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(wingTipX, wingTipY * 0.8, -this.size, wingTipY * 0.8);
        ctx.lineTo(0, 0);
        ctx.fill();

        // Right Wing (Foreground)
        ctx.globalAlpha = 1.0;
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(wingTipX, wingTipY, -this.size, wingTipY);
        // Return path for thickness
        ctx.quadraticCurveTo(wingTipX, wingTipY + 2, 0, 2);
        ctx.fill();

        ctx.restore();
    }
}

export class BirdFlock {
    constructor(count) {
        this.canvas = document.getElementById('bird-canvas');
        this.ctx = this.canvas.getContext('2d');
        this.birds = [];
        this.count = count;
        this.resize();

        // Mouse tracking
        this.mouse = { x: -1000, y: -1000 };
        window.addEventListener('mousemove', (e) => {
            this.mouse.x = e.clientX;
            this.mouse.y = e.clientY;
        });

        // Scroll
        this.lastScrollY = window.scrollY;
        this.scrollDelta = 0;
        window.addEventListener('scroll', () => {
            const current = window.scrollY;
            this.scrollDelta = current - this.lastScrollY;
            this.lastScrollY = current;
        });

        window.addEventListener('resize', () => this.resize());
        this.init();
    }

    resize() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
    }

    init() {
        this.birds = [];
        for (let i = 0; i < this.count; i++) {
            // Less birds, higher quality
            this.birds.push(new Bird(this.canvas.width, this.canvas.height));
        }
    }

    animate() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        this.birds.forEach(bird => {
            bird.update(this.mouse, this.scrollDelta);
            bird.draw(this.ctx);
        });

        // Decay
        this.scrollDelta *= 0.1;

        requestAnimationFrame(() => this.animate());
    }
}
