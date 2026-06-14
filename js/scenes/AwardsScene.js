/* ============================================
   AwardsScene — Scene 4: Trait Awards
   Blue peonies reveal personality traits.
   Each click unlocks a trait with flourish.
   ============================================ */

class AwardsScene extends Phaser.Scene {
    constructor() {
        super({ key: 'AwardsScene' });
    }

    create() {
        const { width, height } = this.scale;
        this.cameras.main.fadeIn(1000, 0, 0, 0);

        this.npcBehavior = new NpcBehavior(this);
        this.particles = new ParticleEffects(this);

        // ---- Same ceremony background ----
        const sky = this.add.image(0, 0, 'sky-gradient');
        sky.setOrigin(0, 0);
        sky.setDisplaySize(width, height * 0.65);

        const grassY = height * 0.6;
        for (let x = 0; x < width; x += 16) {
            for (let y = grassY; y < height; y += 16) {
                const tile = this.add.image(x, y, 'grass-tile');
                tile.setOrigin(0, 0);
                tile.setDepth(2);
            }
        }

        // Stage
        const stageY = grassY - 10;
        const stage = this.add.image(width / 2, stageY, 'stage');
        stage.setDepth(5);
        stage.setScale(1.1, 1);
        stage.setOrigin(0.5, 0);

        // Mayor
        this.mayor = this.add.image(width / 2 - 60, stageY + 10, 'mayor');
        this.mayor.setDepth(20);
        this.mayor.setScale(2.5);
        this.mayor.setOrigin(0.5, 1);

        // Recipient
        this.recipient = this.add.image(width / 2 + 20, stageY + 10, 'recipient');
        this.recipient.setDepth(20);
        this.recipient.setScale(2.5);
        this.recipient.setOrigin(0.5, 1);

        // Audience
        this.audience = [];
        const audienceY = stageY + 70;
        const audienceSpacing = width / 9;
        for (let i = 0; i < 8; i++) {
            const ax = audienceSpacing * (i + 0.5);
            const ay = audienceY + Phaser.Math.Between(0, 20);
            const villager = this.add.image(ax, ay, `villager-${i}`);
            villager.setDepth(15);
            villager.setScale(2);
            villager.setOrigin(0.5, 1);
            this.audience.push(villager);
        }

        // ---- Mayor introduces awards ----
        const dialogue = new DialogueSystem(this);

        this.time.delayedCall(800, () => {
            dialogue.start([
                { speaker: 'Mayor', text: 'Before we conclude, we would like to recognize a few things.' }
            ], () => {
                this._showTraitPeonies();
            });
        });
    }

