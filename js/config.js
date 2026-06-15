// ─────────────────────────────────────────────────────────────
// Game Configuration
// PeonyIntroScene has been merged into StartScene's flow
// ─────────────────────────────────────────────────────────────

const config = {
    type: Phaser.AUTO,
    width: 640,
    height: 360,
    parent: 'game-container',
    backgroundColor: '#1a1a2e',
    scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH,
    },
    render: {
        pixelArt: true,
        antialias: false,
        roundPixels: true,
    },
    scene: [
        BootScene,
        StartScene,
        // PeonyIntroScene removed — merged into StartScene
        CeremonyScene,
        AwardsScene,
        PerformanceScene,
        EndingScene,
    ],
};

const game = new Phaser.Game(config);
