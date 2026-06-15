/**
 * SpriteFactory - Generates all placeholder textures programmatically
 * for a top-down 3/4 RPG perspective (Stardew Valley style).
 *
 * Character spritesheets are 128×128 (4 cols × 4 rows of 32×32 frames):
 *   Row 0 (frames 0-3): walk DOWN (facing camera)
 *   Row 1 (frames 4-7): walk LEFT
 *   Row 2 (frames 8-11): walk RIGHT
 *   Row 3 (frames 12-15): walk UP (facing away)
 *
 * Walk cycle per row: stand, left-step, stand, right-step
 */
class SpriteFactory {
    /**
     * @param {Phaser.Scene} scene - The Phaser scene to register textures on
     */
    constructor(scene) {
        this.scene = scene;
    }

    // ─── Public API ──────────────────────────────────────────────

    /** Generate every placeholder texture the game needs. */
    generateAll() {
        this._createCharacters();
        this._createEnvironment();
        this._createObjects();
        this._createParticles();
        this._createUI();
    }

    /** Register Phaser walk/idle animations for every character key. */
    generateAnimations() {
        const characterKeys = [
            'recipient', 'cedjuani', 'mayor',
            ...Array.from({ length: 8 }, (_, i) => `villager-${i}`)
        ];

        for (const key of characterKeys) {
            if (!this.scene.textures.exists(key)) continue;
            if (this.scene.anims.exists(`${key}-walk-down`)) continue;

            this.scene.anims.create({
                key: `${key}-walk-down`,
                frames: this.scene.anims.generateFrameNumbers(key, { frames: [0, 1, 2, 3] }),
                frameRate: 6,
                repeat: -1
            });
            this.scene.anims.create({
                key: `${key}-walk-left`,
                frames: this.scene.anims.generateFrameNumbers(key, { frames: [4, 5, 6, 7] }),
                frameRate: 6,
                repeat: -1
            });
            this.scene.anims.create({
                key: `${key}-walk-right`,
                frames: this.scene.anims.generateFrameNumbers(key, { frames: [8, 9, 10, 11] }),
                frameRate: 6,
                repeat: -1
            });
            this.scene.anims.create({
                key: `${key}-walk-up`,
                frames: this.scene.anims.generateFrameNumbers(key, { frames: [12, 13, 14, 15] }),
                frameRate: 6,
                repeat: -1
            });
            this.scene.anims.create({
                key: `${key}-idle-down`,
                frames: this.scene.anims.generateFrameNumbers(key, { frames: [0] }),
                frameRate: 1,
                repeat: 0
            });
        }
    }

    // ─── Characters ──────────────────────────────────────────────

    /** @private */
    _createCharacters() {
        this._drawCharacter('recipient', {
            bodyColor: '#4a90d9',
            hairColor: '#2a1a1a',
            skinColor: '#f0c8a0',
            extras: { gradCap: true, pantColor: '#3a3a5a' }
        });

        this._drawCharacter('cedjuani', {
            bodyColor: '#e07050',
            hairColor: '#2a2a2a',
            skinColor: '#e8b888',
            extras: { pantColor: '#3a4a5a' }
        });

        this._drawCharacter('mayor', {
            bodyColor: '#6a3080',
            hairColor: '#8a7a6a',
            skinColor: '#f0c8a0',
            extras: { hat: true, hatColor: '#6a3080', pantColor: '#4a2060' }
        });

        // 8 villager variants
        const villagerPalettes = [
            { bodyColor: '#d95050', hairColor: '#4a2a1a', skinColor: '#f0c8a0', extras: { pantColor: '#4a4a6a' } },
            { bodyColor: '#50b050', hairColor: '#1a1a3a', skinColor: '#e8b888', extras: { pantColor: '#3a5a3a' } },
            { bodyColor: '#5080d0', hairColor: '#6a3a1a', skinColor: '#f0d0a0', extras: { pantColor: '#3a3a5a' } },
            { bodyColor: '#d0a040', hairColor: '#2a1a1a', skinColor: '#c8a070', extras: { pantColor: '#5a4a3a' } },
            { bodyColor: '#a050a0', hairColor: '#ffd700', skinColor: '#f0c8a0', extras: { pantColor: '#4a3a5a' } },
            { bodyColor: '#50a0a0', hairColor: '#8a4a2a', skinColor: '#e8c890', extras: { pantColor: '#3a5a5a' } },
            { bodyColor: '#d07050', hairColor: '#3a3a3a', skinColor: '#f0d8b0', extras: { pantColor: '#5a3a3a' } },
            { bodyColor: '#6080b0', hairColor: '#1a1a1a', skinColor: '#d0a878', extras: { pantColor: '#3a4a5a' } }
        ];

        for (let i = 0; i < 8; i++) {
            this._drawCharacter(`villager-${i}`, villagerPalettes[i]);
        }
    }