    _showTraitPeonies() {
        const { width, height } = this.scale;

        const traits = [
            { emoji: '🏆', name: 'Competitive', reaction: 'cheer' },
            { emoji: '💪', name: 'Persistent', reaction: 'cheer' },
            { emoji: '🥁', name: 'Future Drummer', reaction: 'cheer' },
            { emoji: '⛰️', name: 'Mountain Climber', reaction: 'cheer' },
            { emoji: '🌸', name: 'Secretly Sweet', reaction: 'aww' },
        ];

        // Layout: peonies in a row
        const peonyY = height * 0.3;
        const startX = width * 0.15;
        const spacing = (width * 0.7) / (traits.length - 1);

        const peonies = [];
        let currentTraitIndex = 0;

        // Instruction text
        const instructionText = this.add.text(width / 2, peonyY - 50, '✦ Click each peony ✦', {
            fontFamily: '"Press Start 2P"',
            fontSize: '7px',
            color: '#f4d35e',
            resolution: 2
        }).setOrigin(0.5).setDepth(100);

        this.tweens.add({
            targets: instructionText,
            alpha: { from: 1, to: 0.4 },
            duration: 1000,
            yoyo: true,
            repeat: -1
        });

        // Create peonies
        traits.forEach((trait, i) => {
            const px = startX + i * spacing;
            const peony = this.add.image(px, peonyY, 'peony-blue');
            peony.setDepth(50);
            peony.setScale(0);
            peony.setAlpha(0.5);

            // Staggered appear
            this.tweens.add({
                targets: peony,
                scale: 1.3,
                alpha: 0.6,
                duration: 500,
                delay: i * 200,
                ease: 'Back.easeOut'
            });

            // Gentle bob
            this.tweens.add({
                targets: peony,
                y: peonyY - 3,
                duration: Phaser.Math.Between(1800, 2500),
                yoyo: true,
                repeat: -1,
                ease: 'Sine.easeInOut',
                delay: i * 300
            });

            peonies.push({ sprite: peony, trait, revealed: false, x: px });
        });

        // Click handler: only the current peony is interactive
        const activateNextPeony = () => {
            if (currentTraitIndex >= traits.length) return;

            const current = peonies[currentTraitIndex];
            current.sprite.setAlpha(1);
            current.sprite.setInteractive({ useHandCursor: true });

            // Highlight pulse
            const highlightTween = this.tweens.add({
                targets: current.sprite,
                scale: { from: 1.3, to: 1.5 },
                duration: 500,
                yoyo: true,
                repeat: -1
            });

            current.sprite.once('pointerdown', () => {
                current.sprite.disableInteractive();
                highlightTween.stop();
                current.revealed = true;

                // Petal scatter
                this.particles.scatterPetals(current.x, peonyY, 10);

                // Flourish: peony glows and trait text appears
                this.tweens.add({
                    targets: current.sprite,
                    scale: 1.8,
                    alpha: 0.3,
                    duration: 600,
                    ease: 'Power2'
                });

                // Trait text
                const traitText = this.add.text(current.x, peonyY + 40, `${current.trait.emoji} ${current.trait.name}`, {
                    fontFamily: '"Press Start 2P"',
                    fontSize: '7px',
                    color: '#ffffff',
                    align: 'center',
                    resolution: 2,
                    stroke: '#2a2a5a',
                    strokeThickness: 2
                }).setOrigin(0.5).setDepth(100);

                traitText.setScale(0);
                this.tweens.add({
                    targets: traitText,
                    scale: 1,
                    duration: 400,
                    ease: 'Back.easeOut'
                });

                // Audience reaction
                if (current.trait.reaction === 'aww') {
                    // Special "aww" for Secretly Sweet
                    this.audience.forEach((npc, j) => {
                        this.time.delayedCall(j * 100, () => {
                            this.npcBehavior.showSpeechBubble(npc, 'Awww!', 1500);
                            this.npcBehavior.dance(npc);
                        });
                    });
                } else {
                    this.npcBehavior.massCheer(this.audience, 50);
                    // Random encouraging speech bubble
                    const npc = Phaser.Utils.Array.GetRandom(this.audience);
                    this.npcBehavior.showSpeechBubble(npc, '👏👏👏', 1500);
                }

                // Small firework
                this.particles.launchFirework(current.x, peonyY - 50);

                currentTraitIndex++;

                if (currentTraitIndex < traits.length) {
                    // Activate next after a beat
                    this.time.delayedCall(1200, activateNextPeony);
                } else {
                    // All traits revealed!
                    instructionText.destroy();
                    this._allTraitsRevealed();
                }
            });
        };

        // Start with first peony after peonies finish appearing
        this.time.delayedCall(traits.length * 200 + 600, activateNextPeony);
    }

    _allTraitsRevealed() {
        const { width, height } = this.scale;

        // Celebratory moment
        this.particles.dropConfetti(2000);
        for (let i = 0; i < 3; i++) {
            this.time.delayedCall(i * 400, () => {
                this.particles.launchFirework(
                    Phaser.Math.Between(40, width - 40),
                    Phaser.Math.Between(20, height * 0.2)
                );
            });
        }
        this.npcBehavior.massCheer(this.audience, 30);

        // Transition to performance
        this.time.delayedCall(3000, () => {
            this.cameras.main.fadeOut(1000, 0, 0, 0);
            this.cameras.main.once('camerafadeoutcomplete', () => {
                this.scene.start('PerformanceScene');
            });
        });
    }
}
