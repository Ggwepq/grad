/**
 * AudioManager - Handles background music and sound effects for the game.
 *
 * Features:
 * - BGM playback with automatic crossfade between tracks
 * - SFX one-shot playback
 * - Independent volume controls for music and SFX
 * - Graceful degradation when audio assets are missing
 *
 * @example
 *   const audio = new AudioManager(this);
 *   audio.playBGM('ceremony-music');
 *   audio.playSFX('applause');
 *   audio.stopBGM(1000);
 */
class AudioManager {
    /**
     * Create a new AudioManager.
     * @param {Phaser.Scene} scene - The Phaser scene this manager belongs to
     */
    constructor(scene) {
        /** @type {Phaser.Scene} */
        this.scene = scene;

        /** @type {Phaser.Sound.BaseSound|null} Currently playing background music */
        this.currentBGM = null;

        /** @type {number} Master volume for background music (0–1) */
        this.musicVolume = 0.5;

        /** @type {number} Master volume for sound effects (0–1) */
        this.sfxVolume = 0.7;
    }

    /**
     * Play background music, crossfading from any currently playing track.
     * If the requested audio key doesn't exist in the cache, this is a no-op.
     *
     * @param {string} key - The audio cache key to play
     * @param {object} [config={}] - Optional playback configuration
     * @param {number} [config.volume] - Override volume (defaults to this.musicVolume)
     * @param {boolean} [config.loop] - Whether to loop (defaults to true)
     */
    playBGM(key, config = {}) {
        if (!this.scene.cache.audio.exists(key)) return;

        // Crossfade out current BGM
        if (this.currentBGM && this.currentBGM.isPlaying) {
            const oldBGM = this.currentBGM;
            this.scene.tweens.add({
                targets: oldBGM,
                volume: 0,
                duration: 500,
                onComplete: () => {
                    oldBGM.stop();
                    oldBGM.destroy();
                }
            });
        }

        this.currentBGM = this.scene.sound.add(key, {
            volume: config.volume !== undefined ? config.volume : this.musicVolume,
            loop: config.loop !== undefined ? config.loop : true
        });

        this.currentBGM.play();
    }

    /**
     * Stop the current background music with an optional fade-out.
     *
     * @param {number} [fadeMs=500] - Duration of the fade-out in milliseconds
     */
    stopBGM(fadeMs = 500) {
        if (!this.currentBGM || !this.currentBGM.isPlaying) return;

        const bgm = this.currentBGM;
        this.currentBGM = null;

        this.scene.tweens.add({
            targets: bgm,
            volume: 0,
            duration: fadeMs,
            onComplete: () => {
                bgm.stop();
                bgm.destroy();
            }
        });
    }

    /**
     * Play a one-shot sound effect.
     * If the requested audio key doesn't exist in the cache, this is a no-op.
     *
     * @param {string} key - The audio cache key to play
     * @param {object} [config={}] - Optional Phaser sound config overrides
     * @param {number} [config.volume] - Override volume (defaults to this.sfxVolume)
     */
    playSFX(key, config = {}) {
        if (!this.scene.cache.audio.exists(key)) return;

        const { volume, ...rest } = config;
        this.scene.sound.play(key, {
            volume: volume !== undefined ? volume : this.sfxVolume,
            ...rest
        });
    }

    /**
     * Set the master music volume and update the currently playing BGM.
     * @param {number} vol - Volume level (0–1)
     */
    setMusicVolume(vol) {
        this.musicVolume = vol;
        if (this.currentBGM && this.currentBGM.isPlaying) {
            this.currentBGM.setVolume(vol);
        }
    }

    /**
     * Set the master sound effects volume.
     * Only affects future SFX playback (current one-shots are unaffected).
     * @param {number} vol - Volume level (0–1)
     */
    setSFXVolume(vol) {
        this.sfxVolume = vol;
    }
}
