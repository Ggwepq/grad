/**
 * NpcBehavior - Controls NPC actions and movement for top-down 3/4 RPG view.
 *
 * Handles wandering, cheering, dancing, reactions, and speech bubbles.
 * All movement uses spritesheet directional animations (walk-down, walk-left,
 * walk-right, walk-up) and returns to idle-down on stop.
 */
class NpcBehavior {
    /**
     * @param {Phaser.Scene} scene - The Phaser scene
     */
    constructor(scene) {
        this.scene = scene;
    }

    // ─── Animation Helpers ───────────────────────────────────────

    /**
     * Play a spritesheet animation on a sprite if it exists.
     * @param {Phaser.GameObjects.Sprite} sprite
     * @param {string} animKey - e.g. 'villager-0-walk-left'
     */
    playAnim(sprite, animKey) {
        if (sprite.anims && this.scene.anims.exists(animKey)) {
            sprite.play(animKey, true);
        }
    }

    /**
     * Stop the current animation and set sprite to idle (facing down).
     * @param {Phaser.GameObjects.Sprite} sprite
     */
    stopAnim(sprite) {
        if (sprite.anims) {
            sprite.stop();
            const idleKey = `${sprite.texture.key}-idle-down`;
            if (this.scene.anims.exists(idleKey)) {
                sprite.play(idleKey);
            }
        }
    }

    // ─── Wander ──────────────────────────────────────────────────

    /**
     * Make a sprite wander randomly within bounds, playing directional
     * walk animations. After arriving, pauses then picks a random action.
     *
     * @param {Phaser.GameObjects.Sprite} sprite - The NPC sprite
     * @param {object} bounds - { x, y, width, height } area to wander in
     * @param {object} [options={}]
     * @param {number} [options.speed=40] - Pixels per second
     * @param {number} [options.pauseMin=1000] - Min pause between moves (ms)
     * @param {number} [options.pauseMax=3000] - Max pause between moves (ms)
     */
    wander(sprite, bounds, options = {}) {
        if (!sprite.active) return;

        const speed = options.speed || 40;
        const pauseMin = options.pauseMin || 1000;
        const pauseMax = options.pauseMax || 3000;

        // Pick a random target inside the bounds
        const targetX = Phaser.Math.Between(bounds.x, bounds.x + bounds.width);
        const targetY = Phaser.Math.Between(bounds.y, bounds.y + bounds.height);

        const deltaX = targetX - sprite.x;
        const deltaY = targetY - sprite.y;
        const distance = Math.sqrt(deltaX * deltaX + deltaY * deltaY);

        // Skip tiny movements
        if (distance < 4) {
            this._wanderPause(sprite, bounds, options, pauseMin, pauseMax);
            return;
        }

        const duration = (distance / speed) * 1000;

        // Determine primary walk direction for animation
        let direction;
        if (Math.abs(deltaX) > Math.abs(deltaY)) {
            direction = deltaX < 0 ? 'left' : 'right';
        } else {
            direction = deltaY < 0 ? 'up' : 'down';
        }

        // Play walk animation
        this.playAnim(sprite, `${sprite.texture.key}-walk-${direction}`);

        // Move sprite
        this.scene.tweens.add({
            targets: sprite,
            x: targetX,
            y: targetY,
            duration: duration,
            ease: 'Linear',
            onComplete: () => {
                if (!sprite.active) return;
                this.stopAnim(sprite);
                this._wanderPause(sprite, bounds, options, pauseMin, pauseMax);
            }
        });
    }

    /**
     * Pause between wander steps, then pick a random action.
     * @private
     */
    _wanderPause(sprite, bounds, options, pauseMin, pauseMax) {
        const pauseDuration = Phaser.Math.Between(pauseMin, pauseMax);

        this.scene.time.delayedCall(pauseDuration, () => {
            if (!sprite.active) return;

            // Random action: 70% wander, 15% cheer, 15% dance
            const roll = Math.random();
            if (roll < 0.15) {
                this.cheer(sprite, () => {
                    if (sprite.active) this.wander(sprite, bounds, options);
                });
            } else if (roll < 0.30) {
                this.dance(sprite, () => {
                    if (sprite.active) this.wander(sprite, bounds, options);
                });
            } else {
                this.wander(sprite, bounds, options);
            }
        });
    }

