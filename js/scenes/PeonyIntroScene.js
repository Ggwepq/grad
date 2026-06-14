/* ============================================
   PeonyIntroScene — Scene 2: Blue Peony
   Dark screen, emotional messages, glowing
   peony, petal scatter on click.
   ============================================ */

class PeonyIntroScene extends Phaser.Scene {
    constructor() {
        super({ key: 'PeonyIntroScene' });
    }

    create() {
        const { width, height } = this.scale;
        this.cameras.main.fadeIn(1500, 0, 0, 0);

        this.particles = new ParticleEffects(this);

        // ---- Dark background ----
        this.add.rectangle(width / 2, height / 2, width, height, 0x0a0a1e);

        // Ambient particles (subtle)
        for (let i = 0; i < 8; i++) {
            const dot = this.add.circle(
                Phaser.Math.Between(0, width),
                Phaser.Math.Between(0, height),
                Phaser.Math.Between(1, 2),
                0x4a90d9,
                0.15
            );
            this.tweens.add({
                targets: dot,
                alpha: { from: 0.05, to: 0.2 },
                y: dot.y - Phaser.Math.Between(20, 60),
                duration: Phaser.Math.Between(3000, 6000),
                yoyo: true,
                repeat: -1,
                ease: 'Sine.easeInOut'
            });
        }

        // ---- Message Sequence ----
        const dialogue = new DialogueSystem(this);

        const messages = [
            { speaker: '', text: 'Yey! You\'ve made it.' },
            { speaker: '', text: 'You worked hard for this.' },
            { speaker: '', text: 'Here\'s a blue peony.' },
        ];

        dialogue.start(messages, () => {
            // After messages, show the peony
            this._showPeony();
        });
    }

    _showPeony() {
        const { width, height } = this.scale;
        const peonyX = width / 2;
        const peonyY = height / 2 - 20;

        // Peony appears
        const peony = this.add.image(peonyX, peonyY, 'peony-blue');
        peony.setScale(0);
        peony.setDepth(100);

        // Glow effect (larger, blurred version behind)
        const glow = this.add.circle(peonyX, peonyY, 40, 0x4a90d9, 0.15);
        glow.setDepth(99);
        glow.setScale(0);

        // Animate peony appearing
        this.tweens.add({
            targets: [peony, glow],
            scale: { from: 0, to: 2 },
            duration: 1000,
            ease: 'Back.easeOut'
        });

        // Glow pulse
        this.tweens.add({
            targets: glow,
            scale: { from: 2, to: 2.8 },
            alpha: { from: 0.15, to: 0.05 },
            duration: 1500,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut',
            delay: 1000
        });

        // Peony gentle bob
        this.tweens.add({
            targets: peony,
            y: peonyY - 4,
            duration: 2000,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut',
            delay: 1000
        });

        // "Click the peony" text
        const hintText = this.add.text(width / 2, peonyY + 60, '✦ Click the peony ✦', {
            fontFamily: '"Press Start 2P"',
            fontSize: '7px',
            color: '#6ab0ff',
            resolution: 2
        }).setOrigin(0.5);
        hintText.setDepth(100);
        hintText.setAlpha(0);

        this.tweens.add({
            targets: hintText,
            alpha: 1,
            duration: 800,
            delay: 1200
        });

        // Blink hint
        this.tweens.add({
            targets: hintText,
            alpha: { from: 1, to: 0.3 },
            duration: 1000,
            yoyo: true,
            repeat: -1,
            delay: 2000
        });

        // Make peony interactive
        peony.setInteractive({ useHandCursor: true });

        peony.on('pointerdown', () => {
            peony.disableInteractive();
            hintText.destroy();

            // Petal scatter!
            this.particles.scatterPetals(peonyX, peonyY, 24);

            // Peony disappears
            this.tweens.add({
                targets: [peony, glow],
                alpha: 0,
                scale: 0.5,
                duration: 800,
                ease: 'Power2'
            });

            // Transition
            this.time.delayedCall(1500, () => {
                this.cameras.main.fadeOut(1000, 0, 0, 0);
                this.cameras.main.once('camerafadeoutcomplete', () => {
                    this.scene.start('CeremonyScene');
                });
            });
        });
    }
}
