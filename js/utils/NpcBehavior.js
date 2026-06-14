/* ============================================
   NpcBehavior — NPC AI Behaviors
   Wander, cheer, dance, facepalm, cry, etc.
   ============================================ */

class NpcBehavior {
    constructor(scene) {
        this.scene = scene;
    }

    /**
     * Make an NPC wander randomly within bounds.
     */
    wander(sprite, bounds, options = {}) {
        const speed = options.speed || 1500;
        const pause = options.pause || 2000;

        const doWander = () => {
            if (!sprite.active) return;

            const targetX = Phaser.Math.Between(bounds.x, bounds.x + bounds.width);
            const targetY = Phaser.Math.Between(bounds.y, bounds.y + bounds.height);
            const dist = Phaser.Math.Distance.Between(sprite.x, sprite.y, targetX, targetY);
            const duration = (dist / 40) * speed;

            // Flip sprite based on direction
            if (targetX < sprite.x) {
                sprite.setFlipX(true);
            } else {
                sprite.setFlipX(false);
            }

            // Walking bob
            const bobTween = this.scene.tweens.add({
                targets: sprite,
                y: sprite.y - 2,
                duration: 200,
                yoyo: true,
                repeat: Math.floor(duration / 400),
                ease: 'Sine.easeInOut'
            });

            this.scene.tweens.add({
                targets: sprite,
                x: targetX,
                duration: duration,
                ease: 'Linear',
                onComplete: () => {
                    if (bobTween) bobTween.stop();
                    // Pause before next wander
                    this.scene.time.delayedCall(
                        Phaser.Math.Between(pause * 0.5, pause * 1.5),
                        () => {
                            // Randomly do an action
                            const action = Phaser.Math.Between(0, 4);
                            if (action === 0) {
                                this.cheer(sprite, () => doWander());
                            } else if (action === 1) {
                                this.dance(sprite, () => doWander());
                            } else {
                                doWander();
                            }
                        }
                    );
                }
            });
        };

        // Start with a random delay
        this.scene.time.delayedCall(Phaser.Math.Between(0, 1500), doWander);
    }

    /**
     * Cheer animation: bounce up and down
     */
    cheer(sprite, onComplete) {
        if (!sprite.active) return;

        this.scene.tweens.add({
            targets: sprite,
            y: sprite.y - 8,
            duration: 150,
            yoyo: true,
            repeat: 2,
            ease: 'Power2',
            onComplete: () => {
                if (onComplete) onComplete();
            }
        });
    }

    /**
     * Dance animation: sway left and right
     */
    dance(sprite, onComplete) {
        if (!sprite.active) return;

        const origX = sprite.x;
        this.scene.tweens.add({
            targets: sprite,
            x: origX - 4,
            duration: 200,
            yoyo: true,
            repeat: 3,
            ease: 'Sine.easeInOut',
            onComplete: () => {
                sprite.x = origX;
                if (onComplete) onComplete();
            }
        });
    }

    /**
     * Facepalm: stop and shake
     */
    facepalm(sprite) {
        if (!sprite.active) return;

        const origX = sprite.x;
        this.scene.tweens.add({
            targets: sprite,
            x: origX - 2,
            duration: 80,
            yoyo: true,
            repeat: 5,
            ease: 'Linear',
            onComplete: () => {
                sprite.x = origX;
            }
        });
        // Tint reddish briefly
        sprite.setTint(0xffaaaa);
        this.scene.time.delayedCall(1000, () => {
            if (sprite.active) sprite.clearTint();
        });
    }

    /**
     * Cover ears: tint and shrink slightly
     */
    coverEars(sprite) {
        if (!sprite.active) return;

        this.scene.tweens.add({
            targets: sprite,
            scaleX: 0.9,
            scaleY: 0.85,
            duration: 300,
            yoyo: true,
            repeat: 2,
            ease: 'Sine.easeInOut'
        });
        sprite.setTint(0xaaaaff);
        this.scene.time.delayedCall(2000, () => {
            if (sprite.active) sprite.clearTint();
        });
    }

