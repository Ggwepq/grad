class AwardsScene extends Phaser.Scene {
    constructor() {
        super({ key: 'AwardsScene' });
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

        // --- BGM ---
        this.audio.playBGM('bgm-celebration');

        // --- Camera fade in ---
        this.cameras.main.fadeIn(1000);

        // --- Trait data ---
        this.traits = [
            { label: '🏆 Competitive', reaction: 'cheer' },
            { label: '💪 Persistent', reaction: 'cheer' },
            { label: '🥁 Future Drummer', reaction: 'cheer' },
            { label: '⛰️ Mountain Climber', reaction: 'cheer' },
            { label: '🍬 Secretly Sweet', reaction: 'aww' }
        ];

        this.currentPeonyIndex = 0;
        this.peonies = [];
        this.traitTexts = [];

        // --- Start dialogue after delay ---
        this.time.delayedCall(800, () => {
            this._startAwards(stageY);
        });
    }

    _startAwards(stageY) {
        const { width } = this.cameras.main;
        const dialogue = new DialogueSystem(this);

        dialogue.start([
            {
                speaker: 'Mayor',
                text: 'Before we conclude, we would like to recognize a few things.'
            }
        ], () => {
            dialogue.destroy();
            this._showPeonies(stageY);
        });
    }

    _showPeonies(stageY) {
        const { width } = this.cameras.main;
        const peonyY = stageY - 60;
        const peonyCount = 5;
        const totalWidth = (peonyCount - 1) * 70;
        const startX = (width - totalWidth) / 2;

        // Create 5 blue peonies in a row
        for (let i = 0; i < peonyCount; i++) {
            const px = startX + i * 70;
            const peony = this.add.image(px, peonyY, 'peony-blue');
            peony.setDepth(30);
            peony.setScale(0);
            peony.setInteractive({ useHandCursor: true });
            peony.traitIndex = i;

            // Pop-in animation
            this.tweens.add({
                targets: peony,
                scale: 1.2,
                duration: 400,
                delay: i * 150,
                ease: 'Back.easeOut'
            });

            // Gentle idle sway
            this.tweens.add({
                targets: peony,
                angle: { from: -3, to: 3 },
                duration: 1500 + i * 200,
                yoyo: true,
                repeat: -1,
                ease: 'Sine.easeInOut',
                delay: i * 150 + 400
            });

            this.peonies.push(peony);
        }

        // Instruction text
        this.instructionText = this.add.text(width / 2, peonyY - 35, '✦ Click each peony ✦', {
            fontFamily: 'serif',
            fontSize: '14px',
            color: '#ffffff',
            stroke: '#1a1a4e',
            strokeThickness: 3
        }).setOrigin(0.5).setDepth(35).setAlpha(0);

        this.tweens.add({
            targets: this.instructionText,
            alpha: 1,
            duration: 600,
            delay: peonyCount * 150 + 500
        });

        // Pulsing glow on instruction
        this.tweens.add({
            targets: this.instructionText,
            alpha: { from: 0.6, to: 1 },
            duration: 800,
            yoyo: true,
            repeat: -1,
            delay: peonyCount * 150 + 1100
        });

        // Enable click on first peony only
        this._enableNextPeony();
    }

    _enableNextPeony() {
        if (this.currentPeonyIndex >= this.peonies.length) {
            return;
        }

        // Disable all clicks first
        this.peonies.forEach(p => p.off('pointerdown'));

        const peony = this.peonies[this.currentPeonyIndex];
        peony.on('pointerdown', () => {
            this._revealTrait(this.currentPeonyIndex);
        });
    }

    _revealTrait(index) {
        const peony = this.peonies[index];
        const trait = this.traits[index];
        const { width } = this.cameras.main;

        // Disable interaction
        peony.disableInteractive();
        this.audio.playSFX('sfx-petal');

        // Petal scatter from peony position
        this.particles.scatterPetals(peony.x, peony.y, 12);

        // Swap to white peony (revealed)
        this.tweens.add({
            targets: peony,
            scale: 1.6,
            duration: 200,
            yoyo: true,
            ease: 'Quad.easeOut',
            onYoyo: () => {
                peony.setTexture('peony-white');
            },
            onComplete: () => {
                peony.setScale(1.2);
            }
        });

        // Trait text appears below peony
        const traitText = this.add.text(peony.x, peony.y + 28, trait.label, {
            fontFamily: 'serif',
            fontSize: '12px',
            color: '#ffffff',
            stroke: '#1a1a4e',
            strokeThickness: 3,
            align: 'center'
        }).setOrigin(0.5).setDepth(35).setAlpha(0);

        this.tweens.add({
            targets: traitText,
            alpha: 1,
            y: peony.y + 32,
            duration: 500,
            ease: 'Quad.easeOut'
        });
        this.traitTexts.push(traitText);

        // Audience reaction
        if (trait.reaction === 'aww') {
            this.npc.massCheer(this.audience, 100);
            // Show "Awww!" speech bubbles on a few audience members
            const bubbleTargets = Phaser.Utils.Array.Shuffle([...this.audience]).slice(0, 3);
            bubbleTargets.forEach((v, i) => {
                this.time.delayedCall(i * 200, () => {
                    this.npc.showSpeechBubble(v, 'Awww!', 2000);
                });
            });
        } else {
            this.npc.massCheer(this.audience, 100);
            this.audio.playSFX('sfx-cheer');
        }

        // Small firework
        this.time.delayedCall(300, () => {
            this.particles.launchFirework(
                peony.x + Phaser.Math.Between(-30, 30),
                Phaser.Math.Between(20, 60)
            );
            this.audio.playSFX('sfx-firework');
        });

        // Advance to next peony
        this.currentPeonyIndex++;

        if (this.currentPeonyIndex < this.peonies.length) {
            // Enable next peony click after a short delay
            this.time.delayedCall(1200, () => {
                this._enableNextPeony();
            });
        } else {
            // All revealed! Final celebration
            this.time.delayedCall(1500, () => {
                this._finalCelebration();
            });
        }
    }

    _finalCelebration() {
        // Hide instruction text
        if (this.instructionText) {
            this.tweens.add({
                targets: this.instructionText,
                alpha: 0,
                duration: 400
            });
        }

        // Confetti
        this.particles.dropConfetti(4000);

        // Fireworks barrage
        for (let i = 0; i < 5; i++) {
            this.time.delayedCall(i * 400, () => {
                this.particles.launchFirework(
                    Phaser.Math.Between(60, 580),
                    Phaser.Math.Between(20, 100)
                );
                this.audio.playSFX('sfx-firework');
            });
        }

        // Mass cheer
        this.npc.massCheer(this.audience, 60);
        this.audio.playSFX('sfx-cheer');

        // Transition after 3s
        this.time.delayedCall(3000, () => {
            this.cameras.main.fadeOut(1000, 0, 0, 0);
            this.cameras.main.once('camerafadeoutcomplete', () => {
                this.audio.stopBGM(500);
                this.scene.start('PerformanceScene');
            });
        });
    }
}
