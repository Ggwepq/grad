/* ============================================
   BootScene — Generate All Textures
   First scene to load. Creates all placeholder
   sprites, then transitions to StartScene.
   ============================================ */

class BootScene extends Phaser.Scene {
    constructor() {
        super({ key: 'BootScene' });
    }

    create() {
        const { width, height } = this.scale;

        // Loading text
        const loadText = this.add.text(width / 2, height / 2, 'Generating sprites...', {
            fontFamily: '"Press Start 2P"',
            fontSize: '8px',
            color: '#f4d35e',
            resolution: 2
        }).setOrigin(0.5);

        // Generate all textures
        const factory = new SpriteFactory(this);
        factory.generateAll();

        // Small delay to show loading, then transition
        this.time.delayedCall(500, () => {
            loadText.setText('Ready!');

            this.time.delayedCall(300, () => {
                // Hide the HTML loading screen
                const loadingScreen = document.getElementById('loading-screen');
                if (loadingScreen) {
                    loadingScreen.classList.add('hidden');
                    setTimeout(() => loadingScreen.remove(), 600);
                }

                this.cameras.main.fadeOut(500, 0, 0, 0);
                this.cameras.main.once('camerafadeoutcomplete', () => {
                    this.scene.start('StartScene');
                });
            });
        });
    }
}