    /**
     * Cry: bounce and spawn tear particles
     */
    cry(sprite) {
        if (!sprite.active) return;

        // Sad bounce
        this.scene.tweens.add({
            targets: sprite,
            y: sprite.y + 2,
            duration: 300,
            yoyo: true,
            repeat: 3,
            ease: 'Sine.easeInOut'
        });

        // Tear drops
        for (let i = 0; i < 4; i++) {
            this.scene.time.delayedCall(i * 400, () => {
                if (!sprite.active) return;
                const tear = this.scene.add.circle(
                    sprite.x + Phaser.Math.Between(-4, 4),
                    sprite.y - 6,
                    2,
                    0x4a90d9
                );
                tear.setDepth(sprite.depth + 1);
                this.scene.tweens.add({
                    targets: tear,
                    y: tear.y + 20,
                    alpha: 0,
                    duration: 600,
                    ease: 'Power2',
                    onComplete: () => tear.destroy()
                });
            });
        }
    }

    /**
     * Show a speech bubble above an NPC with text.
     */
    showSpeechBubble(sprite, text, duration = 2000) {
        if (!sprite.active) return;

        const bubble = this.scene.add.container(sprite.x, sprite.y - 36);
        bubble.setDepth(800);

        // Background
        const padding = 8;
        const textObj = this.scene.add.text(0, 0, text, {
            fontFamily: '"Press Start 2P"',
            fontSize: '6px',
            color: '#2a2a3a',
            resolution: 2
        }).setOrigin(0.5);

        const bgWidth = Math.max(textObj.width + padding * 2, 40);
        const bgHeight = textObj.height + padding * 2;

        const bg = this.scene.add.rectangle(0, 0, bgWidth, bgHeight, 0xffffff, 0.95);
        bg.setStrokeStyle(1, 0x3a3a5a);

        // Tail
        const tail = this.scene.add.triangle(0, bgHeight / 2 + 4, -4, 0, 4, 0, 0, 6, 0xffffff);

        bubble.add([bg, textObj, tail]);

        // Fade in
        bubble.setAlpha(0);
        bubble.setScale(0.5);
        this.scene.tweens.add({
            targets: bubble,
            alpha: 1,
            scale: 1,
            duration: 200,
            ease: 'Back.easeOut'
        });

        // Float up slightly
        this.scene.tweens.add({
            targets: bubble,
            y: bubble.y - 5,
            duration: duration,
            ease: 'Sine.easeOut'
        });

        // Fade out and destroy
        this.scene.time.delayedCall(duration - 300, () => {
            this.scene.tweens.add({
                targets: bubble,
                alpha: 0,
                scale: 0.5,
                duration: 300,
                onComplete: () => bubble.destroy()
            });
        });
    }

    /**
     * Mass cheer: all sprites in array cheer simultaneously
     */
    massCheer(sprites, stagger = 100) {
        sprites.forEach((sprite, i) => {
            this.scene.time.delayedCall(i * stagger, () => {
                this.cheer(sprite);
            });
        });
    }

    /**
     * Mass reaction: random negative reactions from array
     */
    massDisappoint(sprites) {
        sprites.forEach((sprite) => {
            const reaction = Phaser.Math.Between(0, 2);
            this.scene.time.delayedCall(Phaser.Math.Between(0, 500), () => {
                if (reaction === 0) this.facepalm(sprite);
                else if (reaction === 1) this.coverEars(sprite);
                else this.cry(sprite);
            });
        });
    }

    /**
     * Excited jump: big single jump
     */
    excitedJump(sprite) {
        if (!sprite.active) return;

        this.scene.tweens.add({
            targets: sprite,
            y: sprite.y - 16,
            duration: 250,
            yoyo: true,
            ease: 'Power2'
        });
    }
}
