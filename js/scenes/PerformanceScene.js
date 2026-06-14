/* ============================================
   PerformanceScene — Scenes 5 & 6:
   The Singing Performance + Intervention + Bonk
   Comedy section with escalating chaos.
   ============================================ */

class PerformanceScene extends Phaser.Scene {
    constructor() {
        super({ key: 'PerformanceScene' });
    }

    create() {
        const { width, height } = this.scale;
        this.cameras.main.fadeIn(1000, 0, 0, 0);

        this.npcBehavior = new NpcBehavior(this);
        this.particles = new ParticleEffects(this);
        this.W = width;
        this.H = height;

        // ---- Same ceremony environment ----
        const sky = this.add.image(0, 0, 'sky-gradient');
        sky.setOrigin(0, 0);
        sky.setDisplaySize(width, height * 0.65);

        const grassY = height * 0.6;
        for (let x = 0; x < width; x += 16) {
            for (let y = grassY; y < height; y += 16) {
                const tile = this.add.image(x, y, 'grass-tile');
                tile.setOrigin(0, 0);
                tile.setDepth(2);
            }
        }

        // Stage
        this.stageY = grassY - 10;
        const stage = this.add.image(width / 2, this.stageY, 'stage');
        stage.setDepth(5);
        stage.setScale(1.1, 1);
        stage.setOrigin(0.5, 0);

        // Mayor
        this.mayor = this.add.image(width / 2 - 60, this.stageY + 10, 'mayor');
        this.mayor.setDepth(20);
        this.mayor.setScale(2.5);
        this.mayor.setOrigin(0.5, 1);

        // Recipient (on stage, to the right)
        this.recipient = this.add.image(width / 2 + 40, this.stageY + 10, 'recipient');
        this.recipient.setDepth(20);
        this.recipient.setScale(2.5);
        this.recipient.setOrigin(0.5, 1);

        // Cedjuani (off-screen right, waiting in the wings)
        this.cedjuani = this.add.image(width + 40, this.stageY + 10, 'cedjuani');
        this.cedjuani.setDepth(20);
        this.cedjuani.setScale(2.5);
        this.cedjuani.setOrigin(0.5, 1);

        // Audience
        this.audience = [];
        const audienceY = this.stageY + 70;
        const audienceSpacing = width / 9;
        for (let i = 0; i < 8; i++) {
            const ax = audienceSpacing * (i + 0.5);
            const ay = audienceY + Phaser.Math.Between(0, 20);
            const villager = this.add.image(ax, ay, `villager-${i}`);
            villager.setDepth(15);
            villager.setScale(2);
            villager.setOrigin(0.5, 1);
            this.audience.push(villager);
        }

        // Start the sequence
        this._part1_announcement();
    }

    // ---- Part 1: The Announcement ----
    _part1_announcement() {
        const dialogue = new DialogueSystem(this);

        this.time.delayedCall(800, () => {
            dialogue.start([
                { speaker: 'Mayor', text: 'The ceremony is almost complete.' },
                { speaker: 'Mayor', text: 'But first.' },
                {
                    speaker: 'Mayor',
                    text: 'One final performance.',
                    beforeShow: () => {
                        // Audience gets excited
                        this.audience.forEach((npc, i) => {
                            this.time.delayedCall(i * 80, () => {
                                this.npcBehavior.excitedJump(npc);
                            });
                        });
                    }
                },
                {
                    speaker: 'Mayor',
                    text: 'CEDJUANI WILL NOW SING.',
                    beforeShow: () => {
                        // Screen shake for dramatic effect
                        this.cameras.main.shake(300, 0.005);
                    }
                },
            ], () => {
                this._part1b_audienceDisappointment();
            });
        });
    }

    _part1b_audienceDisappointment() {
        // Immediate audience disappointment
        this.npcBehavior.massDisappoint(this.audience);

        // Disappointed speech bubbles
        const reactions = ["NOOOO", "WHY", "WE WERE DOING\nSO WELL", "MAYOR PLEASE", "NOT AGAIN", "AH ANDE"];
        this.audience.forEach((npc, i) => {
            if (i < reactions.length) {
                this.time.delayedCall(i * 300 + 200, () => {
                    this.npcBehavior.showSpeechBubble(npc, reactions[i], 2500);
                });
            }
        });

        // After reactions settle, start singing
        this.time.delayedCall(3500, () => {
            this._part2_singing();
        });
    }

    // ---- Part 2: The Singing ----
    _part2_singing() {
        const { W, H } = this;
        const centerX = W / 2;

        // Cedjuani walks confidently to center stage
        this.tweens.add({
            targets: this.cedjuani,
            x: centerX,
            duration: 2000,
            ease: 'Power1',
            onUpdate: () => {
                // Swagger bob while walking
                this.cedjuani.y = this.stageY + 10 + Math.sin(Date.now() * 0.01) * 3;
            },
            onComplete: () => {
                this.cedjuani.y = this.stageY + 10;
                this._cedjuaniSings();
            }
        });

        // Move recipient aside
        this.tweens.add({
            targets: this.recipient,
            x: W / 2 + 80,
            duration: 1000,
            ease: 'Power2'
        });
    }