    // ─── Actions ─────────────────────────────────────────────────

    /**
     * Cheer — sprite bounces up excitedly.
     * @param {Phaser.GameObjects.Sprite} sprite
     * @param {Function} [onComplete] - Called when the cheer finishes
     */
    cheer(sprite, onComplete) {
        this.scene.tweens.add({
            targets: sprite,
            y: sprite.y - 8,
            duration: 200,
            yoyo: true,
            repeat: 2,
            ease: 'Bounce.easeOut',
            onComplete: () => {
                this.stopAnim(sprite);
                if (onComplete) onComplete();
            }
        });
    }

    /**
     * Dance — sprite sways left and right.
     * @param {Phaser.GameObjects.Sprite} sprite
     * @param {Function} [onComplete] - Called when the dance finishes
     */
    dance(sprite, onComplete) {
        const startX = sprite.x;
        this.scene.tweens.add({
            targets: sprite,
            x: startX - 4,
            duration: 200,
            yoyo: true,
            repeat: 3,
            ease: 'Sine.easeInOut',
            onComplete: () => {
                sprite.x = startX;
                this.stopAnim(sprite);
                if (onComplete) onComplete();
            }
        });
    }

    /**
     * Excited jump — big bounce with scale pulse.
     * @param {Phaser.GameObjects.Sprite} sprite
     * @param {Function} [onComplete]
     */
    excitedJump(sprite, onComplete) {
        const origScaleX = sprite.scaleX;
        const origScaleY = sprite.scaleY;
        this.scene.tweens.add({
            targets: sprite,
            y: sprite.y - 16,
            scaleX: origScaleX * 1.1,
            scaleY: origScaleY * 1.1,
            duration: 250,
            yoyo: true,
            ease: 'Quad.easeOut',
            onComplete: () => {
                sprite.setScale(origScaleX, origScaleY);
                this.stopAnim(sprite);
                if (onComplete) onComplete();
            }
        });
    }

    /**
     * Facepalm — shake horizontally with red tint.
     * @param {Phaser.GameObjects.Sprite} sprite
     */
    facepalm(sprite) {
        sprite.setTint(0xff8888);
        this.scene.tweens.add({
            targets: sprite,
            x: sprite.x - 3,
            duration: 80,
            yoyo: true,
            repeat: 4,
            ease: 'Linear',
            onComplete: () => {
                sprite.clearTint();
                this.stopAnim(sprite);
            }
        });
    }

    /**
     * Cover ears — shrink slightly with blue tint.
     * @param {Phaser.GameObjects.Sprite} sprite
     */
    coverEars(sprite) {
        sprite.setTint(0x8888ff);
        const origScaleX = sprite.scaleX;
        const origScaleY = sprite.scaleY;
        this.scene.tweens.add({
            targets: sprite,
            scaleX: origScaleX * 0.85,
            scaleY: origScaleY * 0.9,
            duration: 300,
            yoyo: true,
            ease: 'Sine.easeInOut',
            onComplete: () => {
                sprite.clearTint();
                sprite.setScale(origScaleX, origScaleY);
                this.stopAnim(sprite);
            }
        });
    }

