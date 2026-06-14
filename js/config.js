/* ============================================
   Game Configuration
   Phaser 3 setup — mobile-first, pixel art,
   responsive scaling, all scenes registered.
   ============================================ */

const config = {
    type: Phaser.AUTO,
    width: 360,
    height: 640,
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
        PeonyIntroScene,
        CeremonyScene,
        AwardsScene,
        PerformanceScene,
        EndingScene,
    ],
};

// Create the game
const game = new Phaser.Game(config);
