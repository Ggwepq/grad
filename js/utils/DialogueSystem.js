/* ============================================
   DialogueSystem — Typewriter Text Display
   Renders dialogue box with speaker name,
   typewriter effect, and click-to-advance.
   ============================================ */

class DialogueSystem {
    constructor(scene) {
        this.scene = scene;
        this.container = null;
        this.nameText = null;
        this.bodyText = null;
        this.advanceIndicator = null;
        this.queue = [];
        this.currentIndex = 0;
        this.isTyping = false;
        this.fullText = '';
        this.typedText = '';
        this.typeTimer = null;
        this.onComplete = null;
        this.isActive = false;

        this._createUI();
    }

    _createUI() {
        const { width, height } = this.scene.scale;
        const boxW = Math.min(340, width - 20);
        const boxH = 110;
        const boxX = width / 2;
        const boxY = height - boxH / 2 - 15;

        this.container = this.scene.add.container(boxX, boxY);
        this.container.setDepth(1000);
        this.container.setAlpha(0);
        this.container.setScrollFactor(0);

        // Background
        const bg = this.scene.add.rectangle(0, 0, boxW, boxH, 0x141428, 0.92);
        bg.setStrokeStyle(2, 0xf4d35e);
        this.container.add(bg);

        // Inner border
        const innerBg = this.scene.add.rectangle(0, 0, boxW - 8, boxH - 8);
        innerBg.setStrokeStyle(1, 0xf4d35e, 0.3);
        innerBg.setFillStyle();
        this.container.add(innerBg);

        // Speaker name
        this.nameText = this.scene.add.text(-boxW / 2 + 16, -boxH / 2 + 10, '', {
            fontFamily: '"Press Start 2P"',
            fontSize: '8px',
            color: '#f4d35e',
            resolution: 2
        });
        this.container.add(this.nameText);

        // Body text
        this.bodyText = this.scene.add.text(-boxW / 2 + 16, -boxH / 2 + 28, '', {
            fontFamily: '"Press Start 2P"',
            fontSize: '8px',
            color: '#ffffff',
            wordWrap: { width: boxW - 40 },
            lineSpacing: 6,
            resolution: 2
        });
        this.container.add(this.bodyText);

        // Advance indicator (blinking triangle)
        this.advanceIndicator = this.scene.add.text(boxW / 2 - 20, boxH / 2 - 18, '▼', {
            fontFamily: '"Press Start 2P"',
            fontSize: '8px',
            color: '#f4d35e',
            resolution: 2
        });
        this.advanceIndicator.setAlpha(0);
        this.container.add(this.advanceIndicator);

        // Blink tween for advance indicator
        this.scene.tweens.add({
            targets: this.advanceIndicator,
            alpha: { from: 1, to: 0.2 },
            duration: 500,
            yoyo: true,
            repeat: -1
        });
    }

    /**
     * Start a dialogue sequence.
     * @param {Array} messages - Array of { speaker, text } or just strings
     * @param {Function} onComplete - Called when all messages are done
     */
    start(messages, onComplete) {
        this.queue = messages.map(m => {
            if (typeof m === 'string') return { speaker: '', text: m };
            return m;
        });
        this.currentIndex = 0;
        this.onComplete = onComplete || null;
        this.isActive = true;
        this.keepOpen = false; // Reset each time; set to true externally before choice sequences

        // Show dialogue box
        this.scene.tweens.add({
            targets: this.container,
            alpha: 1,
            duration: 300,
            ease: 'Power2'
        });

        this._showMessage(this.queue[0]);

        // Input handler
        this._inputHandler = () => this._onAdvance();
        this.scene.input.on('pointerdown', this._inputHandler);
        if (this.scene.input.keyboard) {
            this.scene.input.keyboard.on('keydown-SPACE', this._inputHandler);
        }
    }