    /**
     * Draw a full 128×128 character spritesheet (4×4 grid of 32×32 frames).
     * @private
     * @param {string} name - Texture key
     * @param {object} opts - { bodyColor, hairColor, skinColor, extras }
     */
    _drawCharacter(name, opts) {
        if (this.scene.textures.exists(name)) return;

        const canvas = document.createElement('canvas');
        canvas.width = 128;
        canvas.height = 128;
        const ctx = canvas.getContext('2d');

        const { bodyColor, hairColor, skinColor, extras = {} } = opts;
        const pantColor = extras.pantColor || '#3a3a5a';

        // Directions and their row indices
        const directions = ['down', 'left', 'right', 'up'];

        for (let row = 0; row < 4; row++) {
            for (let col = 0; col < 4; col++) {
                const ox = col * 32;
                const oy = row * 32;
                const dir = directions[row];
                // Walk cycle: 0=stand, 1=left-step, 2=stand, 3=right-step
                const walkPhase = col; // 0,1,2,3

                this._drawSingleFrame(ctx, ox, oy, dir, walkPhase, {
                    bodyColor, hairColor, skinColor, pantColor, extras
                });
            }
        }

        this.scene.textures.addSpriteSheet(name, canvas, {
            frameWidth: 32,
            frameHeight: 32
        });
    }

    /**
     * Draw one 32×32 character frame at the given canvas offset.
     * @private
     */
    _drawSingleFrame(ctx, ox, oy, direction, walkPhase, colors) {
        const { bodyColor, hairColor, skinColor, pantColor, extras } = colors;

        // Leg offset for walk animation
        // stand=0, left-step shifts left leg up, right-step shifts right leg up
        let leftLegOff = 0;
        let rightLegOff = 0;
        if (walkPhase === 1) { leftLegOff = -2; rightLegOff = 1; }
        if (walkPhase === 3) { leftLegOff = 1; rightLegOff = -2; }

        // --- Shadow ---
        ctx.fillStyle = 'rgba(0,0,0,0.2)';
        ctx.beginPath();
        ctx.ellipse(ox + 16, oy + 30, 8, 3, 0, 0, Math.PI * 2);
        ctx.fill();

        if (direction === 'down') {
            this._drawFrameDown(ctx, ox, oy, colors, leftLegOff, rightLegOff);
        } else if (direction === 'up') {
            this._drawFrameUp(ctx, ox, oy, colors, leftLegOff, rightLegOff);
        } else if (direction === 'left') {
            this._drawFrameLeft(ctx, ox, oy, colors, leftLegOff, rightLegOff);
        } else {
            this._drawFrameRight(ctx, ox, oy, colors, leftLegOff, rightLegOff);
        }
    }

    /** @private Draw front-facing (DOWN) frame */
    _drawFrameDown(ctx, ox, oy, colors, leftLegOff, rightLegOff) {
        const { bodyColor, hairColor, skinColor, pantColor, extras } = colors;

        // -- Shoes --
        ctx.fillStyle = '#2a2a2a';
        ctx.fillRect(ox + 10, oy + 27 + leftLegOff, 5, 3);
        ctx.fillRect(ox + 17, oy + 27 + rightLegOff, 5, 3);

        // -- Legs --
        ctx.fillStyle = pantColor;
        ctx.fillRect(ox + 11, oy + 21 + leftLegOff, 4, 7);
        ctx.fillRect(ox + 18, oy + 21 + rightLegOff, 4, 7);

        // -- Body (shirt) --
        ctx.fillStyle = bodyColor;
        ctx.fillRect(ox + 8, oy + 13, 16, 9);
        // Arms
        ctx.fillRect(ox + 6, oy + 14, 3, 7);
        ctx.fillRect(ox + 23, oy + 14, 3, 7);
        // Hands
        ctx.fillStyle = skinColor;
        ctx.fillRect(ox + 6, oy + 20, 3, 2);
        ctx.fillRect(ox + 23, oy + 20, 3, 2);

        // -- Head / Face --
        ctx.fillStyle = skinColor;
        ctx.fillRect(ox + 10, oy + 5, 12, 9);

        // -- Hair (top of head) --
        ctx.fillStyle = hairColor;
        ctx.fillRect(ox + 9, oy + 3, 14, 4);
        // Side hair
        ctx.fillRect(ox + 9, oy + 5, 2, 4);
        ctx.fillRect(ox + 21, oy + 5, 2, 4);

        // -- Eyes --
        ctx.fillStyle = '#1a1a2a';
        ctx.fillRect(ox + 12, oy + 8, 2, 2);
        ctx.fillRect(ox + 18, oy + 8, 2, 2);
        // Eye highlights
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(ox + 12, oy + 8, 1, 1);
        ctx.fillRect(ox + 18, oy + 8, 1, 1);

        // -- Mouth --
        ctx.fillStyle = '#c07060';
        ctx.fillRect(ox + 14, oy + 11, 4, 1);

        // -- Extras --
        if (extras.gradCap) {
            this._drawGradCap(ctx, ox, oy, 'down');
        }
        if (extras.hat) {
            this._drawHat(ctx, ox, oy, extras.hatColor || '#6a3080', 'down');
        }
    }

