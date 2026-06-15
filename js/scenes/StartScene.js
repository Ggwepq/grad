// ─────────────────────────────────────────────────────────────
// StartScene — 2D Landscape title screen (sunset sky + grass horizon)
//
// The peony intro sequence is merged into this scene.
// Clicking "START CEREMONY" triggers a dark overlay that correctly
// dims all elements, shows dialogue, and presents the blue peony gift.
// ─────────────────────────────────────────────────────────────

class StartScene extends Phaser.Scene {
    constructor() {
        super({ key: 'StartScene' });
    }

    create() {
        const { width, height } = this.scale;

        // ── Audio ──
        this.audio = new AudioManager(this);
        this.audio.playBGM('bgm-celebration');

        // ── Particles ──
        this.particles = new ParticleEffects(this);

        // ── NPC behavior helper ──
        this.npcBehavior = new NpcBehavior(this);

        // ── Build the 2D side-view layers ──
        this._createSky(width, height);
        this._createGrassField(width, height);
        this._createTrees(width, height);
        this._createVillagers(width, height);
        this._createUI(width, height);
        this._startAmbientEffects(width, height);

        // Fade in
        this.cameras.main.fadeIn(500, 0, 0, 0);
    }

    // ═══════════════════════════════════════════════════════════
    // ENVIRONMENT (2D Horizon Layout)
    // ═══════════════════════════════════════════════════════════

    /** Create sunset gradient sky with twinkling stars */
    _createSky(width, height) {
        const sky = this.add.image(0, 0, 'sky-gradient');
        sky.setOrigin(0, 0);
        sky.setDisplaySize(width, height * 0.65);
        sky.setDepth(0);

        // Stars in sky portion
        for (let i = 0; i < 30; i++) {
            const star = this.add.image(
                Phaser.Math.Between(10, width - 10),
                Phaser.Math.Between(10, height * 0.4),
                'star'
            );
            star.setAlpha(Phaser.Math.FloatBetween(0.2, 0.8));
            star.setDepth(1);

            // Twinkle tween
            this.tweens.add({
                targets: star,
                alpha: Phaser.Math.FloatBetween(0.1, 0.4),
                duration: Phaser.Math.Between(1000, 3000),
                yoyo: true,
                repeat: -1,
                ease: 'Sine.easeInOut'
            });
        }
    }

    /** Tile grass across the lower portion of screen */
    _createGrassField(width, height) {
        const grassY = height * 0.55;
        for (let x = 0; x < width; x += 16) {
            for (let y = grassY; y < height; y += 16) {
                this.add.image(x + 8, y + 8, 'grass-tile').setDepth(2);
            }
        }
    }

    /** Scatter horizon trees */
    _createTrees(width, height) {
        const grassY = height * 0.55;
        const treePositions = [20, 70, width - 80, width - 30, width / 2 - 100, width / 2 + 110];
        treePositions.forEach(tx => {
            this.add.image(tx, grassY - 10, 'tree')
                .setOrigin(0.5, 1)
                .setScale(Phaser.Math.FloatBetween(1.2, 1.8))
                .setDepth(3);
        });
    }

    // ═══════════════════════════════════════════════════════════
    // VILLAGERS
    // ═══════════════════════════════════════════════════════════

    _createVillagers(width, height) {
        this.villagers = [];
        const grassY = height * 0.55;

        // Strip wander bounds on the grassy area
        const wanderBounds = {
            x: 40,
            y: grassY + 15,
            width: width - 80,
            height: height - grassY - 35
        };

        // Dialogue pool with Filipinos, English, and emojis
        const dialoguePool = [
            // --- Existing & Playful ---
            'Daebak!', 'Fighting!', 'So proud!', 'Yey~!', 'Congrats!', 'Woohoo!', 'Amazing!', '🎉',

            // --- Ilocano ---
            'Naimbag nga aldaw!', // Good day!
            'Agbiagka!', // Long live! / Cheers to you! (Very celebratory)
            'Naragsak a panagbinnabaet!', // Warm congratulations! (Sincere)
            'Kasta met laeng!', // That's how it's done! (Playful/Proud)
            'Nalaingka talaga!', // You are really smart/good!
            'Pasingkedan!', // Keep it up! / Keep moving forward!
            'Ukininam',

            // --- Tagalog ---
            'Ang galing mo!', // You're so good! / Amazing!
            'Panalo!', // Winner! / Awesome!
            'Wooo! ikaw na talaga!', // You're truly the one! / You rock! (Playful)
            'Talagang may bitaw',
            'Baka boss oma ko yan',
            'Damn gurl',
            'We the best music',
        ];


        for (let i = 0; i < 8; i++) {
            const startX = Phaser.Math.Between(wanderBounds.x + 20, wanderBounds.x + wanderBounds.width - 20);
            const startY = Phaser.Math.Between(wanderBounds.y + 10, wanderBounds.y + wanderBounds.height - 10);

            const villager = this.add.sprite(startX, startY, `villager-${i}`)
                .setScale(2)
                .setFrame(0)
                .setDepth(10 + startY); // depth-sorted by Y

            this.villagers.push(villager);

            // Start horizontal wandering with stagger
            this.time.delayedCall(i * 300, () => {
                this.npcBehavior.wander(villager, wanderBounds, {
                    speed: 25 + Phaser.Math.Between(0, 15),
                    pauseMin: 1500,
                    pauseMax: 4000
                });
            });

            // Active dialogue loop (independent staggers to make chatter simultaneous)
            this._scheduleRandomDialogue(villager, dialoguePool, Phaser.Math.Between(1000, 5000));
        }
    }

