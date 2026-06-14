/* ============================================
   EndingScene — Scene 7: Blue Peony Field
   The most beautiful scene.
   Sincere, peaceful, heartfelt.
   Blue peonies, wind, fireflies, final message.
   ============================================ */

class EndingScene extends Phaser.Scene {
    constructor() {
        super({ key: 'EndingScene' });
    }

    create() {
        const { width, height } = this.scale;

        this.particles = new ParticleEffects(this);

        // ---- Long fade in (2 seconds) ----
        this.cameras.main.fadeIn(2000, 0, 0, 0);

        // ---- Night Sky ----
        const sky = this.add.image(0, 0, 'night-sky');
        sky.setOrigin(0, 0);
        sky.setDisplaySize(width, height);

        // ---- Stars ----
        for (let i = 0; i < 50; i++) {
            const star = this.add.image(
                Phaser.Math.Between(0, width),
                Phaser.Math.Between(0, height * 0.5),
                'star'
            );
            star.setAlpha(Phaser.Math.FloatBetween(0.2, 0.9));
            star.setDepth(1);
            star.setScale(Phaser.Math.FloatBetween(0.5, 1.5));

            // Twinkle
            this.tweens.add({
                targets: star,
                alpha: Phaser.Math.FloatBetween(0.05, 0.3),
                duration: Phaser.Math.Between(1500, 4000),
                yoyo: true,
                repeat: -1,
                delay: Phaser.Math.Between(0, 2000),
                ease: 'Sine.easeInOut'
            });
        }

        // ---- Moon ----
        const moon = this.add.circle(width * 0.8, height * 0.1, 20, 0xf5f5dc, 0.8);
        moon.setDepth(2);
        // Moon glow
        const moonGlow = this.add.circle(width * 0.8, height * 0.1, 35, 0xf5f5dc, 0.08);
        moonGlow.setDepth(1);
        this.tweens.add({
            targets: moonGlow,
            scale: { from: 1, to: 1.3 },
            alpha: { from: 0.08, to: 0.03 },
            duration: 3000,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
        });

        // ---- Blue Peony Field ----
        const fieldY = height * 0.6;

        // Ground: dark grass with blue tint
        for (let x = 0; x < width; x += 16) {
            for (let y = fieldY; y < height; y += 16) {
                const tile = this.add.image(x, y, 'grass-tile');
                tile.setOrigin(0, 0);
                tile.setDepth(2);
                tile.setTint(0x3a5a6a); // Blue-ish dark tint for night
            }
        }

        // ---- Blue Peonies scattered across the field ----
        const peonies = [];
        for (let i = 0; i < 18; i++) {
            const px = Phaser.Math.Between(10, width - 10);
            const py = Phaser.Math.Between(fieldY + 10, height - 20);
            const peony = this.add.image(px, py, 'peony-blue');
            peony.setDepth(10 + (py / height) * 10); // Depth sort by Y
            peony.setScale(Phaser.Math.FloatBetween(0.6, 1.2));
            peony.setAlpha(Phaser.Math.FloatBetween(0.6, 0.9));
            peonies.push(peony);

            // Gentle sway
            this.tweens.add({
                targets: peony,
                x: peony.x + Phaser.Math.Between(-3, 3),
                angle: Phaser.Math.Between(-5, 5),
                duration: Phaser.Math.Between(2000, 4000),
                yoyo: true,
                repeat: -1,
                ease: 'Sine.easeInOut',
                delay: Phaser.Math.Between(0, 2000)
            });

            // Soft glow under each peony
            const glow = this.add.circle(px, py + 5, 12, 0x4a90d9, 0.06);
            glow.setDepth(peony.depth - 1);
            this.tweens.add({
                targets: glow,
                alpha: { from: 0.06, to: 0.02 },
                scale: { from: 1, to: 1.3 },
                duration: Phaser.Math.Between(2000, 3500),
                yoyo: true,
                repeat: -1,
                ease: 'Sine.easeInOut'
            });
        }

        // ---- Fireflies ----
        this.particles.spawnFireflies(
            { x: 0, y: fieldY - 60, width: width, height: height - fieldY + 60 },
            18
        );

        // ---- Wind particles ----
        this.particles.createWindParticles(
            { x: 0, y: fieldY - 40, width: width, height: height - fieldY + 40 }
        );

        // ---- Final Message Sequence ----
        // Wait for the scene to breathe (2 seconds of just the field)
        this.time.delayedCall(3000, () => {
            this._showFinalMessages();
        });
    }

    _showFinalMessages() {
        const { width, height } = this.scale;

        const messages = [
            'Congratulations.',
            'You made it.',
            'No reviews tomorrow.',
            'Get some rest.',
            'You deserve it.',
        ];

        const finalMessage = 'The next chapter starts now.';

        // Display messages one at a time with fade in/out
        let delay = 0;
        const messageDuration = 2500;
        const fadeTime = 600;

        const messageText = this.add.text(width / 2, height * 0.35, '', {
            fontFamily: '"Press Start 2P"',
            fontSize: '10px',
            color: '#ffffff',
            align: 'center',
            resolution: 2,
            lineSpacing: 6,
            wordWrap: { width: width - 60 }
        }).setOrigin(0.5).setDepth(100).setAlpha(0);

        messages.forEach((msg, i) => {
            // Fade in
            this.time.delayedCall(delay, () => {
                messageText.setText(msg);
                this.tweens.add({
                    targets: messageText,
                    alpha: 1,
                    duration: fadeTime,
                    ease: 'Power2'
                });
            });

            // Fade out
            this.time.delayedCall(delay + messageDuration - fadeTime, () => {
                this.tweens.add({
                    targets: messageText,
                    alpha: 0,
                    duration: fadeTime,
                    ease: 'Power2'
                });
            });

            delay += messageDuration;
        });

        // Longer pause before the final message
        delay += 1500;

        // Final message — special styling
        this.time.delayedCall(delay, () => {
            messageText.setStyle({
                fontFamily: '"Press Start 2P"',
                fontSize: '10px',
                color: '#6ab0ff', // Blue — her favorite color. This is the emotional moment.
                align: 'center',
                resolution: 2,
                stroke: '#1a1a4e',
                strokeThickness: 2,
                wordWrap: { width: width - 60 }
            });
            messageText.setText(finalMessage);
            this.tweens.add({
                targets: messageText,
                alpha: 1,
                duration: 1200,
                ease: 'Power1'
            });

            // Scatter some petals gently
            this.time.delayedCall(500, () => {
                this.particles.scatterPetals(width / 2, height * 0.45, 8);
            });

            // After showing, slowly fade out the text
            this.time.delayedCall(5000, () => {
                this.tweens.add({
                    targets: messageText,
                    alpha: 0,
                    duration: 2000,
                    ease: 'Power1'
                });
            });
        });

        // The scene loops forever after this.
        // No further interactions. The experience ends here.
        // The peonies sway, fireflies float, wind drifts.
        // Peace.
    }
}