    _cedjuaniSings() {
        const { W, H } = this;

        // Musical notes emanating (badly)
        const noteTimer = this.particles.emitMusicalNotes(
            this.cedjuani.x,
            this.cedjuani.y - 30,
            6000
        );

        // Screen shakes periodically (comedy)
        const shakeTimer = this.time.addEvent({
            delay: 1500,
            repeat: 3,
            callback: () => {
                this.cameras.main.shake(200, 0.003);
            }
        });

        // Audience reacts negatively over time
        this.time.delayedCall(500, () => {
            this.npcBehavior.massDisappoint(this.audience);
        });
        this.time.delayedCall(2000, () => {
            this.npcBehavior.massDisappoint(this.audience);
            // More speech bubbles
            const npc1 = Phaser.Utils.Array.GetRandom(this.audience);
            this.npcBehavior.showSpeechBubble(npc1, 'Make it stop!', 2000);
        });
        this.time.delayedCall(3500, () => {
            const npc2 = Phaser.Utils.Array.GetRandom(this.audience);
            this.npcBehavior.showSpeechBubble(npc2, 'MY EARS!', 2000);
            this.npcBehavior.massDisappoint(this.audience);
        });

        // After suffering, start the intervention
        this.time.delayedCall(5000, () => {
            if (noteTimer) noteTimer.remove();
            if (shakeTimer) shakeTimer.remove();
            this._part3_intervention();
        });
    }

    // ---- Part 3: The Intervention ----
    _part3_intervention() {
        const { W } = this;

        // Recipient walks toward Cedjuani
        this.tweens.add({
            targets: this.recipient,
            x: this.cedjuani.x + 25,
            duration: 1000,
            ease: 'Power2',
            onComplete: () => {
                this.recipient.setFlipX(true); // Face Cedjuani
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
                // Show "Continue Singing" as only option
                dialogue.showChoice([{
                    text: '♪ Continue Singing ♪',
                    callback: () => {
                        choiceCount++;
                        // More musical notes briefly
                        this.particles.emitMusicalNotes(
                            this.cedjuani.x,
                            this.cedjuani.y - 30,
                            1000
                        );
                        this.cameras.main.shake(200, 0.002);
                        showSecondChoice();
                    }
                }]);
            });
        };

        const showSecondChoice = () => {
            this.time.delayedCall(500, () => {
                dialogue.start([
                    { speaker: '???', text: 'Seriously.' }
                ], () => {
                    dialogue.showChoice([{
                        text: '♪♪ Continue Singing ♪♪',
                        callback: () => {
                            // Even more musical notes
                            this.particles.emitMusicalNotes(
                                this.cedjuani.x,
                                this.cedjuani.y - 30,
                                800
                            );
                            this.cameras.main.shake(200, 0.003);
                            showBonk();
                        }
                    }]);
                });
            });
        };

        const showBonk = () => {
            this.time.delayedCall(500, () => {
                dialogue.start([
                    { speaker: '???', text: '...' }
                ], () => {
                    this._bonkAnimation();
                });
            });
        };

        showFirstChoice();
    }

    _bonkAnimation() {
        const { W, H } = this;

        // Camera flash
        this.cameras.main.flash(100, 255, 255, 255);
        this.cameras.main.shake(400, 0.01);

        // Recipient swings (quick rotation)
        this.tweens.add({
            targets: this.recipient,
            angle: -20,
            duration: 100,
            yoyo: true,
            ease: 'Power4'
        });

        // Cedjuani gets bonked!
        this.time.delayedCall(150, () => {
            // Bonk star effects
            this.particles.showBonkStars(this.cedjuani.x, this.cedjuani.y - 20);

            // Cedjuani falls
            this.tweens.add({
                targets: this.cedjuani,
                angle: 90,
                x: this.cedjuani.x + 10,
                y: this.cedjuani.y + 5,
                duration: 500,
                ease: 'Bounce.easeOut'
            });

            // Cedjuani tint (unconscious)
            this.cedjuani.setTint(0xcccccc);

            // Part 4: Crowd celebration
            this.time.delayedCall(1000, () => {
                this._part4_crowdCelebration();
            });
        });
    }

    // ---- Part 4: Crowd Celebration ----
    _part4_crowdCelebration() {
        const { W, H } = this;

        // MASSIVE cheer
        this.audience.forEach(npc => {
            this.npcBehavior.excitedJump(npc);
        });
        this.time.delayedCall(300, () => {
            this.npcBehavior.massCheer(this.audience, 20);
        });

        // Celebration speech bubbles
        const cheers = ['YESSS!', 'FREEDOM!', '🎉🎉🎉', 'SAVED!', 'THANK YOU!', '🙏🙏🙏'];
        this.audience.forEach((npc, i) => {
            if (i < cheers.length) {
                this.time.delayedCall(i * 200 + 300, () => {
                    this.npcBehavior.showSpeechBubble(npc, cheers[i], 2500);
                });
            }
        });

        // Big fireworks
        for (let i = 0; i < 8; i++) {
            this.time.delayedCall(i * 300, () => {
                this.particles.launchFirework(
                    Phaser.Math.Between(30, W - 30),
                    Phaser.Math.Between(20, H * 0.25)
                );
            });
        }

        // Confetti rain
        this.particles.dropConfetti(4000);

        // Mayor dialogue
        const dialogue = new DialogueSystem(this);
        this.time.delayedCall(1500, () => {
            dialogue.start([
                { speaker: 'Mayor', text: 'WE ARE SAVED.' }
            ], () => {
                // Transition to ending
                this.time.delayedCall(2500, () => {
                    this.cameras.main.fadeOut(1500, 0, 0, 0);
                    this.cameras.main.once('camerafadeoutcomplete', () => {
                        this.scene.start('EndingScene');
                    });
                });
            });
        });
    }
}
