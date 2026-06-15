class EndingScene extends Phaser.Scene {
    constructor() {
        super({ key: 'EndingScene' });
    }

    create() {
        const { width, height } = this.cameras.main;

        // --- Systems ---
        this.audio = new AudioManager(this);
        this.particles = new ParticleEffects(this);

        // ==============================================
        // NIGHT SKY — upper 55%
        // ==============================================
        const skyHeight = Math.floor(height * 0.55);
        const sky = this.add.image(0, 0, 'night-sky');
        sky.setOrigin(0, 0);
        sky.setDisplaySize(width, skyHeight);
        sky.setDepth(0);

        // ==============================================
        // TWINKLING STARS
        // ==============================================
        this.stars = [];
        for (let i = 0; i < 40; i++) {
            const sx = Phaser.Math.Between(10, width - 10);
            const sy = Phaser.Math.Between(10, skyHeight - 30);
            const star = this.add.image(sx, sy, 'star');
            star.setDepth(1);
            star.setScale(Phaser.Math.FloatBetween(0.3, 0.8));
            star.setAlpha(Phaser.Math.FloatBetween(0.3, 0.9));

            // Twinkling
            this.tweens.add({
                targets: star,
                alpha: { from: star.alpha, to: Phaser.Math.FloatBetween(0.1, 0.4) },
                scale: { from: star.scale, to: star.scale * 0.7 },
                duration: Phaser.Math.Between(1500, 3500),
                yoyo: true,
                repeat: -1,
                ease: 'Sine.easeInOut',
                delay: Phaser.Math.Between(0, 2000)
            });
            this.stars.push(star);
        }

        // ==============================================
        // MOON with glow (upper right)
        // ==============================================
        const moonX = width * 0.8;
        const moonY = height * 0.12;

        // Soft glow behind moon
        const moonGlow = this.add.circle(moonX, moonY, 40, 0xeeeeff, 0.08);
        moonGlow.setDepth(1);
        this.tweens.add({
            targets: moonGlow,
            alpha: { from: 0.08, to: 0.15 },
            scale: { from: 1, to: 1.2 },
            duration: 3000,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
        });

        // Moon circle
        const moon = this.add.circle(moonX, moonY, 18, 0xf5f0d0);
        moon.setDepth(2);

        // Slight crescent shadow
        const moonShadow = this.add.circle(moonX + 5, moonY - 3, 15, 0x1a1a3e, 0.4);
        moonShadow.setDepth(3);

        // ==============================================
        // DARK GRASS — lower 45%
        // ==============================================
        const grassStartY = skyHeight;
        for (let x = 0; x < width; x += 16) {
            for (let y = grassStartY; y < height; y += 16) {
                const tile = this.add.image(x, y, 'grass-tile');
                tile.setOrigin(0, 0);
                tile.setDepth(0);
                tile.setTint(0x3a5a6a);
            }
        }

        // ==============================================
        // BLUE PEONIES scattered across the grass
        // ==============================================
        this.peonySprites = [];
        const peonyCount = 500;
        for (let i = 0; i < peonyCount; i++) {
            const px = Phaser.Math.Between(20, width - 20);
            const py = Phaser.Math.Between(grassStartY + 15, height - 20);

            // Soft glow under peony
            const glow = this.add.circle(px, py + 4, 14, 0x6ab0ff, 0.12);
            glow.setDepth(4);
            this.tweens.add({
                targets: glow,
                alpha: { from: 0.08, to: 0.18 },
                scale: { from: 0.9, to: 1.1 },
                duration: Phaser.Math.Between(2000, 3500),
                yoyo: true,
                repeat: -1,
                ease: 'Sine.easeInOut',
                delay: Phaser.Math.Between(0, 2000)
            });

            const peony = this.add.image(px, py, 'peony-blue');
            peony.setDepth(5);
            peony.setScale(Phaser.Math.FloatBetween(0.8, 1.2));

            // Gentle sway
            this.tweens.add({
                targets: peony,
                angle: { from: -4, to: 4 },
                duration: Phaser.Math.Between(2000, 4000),
                yoyo: true,
                repeat: -1,
                ease: 'Sine.easeInOut',
                delay: Phaser.Math.Between(0, 2000)
            });

            this.peonySprites.push(peony);
        }

        // ==============================================
        // FIREFLIES
        // ==============================================
        this.particles.spawnFireflies(
            { x: 0, y: grassStartY - 20, width: width, height: height - grassStartY + 20 },
            15
        );

        // ==============================================
        // WIND PARTICLES
        // ==============================================
        this.particles.createWindParticles(
            { x: 0, y: grassStartY, width: width, height: height - grassStartY }
        );

        // ==============================================
        // CAMERA FADE IN (long, peaceful)
        // ==============================================
        this.cameras.main.fadeIn(2000, 0, 0, 0);

        // --- BGM ---
        this.audio.playBGM('bgm-ending');

        // ==============================================
        // MESSAGE SEQUENCE (after scene breathes)
        // ==============================================
        this.time.delayedCall(3000, () => {
            this._startMessages();
        });
    }

    _startMessages() {
        const { width, height } = this.cameras.main;

        const messages = [
            { text: 'Congratulations.', style: 'normal', holdMs: 2500 },
            { text: 'You made it.', style: 'normal', holdMs: 2500 },
            { text: 'No reviews tomorrow.', style: 'normal', holdMs: 2500 },
            { text: 'Get some rest.', style: 'normal', holdMs: 2500 },
            { text: 'You deserve it.', style: 'normal', holdMs: 3500 },
            { text: 'The next chapter starts now.', style: 'special', holdMs: 5000 }
        ];

        const messageY = height * 0.35;
        let delay = 0;

        messages.forEach((msg, index) => {
            // Extra pause before the final special message
            if (index === messages.length - 1) {
                delay += 2000; // longer pause
            }

            const fadeInDuration = 1200;
            const fadeOutDuration = 1000;
            const gapBetween = 800;

            this.time.delayedCall(delay, () => {
                const isSpecial = msg.style === 'special';

                const textConfig = {
                    fontFamily: 'serif',
                    fontSize: isSpecial ? '22px' : '20px',
                    color: isSpecial ? '#6ab0ff' : '#ffffff',
                    stroke: isSpecial ? '#1a1a4e' : '#111133',
                    strokeThickness: isSpecial ? 4 : 3,
                    align: 'center'
                };

                const text = this.add.text(width / 2, messageY, msg.text, textConfig);
                text.setOrigin(0.5);
                text.setDepth(50);
                text.setAlpha(0);

                // Fade in
                this.tweens.add({
                    targets: text,
                    alpha: 1,
                    y: messageY - 5,
                    duration: fadeInDuration,
                    ease: 'Quad.easeOut'
                });

                // Fade out after hold
                this.tweens.add({
                    targets: text,
                    alpha: 0,
                    y: messageY - 15,
                    duration: fadeOutDuration,
                    delay: fadeInDuration + msg.holdMs,
                    ease: 'Quad.easeIn',
                    onComplete: () => {
                        text.destroy();

                        // After the last message: scatter petals
                        if (index === messages.length - 1) {
                            this._afterFinalMessage();
                        }
                    }
                });
            });

            delay += fadeInDuration + msg.holdMs + fadeOutDuration + gapBetween;
        });
    }

    _afterFinalMessage() {
        const { width, height } = this.cameras.main;

        // Scatter petals gently
        for (let i = 0; i < 4; i++) {
            this.time.delayedCall(i * 500, () => {
                this.particles.scatterPetals(
                    Phaser.Math.Between(100, width - 100),
                    Phaser.Math.Between(height * 0.3, height * 0.6),
                    8
                );
            });
        }

        // Scene loops forever — peonies sway, fireflies float, wind drifts.
        // No further interactions needed.
    }
}