    _showMessage(msg) {
        this.nameText.setText(msg.speaker || '');
        this.fullText = msg.text;
        this.typedText = '';
        this.bodyText.setText('');
        this.isTyping = true;
        this.advanceIndicator.setAlpha(0);

        let charIndex = 0;
        if (this.typeTimer) this.typeTimer.remove();

        this.typeTimer = this.scene.time.addEvent({
            delay: 35,
            callback: () => {
                if (charIndex < this.fullText.length) {
                    this.typedText += this.fullText[charIndex];
                    this.bodyText.setText(this.typedText);
                    charIndex++;
                } else {
                    this.isTyping = false;
                    this.advanceIndicator.setAlpha(1);
                    if (this.typeTimer) this.typeTimer.remove();
                }
            },
            repeat: this.fullText.length - 1
        });
    }

    _onAdvance() {
        if (!this.isActive) return;

        if (this.isTyping) {
            // Skip to full text
            if (this.typeTimer) this.typeTimer.remove();
            this.typedText = this.fullText;
            this.bodyText.setText(this.fullText);
            this.isTyping = false;
            this.advanceIndicator.setAlpha(1);
            return;
        }

        // Advance to next message
        this.currentIndex++;
        if (this.currentIndex < this.queue.length) {
            const nextMsg = this.queue[this.currentIndex];
            // Check for callback on current message
            if (nextMsg.beforeShow) {
                nextMsg.beforeShow();
            }
            this._showMessage(nextMsg);
        } else {
            // All messages done
            if (this.keepOpen) {
                // Keep the box visible (for showChoice to add buttons)
                this.isActive = false;
                if (this.typeTimer) this.typeTimer.remove();
                this.scene.input.off('pointerdown', this._inputHandler);
                if (this.scene.input.keyboard) {
                    this.scene.input.keyboard.off('keydown-SPACE', this._inputHandler);
                }
                if (this.onComplete) this.onComplete();
            } else {
                this.hide();
            }
        }
    }

    hide(callback) {
        this.isActive = false;
        if (this.typeTimer) this.typeTimer.remove();
        this.scene.input.off('pointerdown', this._inputHandler);
        if (this.scene.input.keyboard) {
            this.scene.input.keyboard.off('keydown-SPACE', this._inputHandler);
        }

        this.scene.tweens.add({
            targets: this.container,
            alpha: 0,
            duration: 300,
            ease: 'Power2',
            onComplete: () => {
                if (this.onComplete) this.onComplete();
                if (callback) callback();
            }
        });
    }

    /**
     * Show a choice with buttons. Only one option for comedic "no real choice" moments.
     * @param {Array} choices - Array of { text, callback }
     */
    showChoice(choices) {
        const { width } = this.scene.scale;
        const boxW = Math.min(340, width - 20);
        const startY = -20;

        // Safety: ensure the container is visible (kill any fade-out tweens)
        this.scene.tweens.killTweensOf(this.container);
        this.container.setAlpha(1);

        this.choiceButtons = [];
        choices.forEach((choice, i) => {
            const btnContainer = this.scene.add.container(0, startY + i * 36);

            const btnBg = this.scene.add.rectangle(0, 0, boxW - 60, 28, 0xc4944a);
            btnBg.setStrokeStyle(2, 0xd4a45a);
            btnBg.setInteractive({ useHandCursor: true });

            const btnText = this.scene.add.text(0, 0, choice.text, {
                fontFamily: '"Press Start 2P"',
                fontSize: '7px',
                color: '#1a1a2e',
                resolution: 2
            }).setOrigin(0.5);

            btnContainer.add([btnBg, btnText]);
            this.container.add(btnContainer);
            this.choiceButtons.push(btnContainer);

            // Hover effect
            btnBg.on('pointerover', () => {
                btnBg.setFillStyle(0xd4a45a);
            });
            btnBg.on('pointerout', () => {
                btnBg.setFillStyle(0xc4944a);
            });

            btnBg.on('pointerdown', () => {
                // Remove choice buttons
                this.choiceButtons.forEach(b => b.destroy());
                this.choiceButtons = [];
                if (choice.callback) choice.callback();
            });
        });
    }

    destroy() {
        if (this.typeTimer) this.typeTimer.remove();
        if (this._inputHandler) {
            this.scene.input.off('pointerdown', this._inputHandler);
            if (this.scene.input.keyboard) {
                this.scene.input.keyboard.off('keydown-SPACE', this._inputHandler);
            }
        }
        if (this.container) this.container.destroy();
    }
}