    /** @private Draw back-facing (UP) frame */
    _drawFrameUp(ctx, ox, oy, colors, leftLegOff, rightLegOff) {
        const { bodyColor, hairColor, skinColor, pantColor, extras } = colors;

        // -- Shoes --
        ctx.fillStyle = '#2a2a2a';
        ctx.fillRect(ox + 10, oy + 27 + leftLegOff, 5, 3);
        ctx.fillRect(ox + 17, oy + 27 + rightLegOff, 5, 3);

        // -- Legs --
        ctx.fillStyle = pantColor;
        ctx.fillRect(ox + 11, oy + 21 + leftLegOff, 4, 7);
        ctx.fillRect(ox + 18, oy + 21 + rightLegOff, 4, 7);

        // -- Body --
        ctx.fillStyle = bodyColor;
        ctx.fillRect(ox + 8, oy + 13, 16, 9);
        // Arms
        ctx.fillRect(ox + 6, oy + 14, 3, 7);
        ctx.fillRect(ox + 23, oy + 14, 3, 7);
        // Hands
        ctx.fillStyle = skinColor;
        ctx.fillRect(ox + 6, oy + 20, 3, 2);
        ctx.fillRect(ox + 23, oy + 20, 3, 2);

        // -- Head (back of head, mostly hair) --
        ctx.fillStyle = hairColor;
        ctx.fillRect(ox + 9, oy + 3, 14, 11);

        // Small skin sliver at neck
        ctx.fillStyle = skinColor;
        ctx.fillRect(ox + 12, oy + 12, 8, 2);

        // -- Extras --
        if (extras.gradCap) {
            this._drawGradCap(ctx, ox, oy, 'up');
        }
        if (extras.hat) {
            this._drawHat(ctx, ox, oy, extras.hatColor || '#6a3080', 'up');
        }
    }

    /** @private Draw LEFT-facing profile frame */
    _drawFrameLeft(ctx, ox, oy, colors, leftLegOff, rightLegOff) {
        const { bodyColor, hairColor, skinColor, pantColor, extras } = colors;

        // -- Shoes --
        ctx.fillStyle = '#2a2a2a';
        ctx.fillRect(ox + 11, oy + 27 + leftLegOff, 5, 3);
        ctx.fillRect(ox + 14, oy + 27 + rightLegOff, 5, 3);

        // -- Legs (slightly overlapping for profile) --
        ctx.fillStyle = pantColor;
        ctx.fillRect(ox + 12, oy + 21 + leftLegOff, 4, 7);
        ctx.fillRect(ox + 15, oy + 21 + rightLegOff, 4, 7);

        // -- Body --
        ctx.fillStyle = bodyColor;
        ctx.fillRect(ox + 10, oy + 13, 12, 9);
        // Arm (left side visible)
        ctx.fillRect(ox + 8, oy + 14, 3, 7);
        // Hand
        ctx.fillStyle = skinColor;
        ctx.fillRect(ox + 8, oy + 20, 3, 2);

        // -- Head (narrower for profile) --
        ctx.fillStyle = skinColor;
        ctx.fillRect(ox + 10, oy + 5, 10, 9);

        // -- Hair --
        ctx.fillStyle = hairColor;
        ctx.fillRect(ox + 12, oy + 3, 10, 4);
        // Back hair
        ctx.fillRect(ox + 18, oy + 5, 4, 6);
        // Top
        ctx.fillRect(ox + 14, oy + 3, 8, 3);

        // -- Eye (one visible, on the left side) --
        ctx.fillStyle = '#1a1a2a';
        ctx.fillRect(ox + 11, oy + 8, 2, 2);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(ox + 11, oy + 8, 1, 1);

        // -- Mouth --
        ctx.fillStyle = '#c07060';
        ctx.fillRect(ox + 10, oy + 11, 2, 1);

        // -- Extras --
        if (extras.gradCap) {
            this._drawGradCap(ctx, ox, oy, 'left');
        }
        if (extras.hat) {
            this._drawHat(ctx, ox, oy, extras.hatColor || '#6a3080', 'left');
        }
    }

