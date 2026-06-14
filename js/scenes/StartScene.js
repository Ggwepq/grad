/* ============================================
   StartScene — Scene 1: Title Screen
   Grassy field, wandering NPCs, fireworks,
   "Congratulations, Graduate!" title, and
   START CEREMONY button.
   ============================================ */

class StartScene extends Phaser.Scene {
    constructor() {
        super({ key: 'StartScene' });
    }

    create() {
        const { width, height } = this.scale;
        this.cameras.main.fadeIn(800, 0, 0, 0);

        this.npcBehavior = new NpcBehavior(this);
        this.particles = new ParticleEffects(this);

        // ---- Sky ----
        const sky = this.add.image(0, 0, 'sky-gradient');
        sky.setOrigin(0, 0);
        sky.setDisplaySize(width, height * 0.6);

        // Stars in sky
        for (let i = 0; i < 30; i++) {
            const star = this.add.image(
                Phaser.Math.Between(0, width),
                Phaser.Math.Between(0, height * 0.3),
                'star'
            );
            star.setAlpha(Phaser.Math.FloatBetween(0.2, 0.8));
            star.setDepth(1);
            // Twinkle
            this.tweens.add({
                targets: star,
                alpha: Phaser.Math.FloatBetween(0.1, 0.3),
                duration: Phaser.Math.Between(1000, 3000),
                yoyo: true,
                repeat: -1
            });
        }

        // ---- Grass field ----
        const grassY = height * 0.55;
        for (let x = 0; x < width; x += 16) {
            for (let y = grassY; y < height; y += 16) {
                const tile = this.add.image(x, y, 'grass-tile');
                tile.setOrigin(0, 0);
                tile.setDepth(2);
            }
        }

        // ---- Trees ----
        const treePositions = [20, 70, width - 80, width - 30, width / 2 - 100, width / 2 + 110];
        treePositions.forEach(tx => {
            const tree = this.add.image(tx, grassY - 10, 'tree');
            tree.setOrigin(0.5, 1);
            tree.setDepth(3);
            tree.setScale(Phaser.Math.FloatBetween(1.2, 1.8));
        });

        // ---- NPC Villagers ----
        this.villagers = [];
        const wanderBounds = { x: 20, y: grassY + 20, width: width - 40, height: height - grassY - 60 };

        for (let i = 0; i < 8; i++) {
            const villager = this.add.image(
                Phaser.Math.Between(wanderBounds.x, wanderBounds.x + wanderBounds.width),
                Phaser.Math.Between(wanderBounds.y, wanderBounds.y + wanderBounds.height),
                `villager-${i}`
            );
            villager.setDepth(10);
            villager.setScale(2);
            this.villagers.push(villager);

            // Start wandering
            this.npcBehavior.wander(villager, wanderBounds);
        }

        // ---- Random NPC Dialogue Bubbles ----
        const dialoguePool = [
            "Daebak!",
            "Fighting!",
            "Naimbag nga aldaw!",
            "Congrats!",
            "You did it!",
            "So proud!",
            "Woohoo!",
            "🎉"
        ];

        this.time.addEvent({
            delay: 2500,
            loop: true,
            callback: () => {
                const npc = Phaser.Utils.Array.GetRandom(this.villagers);
                const text = Phaser.Utils.Array.GetRandom(dialoguePool);
                this.npcBehavior.showSpeechBubble(npc, text, 2000);
            }
        });

        // ---- Fireworks ----
        this.time.addEvent({
            delay: 3000,
            loop: true,
            callback: () => {
                this.particles.launchFirework(
                    Phaser.Math.Between(40, width - 40),
                    Phaser.Math.Between(30, height * 0.3)
                );
            }
        });

        // Also launch some immediately
        this.time.delayedCall(1000, () => {
            this.particles.launchFirework(width * 0.3, height * 0.15);
        });
        this.time.delayedCall(1800, () => {
            this.particles.launchFirework(width * 0.7, height * 0.2);
        });

        // ---- Title ----
        const titleY = height * 0.15;
        const title = this.add.text(width / 2, titleY, 'CONGRATULATIONS,\nGRADUATE!', {
            fontFamily: '"Press Start 2P"',
            fontSize: '14px',
            color: '#f4d35e',
            align: 'center',
            lineSpacing: 8,
            resolution: 2,
            stroke: '#8a6030',
            strokeThickness: 3
        }).setOrigin(0.5);
        title.setDepth(100);

        // Title bob animation
        this.tweens.add({
            targets: title,
            y: titleY - 4,
            duration: 2000,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
        });

        // ---- Decorative peonies near title ----
        const peonyLeft = this.add.image(width / 2 - 100, titleY + 10, 'peony-blue');
        peonyLeft.setDepth(99);
        peonyLeft.setScale(0.8);
        const peonyRight = this.add.image(width / 2 + 100, titleY + 10, 'peony-blue');
        peonyRight.setDepth(99);
        peonyRight.setScale(0.8);
        peonyRight.setFlipX(true);

        // ---- START CEREMONY Button ----
        const btnY = height * 0.42;
        const btnContainer = this.add.container(width / 2, btnY);
        btnContainer.setDepth(100);

        // Button shadow
        const btnShadow = this.add.rectangle(2, 3, 200, 36, 0x8a6030);
        btnShadow.setStrokeStyle(0);

        // Button body
        const btnBody = this.add.rectangle(0, 0, 200, 36, 0xc4944a);
        btnBody.setStrokeStyle(2, 0xd4a45a);
        btnBody.setInteractive({ useHandCursor: true });

        // Button highlight
        const btnHighlight = this.add.rectangle(0, -8, 192, 8, 0xd4a45a, 0.4);

        // Button text
        const btnText = this.add.text(0, 0, 'START CEREMONY', {
            fontFamily: '"Press Start 2P"',
            fontSize: '8px',
            color: '#1a1a2e',
            resolution: 2
        }).setOrigin(0.5);

        btnContainer.add([btnShadow, btnBody, btnHighlight, btnText]);

        // Button pulse animation
        this.tweens.add({
            targets: btnContainer,
            scaleX: 1.05,
            scaleY: 1.05,
            duration: 800,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
        });

        // Button hover
        btnBody.on('pointerover', () => {
            btnBody.setFillStyle(0xd4a45a);
        });
        btnBody.on('pointerout', () => {
            btnBody.setFillStyle(0xc4944a);
        });

        // Button click → transition
        btnBody.on('pointerdown', () => {
            btnBody.disableInteractive();
            // Flash
            this.cameras.main.flash(200, 255, 255, 255);

            // Launch celebratory fireworks
            for (let i = 0; i < 5; i++) {
                this.time.delayedCall(i * 200, () => {
                    this.particles.launchFirework(
                        Phaser.Math.Between(40, width - 40),
                        Phaser.Math.Between(20, height * 0.3)
                    );
                });
            }

            // Fade out
            this.time.delayedCall(800, () => {
                this.cameras.main.fadeOut(1000, 0, 0, 0);
                this.cameras.main.once('camerafadeoutcomplete', () => {
                    this.scene.start('PeonyIntroScene');
                });
            });
        });
    }
}
