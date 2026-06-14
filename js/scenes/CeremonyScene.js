/* ============================================
   CeremonyScene — Scene 3: Graduation Ceremony
   Beautiful sky, stage, audience, mayor speech
   with crowd reactions, fireworks, and confetti.
   ============================================ */

class CeremonyScene extends Phaser.Scene {
    constructor() {
        super({ key: 'CeremonyScene' });
    }

    create() {
        const { width, height } = this.scale;
        this.cameras.main.fadeIn(1000, 0, 0, 0);

        this.npcBehavior = new NpcBehavior(this);
        this.particles = new ParticleEffects(this);

        // ---- Sky Background ----
        const sky = this.add.image(0, 0, 'sky-gradient');
        sky.setOrigin(0, 0);
        sky.setDisplaySize(width, height * 0.65);

        // Clouds (simple white ellipses)
        this._createClouds(width, height);

        // ---- Grass ----
        const grassY = height * 0.6;
        for (let x = 0; x < width; x += 16) {
            for (let y = grassY; y < height; y += 16) {
                const tile = this.add.image(x, y, 'grass-tile');
                tile.setOrigin(0, 0);
                tile.setDepth(2);
            }
        }

        // ---- Stage ----
        const stageY = grassY - 10;
        const stage = this.add.image(width / 2, stageY, 'stage');
        stage.setDepth(5);
        stage.setScale(1.1, 1);
        stage.setOrigin(0.5, 0);

        // ---- Characters on stage ----

        // Mayor (left side of stage)
        this.mayor = this.add.image(width / 2 - 60, stageY + 10, 'mayor');
        this.mayor.setDepth(20);
        this.mayor.setScale(2.5);
        this.mayor.setOrigin(0.5, 1);

        // Recipient (center stage, the star!)
        this.recipient = this.add.image(width / 2 + 20, stageY + 10, 'recipient');
        this.recipient.setDepth(20);
        this.recipient.setScale(2.5);
        this.recipient.setOrigin(0.5, 1);

        // ---- Audience ----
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

        // ---- Mayor Speech Sequence ----
        this._startMayorSpeech();
    }

    _createClouds(width, height) {
        for (let i = 0; i < 4; i++) {
            const cloudX = Phaser.Math.Between(20, width - 20);
            const cloudY = Phaser.Math.Between(20, height * 0.2);
            const cloud = this.add.ellipse(cloudX, cloudY,
                Phaser.Math.Between(40, 80),
                Phaser.Math.Between(15, 25),
                0xffffff, 0.6
            );
            cloud.setDepth(1);

            // Slow drift
            this.tweens.add({
                targets: cloud,
                x: cloud.x + Phaser.Math.Between(30, 80),
                duration: Phaser.Math.Between(15000, 30000),
                yoyo: true,
                repeat: -1,
                ease: 'Sine.easeInOut'
            });
        }
    }

    _startMayorSpeech() {
        const { width, height } = this.scale;
        const dialogue = new DialogueSystem(this);

        const speechSequence = [
            {
                speaker: 'Mayor',
                text: 'Welcome everyone.'
            },
            {
                speaker: 'Mayor',
                text: 'Today we celebrate an incredible achievement.'
            },
            {
                speaker: 'Mayor',
                text: 'For surviving deadlines.',
                beforeShow: () => {
                    // Audience cheer after this line is read
                }
            },
            {
                speaker: '',
                text: '* The crowd cheers! *',
                beforeShow: () => {
                    this.npcBehavior.massCheer(this.audience, 50);
                }
            },
            {
                speaker: 'Mayor',
                text: 'For surviving reviews.'
            },
            {
                speaker: '',
                text: '* The crowd cheers louder! *',
                beforeShow: () => {
                    this.npcBehavior.massCheer(this.audience, 50);
                    this.particles.launchFirework(width * 0.3, height * 0.15);
                }
            },
            {
                speaker: 'Mayor',
                text: 'For continuing even on difficult days.'
            },
            {
                speaker: '',
                text: '* The crowd erupts! *',
                beforeShow: () => {
                    this.npcBehavior.massCheer(this.audience, 30);
                    this.particles.launchFirework(width * 0.5, height * 0.1);
                    this.particles.launchFirework(width * 0.7, height * 0.2);
                }
            },
            {
                speaker: 'Mayor',
                text: 'For never giving up.'
            },
            {
                speaker: '',
                text: '* MASSIVE celebration! *',
                beforeShow: () => {
                    this.npcBehavior.massCheer(this.audience, 20);

                    // Big fireworks show
                    for (let i = 0; i < 6; i++) {
                        this.time.delayedCall(i * 300, () => {
                            this.particles.launchFirework(
                                Phaser.Math.Between(30, width - 30),
                                Phaser.Math.Between(20, height * 0.25)
                            );
                        });
                    }
                    // Confetti!
                    this.particles.dropConfetti(3000);
                }
            }
        ];

        // Start dialogue after a brief pause
        this.time.delayedCall(1500, () => {
            dialogue.start(speechSequence, () => {
                // Speech complete — brief celebration, then transition
                this.time.delayedCall(3000, () => {
                    this.cameras.main.fadeOut(1000, 0, 0, 0);
                    this.cameras.main.once('camerafadeoutcomplete', () => {
                        this.scene.start('AwardsScene');
                    });
                });
            });
        });
    }
}