    /** @private Draw RIGHT-facing profile frame */
    _drawFrameRight(ctx, ox, oy, colors, leftLegOff, rightLegOff) {
        const { bodyColor, hairColor, skinColor, pantColor, extras } = colors;

        // -- Shoes --
        ctx.fillStyle = '#2a2a2a';
        ctx.fillRect(ox + 13, oy + 27 + leftLegOff, 5, 3);
        ctx.fillRect(ox + 16, oy + 27 + rightLegOff, 5, 3);

        // -- Legs --
        ctx.fillStyle = pantColor;
        ctx.fillRect(ox + 14, oy + 21 + leftLegOff, 4, 7);
        ctx.fillRect(ox + 17, oy + 21 + rightLegOff, 4, 7);

        // -- Body --
        ctx.fillStyle = bodyColor;
        ctx.fillRect(ox + 10, oy + 13, 12, 9);
        // Arm (right side visible)
        ctx.fillRect(ox + 21, oy + 14, 3, 7);
        // Hand
        ctx.fillStyle = skinColor;
        ctx.fillRect(ox + 21, oy + 20, 3, 2);

        // -- Head (narrower for profile) --
        ctx.fillStyle = skinColor;
        ctx.fillRect(ox + 12, oy + 5, 10, 9);

        // -- Hair --
        ctx.fillStyle = hairColor;
        ctx.fillRect(ox + 10, oy + 3, 10, 4);
        // Back hair
        ctx.fillRect(ox + 10, oy + 5, 4, 6);
        // Top
        ctx.fillRect(ox + 10, oy + 3, 8, 3);

        // -- Eye (one visible, on the right side) --
        ctx.fillStyle = '#1a1a2a';
        ctx.fillRect(ox + 19, oy + 8, 2, 2);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(ox + 19, oy + 8, 1, 1);

        // -- Mouth --
        ctx.fillStyle = '#c07060';
        ctx.fillRect(ox + 20, oy + 11, 2, 1);

        // -- Extras --
        if (extras.gradCap) {
            this._drawGradCap(ctx, ox, oy, 'right');
        }
        if (extras.hat) {
            this._drawHat(ctx, ox, oy, extras.hatColor || '#6a3080', 'right');
        }
    }

    /**
     * Draw a graduation cap on top of the character.
     * @private
     */
    _drawGradCap(ctx, ox, oy, direction) {
        // Board (flat top)
        ctx.fillStyle = '#1a1a2a';
        ctx.fillRect(ox + 7, oy + 1, 18, 3);
        // Cap base
        ctx.fillRect(ox + 10, oy + 3, 12, 2);
        // Tassel
        ctx.fillStyle = '#ffd700';
        if (direction === 'left') {
            ctx.fillRect(ox + 7, oy + 1, 1, 5);
            ctx.fillRect(ox + 6, oy + 5, 2, 2);
        } else {
            ctx.fillRect(ox + 24, oy + 1, 1, 5);
            ctx.fillRect(ox + 23, oy + 5, 2, 2);
        }
    }

    /**
     * Draw a hat on top of the character.
     * @private
     */
    _drawHat(ctx, ox, oy, hatColor, direction) {
        ctx.fillStyle = hatColor;
        // Brim
        ctx.fillRect(ox + 7, oy + 3, 18, 2);
        // Crown
        ctx.fillRect(ox + 10, oy + 0, 12, 4);
        // Band
        ctx.fillStyle = '#ffd700';
        ctx.fillRect(ox + 10, oy + 3, 12, 1);
    }

    // ─── Environment Textures ────────────────────────────────────

