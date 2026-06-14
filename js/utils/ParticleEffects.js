/* ============================================
   ParticleEffects — Fireworks, Confetti,
   Petals, Fireflies
   ============================================ */

class ParticleEffects {
    constructor(scene) {
        this.scene = scene;
    }

    /**
     * Launch a firework explosion at (x, y)
     */
    launchFirework(x, y) {
        const colorIndex = Phaser.Math.Between(0, 5);
        const key = `firework-${colorIndex}`;

        // Trail going up
        const trailY = y + 200;
        const trail = this.scene.add.circle(x, trailY, 2, 0xffffff);
        trail.setDepth(500);

        this.scene.tweens.add({
            targets: trail,
            y: y,
            duration: 400,
            ease: 'Power2',
            onComplete: () => {
                trail.destroy();
                // Explosion
                this._burst(x, y);
            }
        });
    }

    _burst(x, y) {
        const particleCount = 20;
        const particles = [];

        for (let i = 0; i < particleCount; i++) {
            const colorIndex = Phaser.Math.Between(0, 5);
            const key = `firework-${colorIndex}`;
            const p = this.scene.add.image(x, y, key);
            p.setDepth(500);
            p.setScale(Phaser.Math.FloatBetween(0.5, 1.5));

            const angle = (i / particleCount) * Math.PI * 2;
            const speed = Phaser.Math.Between(60, 140);
            const targetX = x + Math.cos(angle) * speed;
            const targetY = y + Math.sin(angle) * speed;

            particles.push(p);

            this.scene.tweens.add({
                targets: p,
                x: targetX,
                y: targetY + Phaser.Math.Between(20, 60),
                alpha: 0,
                scale: 0,
                duration: Phaser.Math.Between(600, 1200),
                ease: 'Power2',
                onComplete: () => p.destroy()
            });
        }
    }

    /**
     * Drop confetti across the screen
     */
    dropConfetti(duration = 3000) {
        const { width } = this.scene.scale;
        const count = 40;
        const confettiPieces = [];

        for (let i = 0; i < count; i++) {
            this.scene.time.delayedCall(Phaser.Math.Between(0, duration * 0.6), () => {
                const colorIndex = Phaser.Math.Between(0, 6);
                const c = this.scene.add.image(
                    Phaser.Math.Between(0, width),
                    -10,
                    `confetti-${colorIndex}`
                );
                c.setDepth(600);
                c.setScale(Phaser.Math.FloatBetween(0.8, 1.5));
                confettiPieces.push(c);

                const targetY = this.scene.scale.height + 20;
                const sway = Phaser.Math.Between(-60, 60);

                this.scene.tweens.add({
                    targets: c,
                    y: targetY,
                    x: c.x + sway,
                    rotation: Phaser.Math.FloatBetween(-3, 3),
                    duration: Phaser.Math.Between(2000, 4000),
                    ease: 'Sine.easeIn',
                    onComplete: () => c.destroy()
                });

                // Flip effect
                this.scene.tweens.add({
                    targets: c,
                    scaleX: { from: 1, to: -1 },
                    duration: 300,
                    yoyo: true,
                    repeat: -1
                });
            });
        }
    }

    /**
     * Scatter petals from a point
     */
    scatterPetals(x, y, count = 16) {
        for (let i = 0; i < count; i++) {
            const petal = this.scene.add.image(x, y, 'petal');
            petal.setDepth(500);
            petal.setScale(Phaser.Math.FloatBetween(0.5, 1.5));
            petal.setAlpha(0.9);

            const angle = (i / count) * Math.PI * 2 + Phaser.Math.FloatBetween(-0.3, 0.3);
            const dist = Phaser.Math.Between(60, 160);
            const targetX = x + Math.cos(angle) * dist;
            const targetY = y + Math.sin(angle) * dist + Phaser.Math.Between(20, 80);

            this.scene.tweens.add({
                targets: petal,
                x: targetX,
                y: targetY,
                alpha: 0,
                rotation: Phaser.Math.FloatBetween(-2, 2),
                scale: 0.2,
                duration: Phaser.Math.Between(1200, 2500),
                ease: 'Power1',
                delay: Phaser.Math.Between(0, 200),
                onComplete: () => petal.destroy()
            });
        }
    }