    /**
     * Cry — small bounces with tear drop particles.
     * @param {Phaser.GameObjects.Sprite} sprite
     */
    cry(sprite) {
        // Bouncing
        this.scene.tweens.add({
            targets: sprite,
            y: sprite.y - 4,
            duration: 300,
            yoyo: true,
            repeat: 2,
            ease: 'Sine.easeInOut',
            onComplete: () => {
                this.stopAnim(sprite);
            }
        });

        // Tear drops
        for (let i = 0; i < 3; i++) {
            this.scene.time.delayedCall(i * 400, () => {
                if (!sprite.active) return;
                const tear = this.scene.add.circle(
                    sprite.x + (i % 2 === 0 ? -4 : 4),
                    sprite.y - 6,
                    2,
                    0x4488ff
                );
                tear.setDepth(sprite.depth + 1);
                this.scene.tweens.add({
                    targets: tear,
                    y: tear.y + 16,
                    alpha: 0,
                    duration: 500,
                    onComplete: () => tear.destroy()
                });
            });
        }
    }

    // ─── Speech Bubbles ──────────────────────────────────────────

    /**
     * Show a speech bubble above the sprite.
     * @param {Phaser.GameObjects.Sprite} sprite
     * @param {string} text - Text to display
     * @param {number} [duration=2000] - How long the bubble stays (ms)
     */
    showSpeechBubble(sprite, text, duration = 2000) {
        // Prevent overlapping speech bubbles by checking proximity to other talking NPCs
        let tooClose = false;
        this.scene.children.each(child => {
            if (child !== sprite && child.hasBubble && child.x !== undefined) {
                const dist = Phaser.Math.Distance.Between(sprite.x, sprite.y, child.x, child.y);
                if (dist < 80) {
                    tooClose = true;
                }
            }
        });
        if (tooClose || sprite.hasBubble) return;

        sprite.hasBubble = true;

        const bubbleX = sprite.x;
        const bubbleY = sprite.y - 30;

        // Background
        const bg = this.scene.add.image(bubbleX, bubbleY, 'speech-bubble');
        bg.setDepth(sprite.depth + 10);
        bg.setAlpha(0);

        // Text
        const txt = this.scene.add.text(bubbleX, bubbleY - 4, text, {
            fontSize: '9px',
            fontFamily: 'monospace',
            color: '#222233',
            align: 'center',
            wordWrap: { width: 100 }
        });
        txt.setOrigin(0.5);
        txt.setDepth(sprite.depth + 11);
        txt.setAlpha(0);

        // Dynamically follow the NPC as they move
        const updateListener = () => {
            if (sprite && sprite.active && bg && bg.scene && txt && txt.scene) {
                bg.x = sprite.x;
                bg.y = sprite.y - 30;
                bg.setDepth(sprite.depth + 10);
                txt.x = sprite.x;
                txt.y = sprite.y - 34;
                txt.setDepth(sprite.depth + 11);
            } else {
                this.scene.events.off('update', updateListener);
            }
        };
        this.scene.events.on('update', updateListener);

        // Fade in
        this.scene.tweens.add({
            targets: [bg, txt],
            alpha: 1,
            duration: 200,
            ease: 'Quad.easeOut'
        });

        // Fade out & destroy
        this.scene.time.delayedCall(duration, () => {
            this.scene.tweens.add({
                targets: [bg, txt],
                alpha: 0,
                duration: 300,
                onComplete: () => {
                    bg.destroy();
                    txt.destroy();
                    if (sprite && sprite.active) {
                        sprite.hasBubble = false;
                    }
                }
            });
        });
    }

    // ─── Mass Actions ────────────────────────────────────────────

    /**
     * Make multiple sprites cheer with staggered timing.
     * @param {Phaser.GameObjects.Sprite[]} sprites
     * @param {number} [stagger=100] - Delay between each sprite's cheer (ms)
     */
    massCheer(sprites, stagger = 100) {
        sprites.forEach((sprite, index) => {
            this.scene.time.delayedCall(index * stagger, () => {
                if (sprite.active) this.cheer(sprite);
            });
        });
    }

    /**
     * Make multiple sprites show disappointment (facepalm).
     * @param {Phaser.GameObjects.Sprite[]} sprites
     */
    massDisappoint(sprites) {
        sprites.forEach((sprite, index) => {
            this.scene.time.delayedCall(index * 80, () => {
                if (sprite.active) this.facepalm(sprite);
            });
        });
    }
}
