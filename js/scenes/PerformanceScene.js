class PerformanceScene extends Phaser.Scene {
    constructor() {
        super({ key: 'PerformanceScene' });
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
        this.stageY = stageY;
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

        // --- Cedjuani starts OFF-SCREEN to the right ---
        this.cedjuani = this.add.sprite(width + 40, stageY, 'cedjuani');
        this.cedjuani.setDepth(20);
        this.cedjuani.setScale(2);
        this.cedjuani.setFrame(0);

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

        // --- Musical notes timer reference ---
        this.musicNotesTimer = null;

        // --- Camera fade in ---
        this.cameras.main.fadeIn(1000);

        // --- BGM ---
        this.audio.playBGM('bgm-celebration');

        // --- Part 1: Announcement ---
        this.time.delayedCall(800, () => {
            this._announcementPhase();
        });
    }

    // ==========================================
    // PART 1: ANNOUNCEMENT
    // ==========================================
    _announcementPhase() {
        const dialogue = new DialogueSystem(this);

        dialogue.start([
            {
                speaker: 'Mayor',
                text: 'The ceremony is almost complete.'
            },
            {
                speaker: 'Mayor',
                text: 'But first.'
            },
            {
                speaker: 'Mayor',
                text: 'One final performance.',
                beforeShow: () => {
                    // Audience gets excited
                    this.audience.forEach((v, i) => {
                        this.time.delayedCall(i * 100, () => {
                            this.npc.excitedJump(v);
                        });
                    });
                }
            },
            {
                speaker: 'Mayor',
                text: 'CEDJUANI WILL NOW SING.',
                beforeShow: () => {
                    this.cameras.main.shake(500, 0.005);
                }
            }
        ], () => {
            dialogue.destroy();
            // Audience disappointment
            this.npc.massDisappoint(this.audience);
            const negativeReactions = ['NOOOO', 'WHY', 'Not again!', 'Please no...', 'Help!'];
            const bubbleTargets = Phaser.Utils.Array.Shuffle([...this.audience]).slice(0, 5);
            bubbleTargets.forEach((v, i) => {
                this.time.delayedCall(i * 300, () => {
                    this.npc.showSpeechBubble(v, negativeReactions[i], 2500);
                });
            });

            // After disappointment settles, singing phase
            this.time.delayedCall(2500, () => {
                this._singingPhase();
            });
        });
    }

    // ==========================================
    // PART 2: SINGING
    // ==========================================
    _singingPhase() {
        const { width } = this.cameras.main;

        // Recipient moves aside
        this.npc.playAnim(this.recipient, 'recipient-walk-right');
        this.tweens.add({
            targets: this.recipient,
            x: width / 2 + 80,
            duration: 800,
            ease: 'Quad.easeInOut',
            onComplete: () => {
                this.npc.stopAnim(this.recipient);
            }
        });

        // Cedjuani walks to center stage
        this.npc.playAnim(this.cedjuani, 'cedjuani-walk-left');
        this.tweens.add({
            targets: this.cedjuani,
            x: width / 2,
            duration: 2000,
            ease: 'Quad.easeInOut',
            onComplete: () => {
                this.npc.stopAnim(this.cedjuani);

                // Start singing
                this.audio.playSFX('recording-singing');

                // Musical notes
                this.musicNotesTimer = this.particles.emitMusicalNotes(
                    this.cedjuani.x, this.cedjuani.y - 30, 15000
                );

                // Periodic screen shakes
                this.shakeEvent = this.time.addEvent({
                    delay: 2500,
                    callback: () => {
                        this.cameras.main.shake(300, 0.003);
                    },
                    repeat: 4
                });

                // Audience negative reactions over time
                this.time.delayedCall(1500, () => {
                    this.npc.massDisappoint(this.audience);
                    const reactions = ['Make it stop!', 'My ears!', 'Nooo!'];
                    const targets = Phaser.Utils.Array.Shuffle([...this.audience]).slice(0, 3);
                    targets.forEach((v, i) => {
                        this.time.delayedCall(i * 400, () => {
                            this.npc.showSpeechBubble(v, reactions[i], 2000);
                        });
                    });
                });

                this.time.delayedCall(3000, () => {
                    const moreReactions = ['WHY?!', '😭', 'Save us!'];
                    const moreTargets = Phaser.Utils.Array.Shuffle([...this.audience]).slice(0, 3);
                    moreTargets.forEach((v, i) => {
                        this.time.delayedCall(i * 300, () => {
                            this.npc.showSpeechBubble(v, moreReactions[i], 2000);
                        });
                    });
                });

                // Recipient intervenes after some singing
                this.time.delayedCall(5000, () => {
                    this._interventionPhase();
                });
            }
        });
    }

    // ==========================================
    // PART 3: INTERVENTION
    // ==========================================
    _interventionPhase() {
        // Recipient walks toward Cedjuani
        this.npc.playAnim(this.recipient, 'recipient-walk-left');
        this.tweens.add({
            targets: this.recipient,
            x: this.cedjuani.x + 25,
            duration: 1000,
            ease: 'Quad.easeInOut',
            onComplete: () => {
                this.npc.stopAnim(this.recipient);
                this._interventionDialogue();
            }
        });
    }

    _interventionDialogue() {
        const dialogue = new DialogueSystem(this);
        let choiceCount = 0;

        const showFirstChoice = () => {
            dialogue.start([
                { speaker: '???', text: 'Stop.' }
            ], () => {
                dialogue.showChoice([{
                    text: '♪ Continue Singing ♪',
                    callback: () => {
                        choiceCount++;
                        this.particles.emitMusicalNotes(this.cedjuani.x, this.cedjuani.y - 30, 1000);
                        this.cameras.main.shake(200, 0.002);
                        showSecondChoice();
                    }
                }]);
            });
            dialogue.keepOpen = true; // CRITICAL: keeps box visible for choice
        };

        const showSecondChoice = () => {
            this.time.delayedCall(500, () => {
                dialogue.start([
                    { speaker: '???', text: 'Seriously.' }
                ], () => {
                    dialogue.showChoice([{
                        text: '♪♪ Continue Singing ♪♪',
                        callback: () => {
                            this.particles.emitMusicalNotes(this.cedjuani.x, this.cedjuani.y - 30, 800);
                            this.cameras.main.shake(200, 0.003);
                            showBonk();
                        }
                    }]);
                });
                dialogue.keepOpen = true; // CRITICAL: keeps box visible for choice
            });
        };

        const showBonk = () => {
            this.time.delayedCall(500, () => {
                dialogue.start([
                    { speaker: '???', text: '...' }
                ], () => {
                    dialogue.destroy();
                    this._bonkAnimation();
                });
            });
        };

        showFirstChoice();
    }

    // ==========================================
    // PART 4: BONK
    // ==========================================
    _bonkAnimation() {
        // Stop singing audio & music notes
        if (this.shakeEvent) {
            this.shakeEvent.remove();
        }

        // Camera flash + shake
        this.cameras.main.flash(300, 255, 255, 255);
        this.cameras.main.shake(400, 0.008);

        // Recipient swing animation (arm swing via angle tween)
        this.tweens.add({
            targets: this.recipient,
            angle: -30,
            duration: 150,
            yoyo: true,
            ease: 'Quad.easeOut',
            onYoyo: () => {
                // Bonk impact!
                this.audio.playSFX('sfx-bonk');
                this.particles.showBonkStars(this.cedjuani.x, this.cedjuani.y - 20);

                // Cedjuani falls
                this.tweens.add({
                    targets: this.cedjuani,
                    angle: 90,
                    duration: 500,
                    ease: 'Bounce.easeOut',
                    onComplete: () => {
                        this.cedjuani.setTint(0x888888);
                    }
                });
            }
        });

        // After bonk settles, crowd celebration
        this.time.delayedCall(1500, () => {
            this._crowdCelebration();
        });
    }

    // ==========================================
    // PART 5: CROWD CELEBRATION
    // ==========================================
    _crowdCelebration() {
        // MASSIVE cheering
        this.npc.massCheer(this.audience, 40);
        this.audio.playSFX('sfx-cheer');

        // Confetti
        this.particles.dropConfetti(5000);

        // 8 fireworks staggered
        for (let i = 0; i < 8; i++) {
            this.time.delayedCall(i * 350, () => {
                this.particles.launchFirework(
                    Phaser.Math.Between(50, 590),
                    Phaser.Math.Between(20, 120)
                );
                this.audio.playSFX('sfx-firework');
            });
        }

        // Mayor: WE ARE SAVED
        this.time.delayedCall(1000, () => {
            const dialogue = new DialogueSystem(this);
            dialogue.start([
                { speaker: 'Mayor', text: 'WE ARE SAVED.' }
            ], () => {
                dialogue.destroy();

                // Transition after 2.5s
                this.time.delayedCall(2500, () => {
                    this.cameras.main.fadeOut(1000, 0, 0, 0);
                    this.cameras.main.once('camerafadeoutcomplete', () => {
                        this.audio.stopBGM(500);
                        this.scene.start('EndingScene');
                    });
                });
            });
        });
    }
}