    /**
     * Spawn floating fireflies in a zone
     */
    spawnFireflies(bounds, count = 15) {
        const fireflies = [];
        for (let i = 0; i < count; i++) {
            const ff = this.scene.add.image(
                Phaser.Math.Between(bounds.x, bounds.x + bounds.width),
                Phaser.Math.Between(bounds.y, bounds.y + bounds.height),
                'firefly'
            );
            ff.setDepth(400);
            ff.setAlpha(Phaser.Math.FloatBetween(0.3, 0.8));
            ff.setScale(Phaser.Math.FloatBetween(0.5, 1.2));
            fireflies.push(ff);

            // Float around
            this._floatFirefly(ff, bounds);

            // Pulse glow
            this.scene.tweens.add({
                targets: ff,
                alpha: { from: ff.alpha, to: Phaser.Math.FloatBetween(0.1, 0.4) },
                duration: Phaser.Math.Between(1500, 3000),
                yoyo: true,
                repeat: -1,
                ease: 'Sine.easeInOut'
            });
        }
        return fireflies;
    }

    _floatFirefly(ff, bounds) {
        const newX = Phaser.Math.Between(bounds.x, bounds.x + bounds.width);
        const newY = Phaser.Math.Between(bounds.y, bounds.y + bounds.height);

        this.scene.tweens.add({
            targets: ff,
            x: newX,
            y: newY,
            duration: Phaser.Math.Between(4000, 8000),
            ease: 'Sine.easeInOut',
            onComplete: () => {
                if (ff.active) this._floatFirefly(ff, bounds);
            }
        });
    }

    /**
     * Musical notes floating up (for singing scene)
     */
    emitMusicalNotes(x, y, duration = 5000) {
        const noteTimer = this.scene.time.addEvent({
            delay: 400,
            repeat: Math.floor(duration / 400),
            callback: () => {
                const note = this.scene.add.image(
                    x + Phaser.Math.Between(-20, 20),
                    y,
                    'musical-note'
                );
                note.setDepth(500);
                note.setScale(Phaser.Math.FloatBetween(0.8, 1.5));
                note.setTint(Phaser.Math.Between(0, 1) ? 0xff6b6b : 0x666666);

                this.scene.tweens.add({
                    targets: note,
                    y: y - Phaser.Math.Between(60, 120),
                    x: note.x + Phaser.Math.Between(-40, 40),
                    alpha: 0,
                    rotation: Phaser.Math.FloatBetween(-0.5, 0.5),
                    scale: 0.3,
                    duration: Phaser.Math.Between(1000, 2000),
                    ease: 'Power1',
                    onComplete: () => note.destroy()
                });
            }
        });
        return noteTimer;
    }

    /**
     * Bonk stars spinning around a point
     */
    showBonkStars(x, y) {
        const stars = [];
        for (let i = 0; i < 5; i++) {
            const star = this.scene.add.image(x, y, 'bonk-star');
            star.setDepth(600);
            star.setScale(0.8);
            stars.push(star);

            // Orbit around the point
            const angle = (i / 5) * Math.PI * 2;
            const radius = 18;

            this.scene.tweens.add({
                targets: star,
                angle: 360,
                duration: 800,
                repeat: -1
            });

            // Use a custom update to orbit
            const orbitSpeed = 0.03;
            let currentAngle = angle;
            star.updateOrbit = () => {
                currentAngle += orbitSpeed;
                star.x = x + Math.cos(currentAngle) * radius;
                star.y = y - 10 + Math.sin(currentAngle) * (radius * 0.5);
            };

            this.scene.events.on('update', star.updateOrbit);

            // Cleanup after some time
            this.scene.time.delayedCall(4000, () => {
                this.scene.events.off('update', star.updateOrbit);
                this.scene.tweens.add({
                    targets: star,
                    alpha: 0,
                    scale: 0,
                    duration: 500,
                    onComplete: () => star.destroy()
                });
            });
        }
        return stars;
    }

    /**
     * Wind particles drifting (for ending scene)
     */
    createWindParticles(bounds) {
        const particles = [];
        const createParticle = () => {
            const p = this.scene.add.rectangle(
                bounds.x - 10,
                Phaser.Math.Between(bounds.y, bounds.y + bounds.height),
                Phaser.Math.Between(8, 20),
                1,
                0xffffff,
                Phaser.Math.FloatBetween(0.05, 0.15)
            );
            p.setDepth(300);
            particles.push(p);

            this.scene.tweens.add({
                targets: p,
                x: bounds.x + bounds.width + 20,
                y: p.y + Phaser.Math.Between(-30, 30),
                alpha: 0,
                duration: Phaser.Math.Between(4000, 8000),
                ease: 'Sine.easeInOut',
                onComplete: () => {
                    p.destroy();
                    const idx = particles.indexOf(p);
                    if (idx > -1) particles.splice(idx, 1);
                }
            });
        };

        // Spawn wind particles periodically
        this.scene.time.addEvent({
            delay: 600,
            loop: true,
            callback: createParticle
        });

        // Initial batch
        for (let i = 0; i < 5; i++) {
            createParticle();
        }

        return particles;
    }
}