    /** @private */
    _createEnvironment() {
        this._createGrassTile();
        this._createNightSky();
        this._createSkyGradient();
        this._createStage();
        this._createTree();
    }

    /** @private 16×16 grass tile with pixel variation */
    _createGrassTile() {
        if (this.scene.textures.exists('grass-tile')) return;
        const canvas = this.scene.textures.createCanvas('grass-tile', 16, 16);
        const ctx = canvas.context;
        ctx.fillStyle = '#5a8a3a';
        ctx.fillRect(0, 0, 16, 16);

        // Subtle pixel variation
        for (let i = 0; i < 20; i++) {
            const px = Math.floor(Math.random() * 16);
            const py = Math.floor(Math.random() * 16);
            const shade = Math.random() > 0.5 ? '#6a9a4a' : '#4a7a2a';
            ctx.fillStyle = shade;
            ctx.fillRect(px, py, 1, 1);
        }

        // Small grass blades
        ctx.fillStyle = '#7ab050';
        ctx.fillRect(3, 4, 1, 2);
        ctx.fillRect(10, 8, 1, 2);
        ctx.fillRect(7, 12, 1, 2);
        ctx.fillRect(13, 2, 1, 2);

        canvas.refresh();
    }

    /** @private 1×360 dark gradient for ending scene */
    _createNightSky() {
        if (this.scene.textures.exists('night-sky')) return;
        const canvas = this.scene.textures.createCanvas('night-sky', 1, 360);
        const ctx = canvas.context;
        const grad = ctx.createLinearGradient(0, 0, 0, 360);
        grad.addColorStop(0, '#0a0a2e');
        grad.addColorStop(0.5, '#1a1a4e');
        grad.addColorStop(1, '#2a1a3e');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 1, 360);
        canvas.refresh();
    }

    /** @private 1×320 linear sunset gradient for 2D start scene */
    _createSkyGradient() {
        if (this.scene.textures.exists('sky-gradient')) return;
        const canvas = this.scene.textures.createCanvas('sky-gradient', 1, 320);
        const ctx = canvas.context;
        const grad = ctx.createLinearGradient(0, 0, 0, 320);
        grad.addColorStop(0, '#4a90d9');    // Blue top
        grad.addColorStop(0.4, '#87CEEB');  // Light blue
        grad.addColorStop(0.7, '#f4a460');  // Sandy sunset
        grad.addColorStop(1, '#ee964b');    // Orange bottom
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 1, 320);
        canvas.refresh();
    }

    /** @private 160×80 top-down wooden stage platform */
    _createStage() {
        if (this.scene.textures.exists('stage')) return;
        const canvas = this.scene.textures.createCanvas('stage', 160, 80);
        const ctx = canvas.context;

        // Stage body
        ctx.fillStyle = '#a07040';
        ctx.fillRect(0, 0, 160, 80);

        // Lighter top surface (3/4 perspective)
        ctx.fillStyle = '#c4944a';
        ctx.fillRect(0, 0, 160, 60);

        // Wood grain lines on top surface
        ctx.strokeStyle = '#b08838';
        ctx.lineWidth = 1;
        for (let y = 5; y < 60; y += 8) {
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(160, y);
            ctx.stroke();
        }

        // Darker border
        ctx.strokeStyle = '#7a5a30';
        ctx.lineWidth = 2;
        ctx.strokeRect(1, 1, 158, 78);

        // Front edge shadow (3/4 depth)
        ctx.fillStyle = '#8a6438';
        ctx.fillRect(0, 60, 160, 20);

        // Bunting decoration across front edge
        const buntingColors = ['#d04040', '#4040d0', '#d0d040', '#40d040', '#d040d0'];
        for (let i = 0; i < 10; i++) {
            const bx = 8 + i * 15;
            ctx.fillStyle = buntingColors[i % buntingColors.length];
            ctx.beginPath();
            ctx.moveTo(bx, 58);
            ctx.lineTo(bx + 12, 58);
            ctx.lineTo(bx + 6, 66);
            ctx.closePath();
            ctx.fill();
        }

        canvas.refresh();
    }

    /** @private 32×48 vertical tree — works for both 2D side-view and top-down sorting */
    _createTree() {
        if (this.scene.textures.exists('tree')) return;
        const canvas = this.scene.textures.createCanvas('tree', 32, 48);
        const ctx = canvas.context;

        // Trunk
        ctx.fillStyle = '#8b6238';
        ctx.fillRect(13, 28, 6, 20);

        // Trunk detail
        ctx.fillStyle = '#7a5530';
        ctx.fillRect(15, 30, 2, 16);

        // Leaves (layered circles for stylized depth)
        const leafColors = ['#3a7a2c', '#4e8c38', '#5a9a42'];
        leafColors.forEach((color, i) => {
            ctx.fillStyle = color;
            ctx.beginPath();
            ctx.arc(16, 18 - i * 4, 14 - i * 2, 0, Math.PI * 2);
            ctx.fill();
        });

        // Leaf highlights
        ctx.fillStyle = '#6aaa52';
        ctx.fillRect(8, 10, 3, 2);
        ctx.fillRect(18, 8, 2, 3);

        canvas.refresh();
    }

    // ─── Object Textures ─────────────────────────────────────────

    /** @private */
    _createObjects() {
        this._createPeony('peony-blue', '#6a8ad0', '#8aaaf0');
        this._createPeony('peony-white', '#e0e0e8', '#ffffff');
        this._createPetal();
    }

    /** @private 32×32 peony flower */
    _createPeony(name, baseColor, highlightColor) {
        if (this.scene.textures.exists(name)) return;
        const canvas = this.scene.textures.createCanvas(name, 32, 32);
        const ctx = canvas.context;

        // Stem
        ctx.fillStyle = '#4a8a3a';
        ctx.fillRect(14, 18, 3, 12);

        // Leaves
        ctx.fillStyle = '#5a9a4a';
        ctx.beginPath();
        ctx.ellipse(11, 22, 4, 2, -0.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(21, 24, 4, 2, 0.5, 0, Math.PI * 2);
        ctx.fill();

        // Petals
        const petalAngles = [0, Math.PI * 0.4, Math.PI * 0.8, Math.PI * 1.2, Math.PI * 1.6];
        for (const angle of petalAngles) {
            const px = 16 + Math.cos(angle) * 5;
            const py = 13 + Math.sin(angle) * 5;
            ctx.fillStyle = baseColor;
            ctx.beginPath();
            ctx.ellipse(px, py, 5, 4, angle, 0, Math.PI * 2);
            ctx.fill();
        }

        // Center
        ctx.fillStyle = highlightColor;
        ctx.beginPath();
        ctx.arc(16, 13, 3, 0, Math.PI * 2);
        ctx.fill();

        // Stamen dots
        ctx.fillStyle = '#d0a030';
        ctx.fillRect(15, 12, 1, 1);
        ctx.fillRect(17, 12, 1, 1);
        ctx.fillRect(16, 14, 1, 1);

        canvas.refresh();
    }

    /** @private 8×8 petal particle */
    _createPetal() {
        if (this.scene.textures.exists('petal')) return;
        const canvas = this.scene.textures.createCanvas('petal', 8, 8);
        const ctx = canvas.context;
        ctx.fillStyle = '#f0c0d0';
        ctx.beginPath();
        ctx.ellipse(4, 4, 3, 2, 0.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#f8d8e0';
        ctx.beginPath();
        ctx.ellipse(3, 3, 2, 1, 0.3, 0, Math.PI * 2);
        ctx.fill();
        canvas.refresh();
    }

    // ─── Particle Textures ───────────────────────────────────────

    /** @private */
    _createParticles() {
        this._createFireworks();
        this._createConfetti();
        this._createFirefly();
        this._createStar();
        this._createMusicalNote();
        this._createHeart();
        this._createExclamation();
        this._createBonkStar();
    }

    /** @private 4×4 firework particles (6 colours) */
    _createFireworks() {
        const colors = ['#ff4444', '#44ff44', '#4444ff', '#ffff44', '#ff44ff', '#44ffff'];
        for (let i = 0; i < 6; i++) {
            const name = `firework-${i}`;
            if (this.scene.textures.exists(name)) continue;
            const canvas = this.scene.textures.createCanvas(name, 4, 4);
            const ctx = canvas.context;
            ctx.fillStyle = colors[i];
            ctx.beginPath();
            ctx.arc(2, 2, 2, 0, Math.PI * 2);
            ctx.fill();
            // Bright center
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(1, 1, 2, 2);
            canvas.refresh();
        }
    }

    /** @private 6×4 confetti pieces (7 colours) */
    _createConfetti() {
        const colors = ['#ff3030', '#30ff30', '#3030ff', '#ffff30', '#ff30ff', '#30ffff', '#ff8030'];
        for (let i = 0; i < 7; i++) {
            const name = `confetti-${i}`;
            if (this.scene.textures.exists(name)) continue;
            const canvas = this.scene.textures.createCanvas(name, 6, 4);
            const ctx = canvas.context;
            ctx.fillStyle = colors[i];
            ctx.fillRect(0, 0, 6, 4);
            // Shine
            ctx.fillStyle = 'rgba(255,255,255,0.4)';
            ctx.fillRect(1, 0, 2, 2);
            canvas.refresh();
        }
    }

    /** @private 6×6 firefly glow */
    _createFirefly() {
        if (this.scene.textures.exists('firefly')) return;
        const canvas = this.scene.textures.createCanvas('firefly', 6, 6);
        const ctx = canvas.context;
        const grad = ctx.createRadialGradient(3, 3, 0, 3, 3, 3);
        grad.addColorStop(0, 'rgba(255,255,150,1)');
        grad.addColorStop(0.5, 'rgba(255,255,100,0.5)');
        grad.addColorStop(1, 'rgba(255,255,50,0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 6, 6);
        canvas.refresh();
    }

    /** @private 2×2 tiny star */
    _createStar() {
        if (this.scene.textures.exists('star')) return;
        const canvas = this.scene.textures.createCanvas('star', 2, 2);
        const ctx = canvas.context;
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, 2, 2);
        canvas.refresh();
    }

    /** @private 12×16 musical note */
    _createMusicalNote() {
        if (this.scene.textures.exists('musical-note')) return;
        const canvas = this.scene.textures.createCanvas('musical-note', 12, 16);
        const ctx = canvas.context;

        ctx.fillStyle = '#ffffff';
        // Note head (filled oval)
        ctx.beginPath();
        ctx.ellipse(4, 13, 3, 2, -0.3, 0, Math.PI * 2);
        ctx.fill();
        // Stem
        ctx.fillRect(6, 3, 2, 11);
        // Flag
        ctx.beginPath();
        ctx.moveTo(8, 3);
        ctx.quadraticCurveTo(12, 5, 8, 9);
        ctx.lineTo(8, 7);
        ctx.quadraticCurveTo(10, 5, 8, 3);
        ctx.fill();

        canvas.refresh();
    }

    /** @private 10×10 heart */
    _createHeart() {
        if (this.scene.textures.exists('heart')) return;
        const canvas = this.scene.textures.createCanvas('heart', 10, 10);
        const ctx = canvas.context;
        ctx.fillStyle = '#ff4060';

        // Left bump
        ctx.beginPath();
        ctx.arc(3, 3, 3, 0, Math.PI * 2);
        ctx.fill();
        // Right bump
        ctx.beginPath();
        ctx.arc(7, 3, 3, 0, Math.PI * 2);
        ctx.fill();
        // Bottom triangle
        ctx.beginPath();
        ctx.moveTo(0, 4);
        ctx.lineTo(5, 10);
        ctx.lineTo(10, 4);
        ctx.closePath();
        ctx.fill();

        // Highlight
        ctx.fillStyle = '#ff8090';
        ctx.beginPath();
        ctx.arc(3, 2, 1, 0, Math.PI * 2);
        ctx.fill();

        canvas.refresh();
    }

    /** @private 6×14 exclamation mark */
    _createExclamation() {
        if (this.scene.textures.exists('exclamation')) return;
        const canvas = this.scene.textures.createCanvas('exclamation', 6, 14);
        const ctx = canvas.context;
        ctx.fillStyle = '#ffdd00';
        // Bar
        ctx.fillRect(2, 0, 3, 9);
        // Dot
        ctx.fillRect(2, 11, 3, 3);
        // Outline / shadow
        ctx.fillStyle = 'rgba(0,0,0,0.3)';
        ctx.fillRect(1, 0, 1, 9);
        ctx.fillRect(5, 0, 1, 9);
        ctx.fillRect(1, 11, 1, 3);
        ctx.fillRect(5, 11, 1, 3);
        canvas.refresh();
    }

    /** @private 12×12 bonk star */
    _createBonkStar() {
        if (this.scene.textures.exists('bonk-star')) return;
        const canvas = this.scene.textures.createCanvas('bonk-star', 12, 12);
        const ctx = canvas.context;
        ctx.fillStyle = '#ffff80';

        // 4-pointed star
        ctx.beginPath();
        ctx.moveTo(6, 0);
        ctx.lineTo(8, 4);
        ctx.lineTo(12, 6);
        ctx.lineTo(8, 8);
        ctx.lineTo(6, 12);
        ctx.lineTo(4, 8);
        ctx.lineTo(0, 6);
        ctx.lineTo(4, 4);
        ctx.closePath();
        ctx.fill();

        // White center
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(6, 6, 2, 0, Math.PI * 2);
        ctx.fill();

        canvas.refresh();
    }

    // ─── UI Textures ─────────────────────────────────────────────

    /** @private */
    _createUI() {
        this._createSpeechBubble();
        this._createButton();
        this._createDialogueBox();
    }

    /** @private 120×40 speech bubble */
    _createSpeechBubble() {
        if (this.scene.textures.exists('speech-bubble')) return;
        const canvas = this.scene.textures.createCanvas('speech-bubble', 120, 40);
        const ctx = canvas.context;

        // Rounded rectangle bubble
        const r = 8;
        ctx.fillStyle = 'rgba(255,255,255,0.95)';
        ctx.beginPath();
        ctx.moveTo(r, 0);
        ctx.lineTo(120 - r, 0);
        ctx.quadraticCurveTo(120, 0, 120, r);
        ctx.lineTo(120, 30 - r);
        ctx.quadraticCurveTo(120, 30, 120 - r, 30);
        ctx.lineTo(65, 30);
        ctx.lineTo(60, 40);
        ctx.lineTo(55, 30);
        ctx.lineTo(r, 30);
        ctx.quadraticCurveTo(0, 30, 0, 30 - r);
        ctx.lineTo(0, r);
        ctx.quadraticCurveTo(0, 0, r, 0);
        ctx.closePath();
        ctx.fill();

        // Border
        ctx.strokeStyle = '#aaaacc';
        ctx.lineWidth = 1;
        ctx.stroke();

        canvas.refresh();
    }

    /** @private 200×40 button */
    _createButton() {
        if (this.scene.textures.exists('button')) return;
        const canvas = this.scene.textures.createCanvas('button', 200, 40);
        const ctx = canvas.context;

        // Background gradient
        const grad = ctx.createLinearGradient(0, 0, 0, 40);
        grad.addColorStop(0, '#5a90d0');
        grad.addColorStop(1, '#3a60a0');
        ctx.fillStyle = grad;

        // Rounded rectangle
        const r = 8;
        ctx.beginPath();
        ctx.moveTo(r, 0);
        ctx.lineTo(200 - r, 0);
        ctx.quadraticCurveTo(200, 0, 200, r);
        ctx.lineTo(200, 40 - r);
        ctx.quadraticCurveTo(200, 40, 200 - r, 40);
        ctx.lineTo(r, 40);
        ctx.quadraticCurveTo(0, 40, 0, 40 - r);
        ctx.lineTo(0, r);
        ctx.quadraticCurveTo(0, 0, r, 0);
        ctx.closePath();
        ctx.fill();

        // Highlight top
        ctx.fillStyle = 'rgba(255,255,255,0.15)';
        ctx.fillRect(4, 2, 192, 16);

        // Border
        ctx.strokeStyle = 'rgba(255,255,255,0.3)';
        ctx.lineWidth = 1;
        ctx.stroke();

        canvas.refresh();
    }

    /** @private 340×120 dialogue box */
    _createDialogueBox() {
        if (this.scene.textures.exists('dialogue-box')) return;
        const canvas = this.scene.textures.createCanvas('dialogue-box', 340, 120);
        const ctx = canvas.context;

        // Semi-transparent dark background
        const r = 10;
        ctx.fillStyle = 'rgba(20, 20, 40, 0.92)';
        ctx.beginPath();
        ctx.moveTo(r, 0);
        ctx.lineTo(340 - r, 0);
        ctx.quadraticCurveTo(340, 0, 340, r);
        ctx.lineTo(340, 120 - r);
        ctx.quadraticCurveTo(340, 120, 340 - r, 120);
        ctx.lineTo(r, 120);
        ctx.quadraticCurveTo(0, 120, 0, 120 - r);
        ctx.lineTo(0, r);
        ctx.quadraticCurveTo(0, 0, r, 0);
        ctx.closePath();
        ctx.fill();

        // Border
        ctx.strokeStyle = 'rgba(200, 200, 255, 0.4)';
        ctx.lineWidth = 2;
        ctx.stroke();

        // Inner subtle highlight
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
        ctx.lineWidth = 1;
        ctx.strokeRect(4, 4, 332, 112);

        canvas.refresh();
    }
}
