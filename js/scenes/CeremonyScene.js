class CeremonyScene extends Phaser.Scene {
    constructor() {
        super({ key: 'CeremonyScene' });
    }

    create() {
        const { width, height } = this.cameras.main;

        // --- Systems ---
        this.audio = new AudioManager(this);
        this.npc = new NpcBehavior(this);
        this.particles = new ParticleEffects(this);

        // --- Full grass tile background ---
        for (let x = 0; x < width; x += 16) {
            for (let y = 0; y < height; y += 16) {
                const tile = this.add.image(x, y, 'grass-tile');
                tile.setOrigin(0, 0);
                tile.setDepth(0);
            }
        }

        // --- Decorative trees at edges ---
        const treePositions = [
            { x: 30, y: 40 },
            { x: width - 35, y: 50 },
            { x: 20, y: height - 60 },
            { x: width - 25, y: height - 50 },
            { x: 60, y: height * 0.5 },
            { x: width - 50, y: height * 0.45 }
        ];
        treePositions.forEach(pos => {
            const tree = this.add.image(pos.x, pos.y, 'tree');
            tree.setDepth(pos.y); // depth sort by y
        });

        // --- Stage in upper-center ---
        const stageY = height * 0.3;
        const stage = this.add.image(width / 2, stageY, 'stage');
        stage.setDepth(5);
        stage.setOrigin(0.5, 0.5);

        // --- Mayor on left of stage ---
        this.mayor = this.add.sprite(width / 2 - 50, stageY, 'mayor');
        this.mayor.setDepth(20);
        this.mayor.setScale(2);
        this.mayor.setFrame(0);

        // --- Recipient on right of stage ---
        this.recipient = this.add.sprite(width / 2 + 30, stageY, 'recipient');
        this.recipient.setDepth(20);
        this.recipient.setScale(2);
        this.recipient.setFrame(0);

        // --- Audience in rows below stage ---
        this.audience = [];
        const audienceStartY = stageY + 80;
        const audienceSpacing = width / 9;
        for (let i = 0; i < 8; i++) {
            const ax = audienceSpacing * (i + 0.5);
            const row = (i < 4) ? 0 : 1;
            const ay = audienceStartY + row * 35 + Phaser.Math.Between(0, 10);
            const villager = this.add.sprite(ax, ay, `villager-${i}`);
            villager.setDepth(10 + row * 5);
            villager.setScale(2);
            villager.setFrame(0);
            this.audience.push(villager);
        }

        // --- Wander audience gently ---
        this.audience.forEach(v => {
            this.npc.wander(v, {
                x: v.x - 15, y: v.y - 8,
                width: 30, height: 16
            });
        });

        // --- Camera fade in ---
        this.cameras.main.fadeIn(1000);

        // --- BGM ---
        this.audio.playBGM('bgm-celebration');

        // --- Start mayor speech after delay ---
        this.time.delayedCall(1500, () => {
            this._startMayorSpeech();
        });
    }

    _startMayorSpeech() {
        const dialogue = new DialogueSystem(this);

        const messages = [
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
                text: 'For surviving deadlines.'
            },
            {
                speaker: '',
                text: '* The crowd cheers! *',
                beforeShow: () => {
                    this.npc.massCheer(this.audience, 100);
                    this.audio.playSFX('sfx-cheer');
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
                    this.npc.massCheer(this.audience, 80);
                    this.audio.playSFX('sfx-cheer');
                    this.particles.launchFirework(
                        Phaser.Math.Between(100, 540),
                        Phaser.Math.Between(30, 100)
                    );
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
                    this.npc.massCheer(this.audience, 60);
                    this.audio.playSFX('sfx-cheer');
                    this.particles.launchFirework(
                        Phaser.Math.Between(80, 300),
                        Phaser.Math.Between(30, 80)
                    );
                    this.time.delayedCall(400, () => {
                        this.particles.launchFirework(
                            Phaser.Math.Between(340, 560),
                            Phaser.Math.Between(30, 80)
                        );
                    });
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
                    this.npc.massCheer(this.audience, 40);
                    this.audio.playSFX('sfx-cheer');
                    this.particles.dropConfetti(4000);
                    // 6 fireworks staggered
                    for (let i = 0; i < 6; i++) {
                        this.time.delayedCall(i * 300, () => {
                            this.particles.launchFirework(
                                Phaser.Math.Between(60, 580),
                                Phaser.Math.Between(20, 120)
                            );
                            this.audio.playSFX('sfx-firework');
                        });
                    }
                }
            }
        ];

        dialogue.start(messages, () => {
            dialogue.destroy();
            // Transition after 3s
            this.time.delayedCall(3000, () => {
                this.cameras.main.fadeOut(1000, 0, 0, 0);
                this.cameras.main.once('camerafadeoutcomplete', () => {
                    this.audio.stopBGM(500);
                    this.scene.start('AwardsScene');
                });
            });
        });
    }
}
