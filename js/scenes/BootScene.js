// ─────────────────────────────────────────────────────────────
// BootScene — Asset loading & placeholder generation
//
// Attempts to load real sprite/audio assets from disk.
// Any missing files silently fall back to SpriteFactory
// generated placeholders. Transitions to StartScene when ready.
// ─────────────────────────────────────────────────────────────

class BootScene extends Phaser.Scene {
    constructor() {
        super({ key: 'BootScene' });
    }

    preload() {
        // ── Character spritesheets (optional real assets) ──
        const characterKeys = ['recipient', 'cedjuani', 'mayor'];
        for (let i = 0; i < 8; i++) {
            characterKeys.push(`villager-${i}`);
        }

        characterKeys.forEach(key => {
            this.load.spritesheet(key, `assets/sprites/${key}.png`, {
                frameWidth: 32,
                frameHeight: 32,
            });
        });

        // ── Environment sprites ──
        this.load.image('grass-tile', 'assets/sprites/grass-tile.png');
        this.load.image('sky-gradient', 'assets/sprites/sky-gradient.png');
        this.load.image('stage', 'assets/sprites/stage.png');
        this.load.image('tree', 'assets/sprites/tree.png');
        this.load.image('peony-blue', 'assets/sprites/peony-blue.png');
        this.load.image('peony-white', 'assets/sprites/peony-white.png');
        this.load.image('petal', 'assets/sprites/petal.png');

        // ── Audio assets ──
        const audioKeys = [
            'bgm-celebration', 'bgm-gentle', 'bgm-ending',
            'sfx-firework', 'sfx-cheer', 'sfx-bonk', 'sfx-click',
            'sfx-typing', 'sfx-petal', 'recording-singing',
        ];

        audioKeys.forEach(key => {
            this.load.audio(key, [
                `assets/audio/${key}.mp3`,
                `assets/audio/${key}.ogg`,
            ]);
        });

        // ── Silently handle missing files — placeholders will fill the gaps ──
        this.load.on('loaderror', (file) => {
            console.log(`Asset not found, using placeholder: ${file.key}`);
        });
    }

    create() {
        const { width, height } = this.scale;

        // Show a tiny loading message while placeholders generate
        const loadText = this.add.text(width / 2, height / 2, 'Generating sprites...', {
            fontFamily: '"Press Start 2P"',
            fontSize: '8px',
            color: '#f4d35e',
            resolution: 2,
        }).setOrigin(0.5);

        // ── Generate placeholder textures for anything not loaded from disk ──
        const factory = new SpriteFactory(this);
        factory.generateAll();
        factory.generateAnimations();

        // Brief pause so the player sees the "Ready!" flash
        this.time.delayedCall(500, () => {
            loadText.setText('Ready!');

            this.time.delayedCall(300, () => {
                // ── Remove the HTML loading screen ──
                const loadingScreen = document.getElementById('loading-screen');
                if (loadingScreen) {
                    loadingScreen.classList.add('hidden');
                    setTimeout(() => loadingScreen.remove(), 600);
                }

                // ── Fade out camera and start the game ──
                this.cameras.main.fadeOut(500, 0, 0, 0);
                this.cameras.main.once('camerafadeoutcomplete', () => {
                    this.scene.start('StartScene');
                });
            });
        });
    }
}