    /** Schedule recurring random speech bubbles for a villager */
    _scheduleRandomDialogue(villager, pool, initialDelay) {
        const showBubble = () => {
            if (!this.scene.isActive() || !villager.active) return;

            const text = Phaser.Utils.Array.GetRandom(pool);
            this.npcBehavior.showSpeechBubble(villager, text, 2000);

            // Shorter delay between bubbles for active chatter
            this.time.delayedCall(Phaser.Math.Between(3000, 7000), showBubble);
        };

        this.time.delayedCall(initialDelay, showBubble);
    }

    // ═══════════════════════════════════════════════════════════
    // UI ELEMENTS
    // ═══════════════════════════════════════════════════════════

    _createUI(width, height) {
        const titleY = height * 0.15;

        // ── Title ──
        this.titleText = this.add.text(width / 2, titleY, 'CONGRATULATIONS,\nGRADUATE!', {
            fontFamily: '"Press Start 2P"',
            fontSize: '14px',
            color: '#f4d35e',
            align: 'center',
            stroke: '#3d2c00',
            strokeThickness: 3,
            resolution: 2,
            lineSpacing: 8,
        }).setOrigin(0.5).setDepth(100);

        // Gentle title bob animation
        this.tweens.add({
            targets: this.titleText,
            y: titleY - 4,
            duration: 2000,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut',
        });

        // ── Decorative peonies flanking the title ──
        const titleBounds = this.titleText.getBounds();

        this.leftPeony = this.add.image(titleBounds.left - 20, titleY + 10, 'peony-blue')
            .setScale(1.2)
            .setDepth(100);

        this.rightPeony = this.add.image(titleBounds.right + 20, titleY + 10, 'peony-blue')
            .setScale(1.2)
            .setFlipX(true)
            .setDepth(100);

        // Peony gentle sway
        [this.leftPeony, this.rightPeony].forEach((peony, idx) => {
            this.tweens.add({
                targets: peony,
                angle: idx === 0 ? -5 : 5,
                duration: 1800,
                yoyo: true,
                repeat: -1,
                ease: 'Sine.easeInOut',
                delay: idx * 400,
            });
        });

        // ── Start Ceremony Button ──
        this._createButton(width, height);
    }

    _createButton(width, height) {
        const btnY = height * 0.42;

        // Button background
        this.btnBg = this.add.rectangle(width / 2, btnY, 200, 32, 0x3d5a80, 0.9)
            .setStrokeStyle(2, 0xf4d35e)
            .setDepth(100)
            .setInteractive({ useHandCursor: true });

        // Button text
        this.btnText = this.add.text(width / 2, btnY, 'START CEREMONY', {
            fontFamily: '"Press Start 2P"',
            fontSize: '8px',
            color: '#f4d35e',
            resolution: 2,
        }).setOrigin(0.5).setDepth(101);

        // Hover effects
        this.btnBg.on('pointerover', () => {
            this.btnBg.setFillStyle(0x5a7faa, 1);
            this.btnText.setColor('#ffffff');
        });

        this.btnBg.on('pointerout', () => {
            this.btnBg.setFillStyle(0x3d5a80, 0.9);
            this.btnText.setColor('#f4d35e');
        });

        // Click handler
        this.btnBg.on('pointerdown', () => this._onStartCeremony());

        // Pulse border
        this.tweens.add({
            targets: this.btnBg,
            scaleX: 1.03,
            scaleY: 1.06,
            duration: 900,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut',
        });
    }

    // ═══════════════════════════════════════════════════════════
    // AMBIENT EFFECTS
    // ═══════════════════════════════════════════════════════════

    _startAmbientEffects(width, height) {
        const grassY = height * 0.55;

        // Background fireworks
        this.time.addEvent({
            delay: 3000,
            callback: () => {
                if (!this.scene.isActive()) return;
                const fx = Phaser.Math.Between(60, width - 60);
                const fy = Phaser.Math.Between(20, grassY - 20);
                this.particles.launchFirework(fx, fy);
                this.audio.playSFX('sfx-firework');
            },
            loop: true,
        });

        // Fireflies across the grass area
        this.particles.spawnFireflies(
            { x: 0, y: grassY, width: width, height: height - grassY },
            12
        );
    }

    // ═══════════════════════════════════════════════════════════
    // START CEREMONY FLOW
    // ═══════════════════════════════════════════════════════════

    _onStartCeremony() {
        this.btnBg.disableInteractive();
        this.audio.playSFX('sfx-click');

        // Flash button
        this.tweens.add({
            targets: [this.btnBg, this.btnText],
            alpha: 0.3,
            duration: 100,
            yoyo: true,
            repeat: 2,
        });

        // Burst fireworks
        const { width, height } = this.scale;
        const grassY = height * 0.55;
        for (let i = 0; i < 5; i++) {
            this.time.delayedCall(i * 150, () => {
                this.particles.launchFirework(
                    Phaser.Math.Between(100, width - 100),
                    Phaser.Math.Between(30, grassY - 20)
                );
                this.audio.playSFX('sfx-firework');
            });
        }

        // Delay overlay fade-in
        this.time.delayedCall(800, () => this._beginPeonyIntro());
    }

    // ═══════════════════════════════════════════════════════════
    // PEONY INTRO
    // ═══════════════════════════════════════════════════════════

    _beginPeonyIntro() {
        const { width, height } = this.scale;

        // ── Dark overlay (depth 500 covers all wandering villagers (depth ~370)) ──
        this.overlay = this.add.rectangle(width / 2, height / 2, width, height, 0x0a0a1e, 0)
            .setDepth(500);

        // Fade overlay in to 0.88 alpha to dim background completely
        this.tweens.add({
            targets: this.overlay,
            alpha: 0.88,
            duration: 600,
            ease: 'Power2',
        });

        // Fade out UI titles/buttons
        this.tweens.add({
            targets: [this.titleText, this.btnBg, this.btnText, this.leftPeony, this.rightPeony],
            alpha: 0,
            duration: 500,
            ease: 'Power2',
        });

        // Transition BGM
        this.time.delayedCall(400, () => {
            this.audio.stopBGM(1000);
            this.time.delayedCall(500, () => {
                this.audio.playBGM('bgm-gentle', { volume: 0.3 });
            });
        });

        // Dialogue starts after overlay settles
        this.time.delayedCall(900, () => this._startPeonyDialogue());
    }

    _startPeonyDialogue() {
        // DialogueSystem will create a box. Let's make sure its depth is high
        const dialogue = new DialogueSystem(this);
        // Set container depth to be above the overlay (above 500)
        dialogue.container.setDepth(550);

        const messages = [
            { speaker: '', text: 'Yey! You\'ve made it.' },
            { speaker: '', text: 'You worked hard for this.' },
            { speaker: '', text: 'Here\'s a blue peony.' },
        ];

        dialogue.start(messages, () => {
            dialogue.destroy();
            this._showPeonyGift();
        });
    }

    _showPeonyGift() {
        const { width, height } = this.scale;
        const peonyX = width / 2;
        const peonyY = height / 2 - 20;

        // ── Glow (depth 599 above overlay) ──
        this.peonyGlow = this.add.circle(peonyX, peonyY, 40, 0x4a90d9, 0.3)
            .setDepth(10000);

        this.tweens.add({
            targets: this.peonyGlow,
            scaleX: 1.4,
            scaleY: 1.4,
            alpha: 0.15,
            duration: 1200,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut',
        });

        // ── Peony (depth 600 above overlay) ──
        this.giftPeony = this.add.image(peonyX, peonyY, 'peony-blue')
            .setScale(0)
            .setDepth(600)
            .setInteractive({ useHandCursor: true });

        this.tweens.add({
            targets: this.giftPeony,
            scale: 2,
            duration: 800,
            ease: 'Back.easeOut',
        });

        this.tweens.add({
            targets: this.giftPeony,
            y: peonyY - 5,
            duration: 1500,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut',
            delay: 800,
        });

        // ── Blinking Hint text (depth 600 above overlay) ──
        this.peonyHint = this.add.text(peonyX, peonyY + 50, '✦ Click the peony ✦', {
            fontFamily: '"Press Start 2P"',
            fontSize: '7px',
            color: '#a8d0e6',
            resolution: 2,
        }).setOrigin(0.5).setDepth(600).setAlpha(0);

        this.time.delayedCall(1000, () => {
            this.tweens.add({
                targets: this.peonyHint,
                alpha: 1,
                duration: 400,
            });

            this.tweens.add({
                targets: this.peonyHint,
                alpha: 0.3,
                duration: 800,
                yoyo: true,
                repeat: -1,
                ease: 'Sine.easeInOut',
                delay: 400,
            });
        });

        this.giftPeony.on('pointerdown', () => this._onPeonyClick());
    }

    _onPeonyClick() {
        this.giftPeony.disableInteractive();
        this.audio.playSFX('sfx-petal');

        const { width, height } = this.scale;
        this.particles.scatterPetals(width / 2, height / 2 - 20, 20);

        this.tweens.add({
            targets: [this.giftPeony, this.peonyGlow],
            alpha: 0,
            scale: 0.5,
            duration: 800,
            ease: 'Power2',
        });

        this.tweens.add({
            targets: this.peonyHint,
            alpha: 0,
            duration: 400,
        });

        this.time.delayedCall(1500, () => {
            this.cameras.main.fadeOut(800, 0, 0, 0);
            this.cameras.main.once('camerafadeoutcomplete', () => {
                this.scene.start('CeremonyScene');
            });
        });
    }
}
