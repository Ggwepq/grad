/* ============================================
   SpriteFactory — Programmatic Placeholder Sprites
   Generates all textures at boot time using
   Phaser's texture generation + CanvasTexture.
   ============================================ */

class SpriteFactory {
    constructor(scene) {
        this.scene = scene;
    }

    generateAll() {
        this.createGrassTile();
        this.createSkyGradient();
        this.createNightSkyGradient();
        this.createStage();
        this.createTree();
        this.createVillagerVariants();
        this.createMayor();
        this.createRecipient();
        this.createCedjuani();
        this.createPeony('peony-blue', '#4a90d9', '#6ab0ff', '#3a70b0');
        this.createPeony('peony-white', '#e8e8e8', '#ffffff', '#c0c0c0');
        this.createPetal();
        this.createFireworkParticle();
        this.createConfetti();
        this.createFirefly();
        this.createStar();
        this.createMusicalNote();
        this.createHeart();
        this.createExclamation();
        this.createBonkStar();
        this.createSpeechBubble();
        this.createButton();
        this.createDialogueBox();
    }

    // ---- Terrain ----

    createGrassTile() {
        const canvas = this.scene.textures.createCanvas('grass-tile', 16, 16);
        const ctx = canvas.getContext();
        // Base green
        ctx.fillStyle = '#5a8c3c';
        ctx.fillRect(0, 0, 16, 16);
        // Variation pixels
        const greens = ['#4e7a34', '#6b9e48', '#5a8c3c', '#78a856'];
        for (let i = 0; i < 20; i++) {
            ctx.fillStyle = greens[Math.floor(Math.random() * greens.length)];
            ctx.fillRect(
                Math.floor(Math.random() * 16),
                Math.floor(Math.random() * 16),
                1, 1
            );
        }
        // Grass blade highlights
        ctx.fillStyle = '#8abe5e';
        for (let i = 0; i < 5; i++) {
            const x = Math.floor(Math.random() * 15);
            const y = Math.floor(Math.random() * 14);
            ctx.fillRect(x, y, 1, 2);
        }
        canvas.refresh();
    }

    createSkyGradient() {
        const canvas = this.scene.textures.createCanvas('sky-gradient', 1, 320);
        const ctx = canvas.getContext();
        const gradient = ctx.createLinearGradient(0, 0, 0, 320);
        gradient.addColorStop(0, '#4a90d9');    // Blue top
        gradient.addColorStop(0.4, '#87CEEB');  // Light blue
        gradient.addColorStop(0.7, '#f4a460');  // Sandy sunset
        gradient.addColorStop(1, '#ee964b');    // Orange bottom
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, 1, 320);
        canvas.refresh();
    }

    createNightSkyGradient() {
        const canvas = this.scene.textures.createCanvas('night-sky', 1, 640);
        const ctx = canvas.getContext();
        const gradient = ctx.createLinearGradient(0, 0, 0, 640);
        gradient.addColorStop(0, '#0a0a2e');
        gradient.addColorStop(0.3, '#1a1a4e');
        gradient.addColorStop(0.6, '#2a2a5e');
        gradient.addColorStop(1, '#1a2a4a');
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, 1, 640);
        canvas.refresh();
    }

    createStage() {
        const canvas = this.scene.textures.createCanvas('stage', 320, 80);
        const ctx = canvas.getContext();
        // Stage top (lighter wood)
        ctx.fillStyle = '#c4944a';
        ctx.fillRect(0, 0, 320, 16);
        // Stage front
        ctx.fillStyle = '#a07040';
        ctx.fillRect(0, 16, 320, 64);
        // Wood grain lines
        ctx.fillStyle = '#8a6030';
        for (let y = 20; y < 80; y += 12) {
            ctx.fillRect(0, y, 320, 1);
        }
        // Vertical planks
        for (let x = 0; x < 320; x += 40) {
            ctx.fillRect(x, 16, 2, 64);
        }
        // Stage edge highlight
        ctx.fillStyle = '#d4a45a';
        ctx.fillRect(0, 0, 320, 2);
        // Banner bunting
        const colors = ['#e74c3c', '#f4d35e', '#4a90d9', '#7eb77f', '#ee964b'];
        for (let i = 0; i < 8; i++) {
            ctx.fillStyle = colors[i % colors.length];
            const bx = 10 + i * 40;
            // Small triangle bunting
            ctx.beginPath();
            ctx.moveTo(bx, 4);
            ctx.lineTo(bx + 12, 4);
            ctx.lineTo(bx + 6, 14);
            ctx.closePath();
            ctx.fill();
        }
        canvas.refresh();
    }

    createTree() {
        const canvas = this.scene.textures.createCanvas('tree', 32, 48);
        const ctx = canvas.getContext();
        // Trunk
        ctx.fillStyle = '#8B6238';
        ctx.fillRect(13, 28, 6, 20);
        // Trunk detail
        ctx.fillStyle = '#7a5530';
        ctx.fillRect(15, 30, 2, 16);
        // Leaves (layered circles)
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

    // ---- Characters ----

    _drawCharacter(name, bodyColor, hairColor, skinColor, extras = {}) {
        const canvas = this.scene.textures.createCanvas(name, 16, 24);
        const ctx = canvas.getContext();

        // Hair
        ctx.fillStyle = hairColor;
        ctx.fillRect(4, 0, 8, 5);
        ctx.fillRect(3, 1, 10, 3);

        // Head / skin
        ctx.fillStyle = skinColor;
        ctx.fillRect(5, 3, 6, 6);

        // Eyes
        ctx.fillStyle = '#2a2a3a';
        ctx.fillRect(6, 5, 2, 2);
        ctx.fillRect(10, 5, 2, 2);
        // Eye whites
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(6, 5, 1, 1);
        ctx.fillRect(10, 5, 1, 1);

        // Mouth
        ctx.fillStyle = '#c06060';
        ctx.fillRect(7, 8, 2, 1);

        // Body
        ctx.fillStyle = bodyColor;
        ctx.fillRect(4, 9, 8, 8);

        // Arms
        ctx.fillStyle = bodyColor;
        ctx.fillRect(2, 10, 2, 6);
        ctx.fillRect(12, 10, 2, 6);

        // Hands
        ctx.fillStyle = skinColor;
        ctx.fillRect(2, 16, 2, 2);
        ctx.fillRect(12, 16, 2, 2);

        // Legs
        ctx.fillStyle = extras.pantColor || '#4a4a6a';
        ctx.fillRect(5, 17, 3, 5);
        ctx.fillRect(9, 17, 3, 5);

        // Shoes
        ctx.fillStyle = '#3a2a1a';
        ctx.fillRect(4, 22, 4, 2);
        ctx.fillRect(9, 22, 4, 2);

        // Extras
        if (extras.hat) {
            ctx.fillStyle = extras.hatColor || '#2a2a3a';
            ctx.fillRect(3, 0, 10, 2);
            ctx.fillRect(5, -2, 6, 3);
        }

        if (extras.gradCap) {
            ctx.fillStyle = '#2a2a3a';
            ctx.fillRect(2, -1, 12, 2);
            ctx.fillRect(5, -3, 6, 3);
            // Tassel
            ctx.fillStyle = '#f4d35e';
            ctx.fillRect(12, -1, 1, 4);
            ctx.fillRect(12, 3, 2, 1);
        }

        canvas.refresh();
    }

    createVillagerVariants() {
        const variants = [
            { body: '#e07050', hair: '#6a3a2a', skin: '#f0c8a0' },
            { body: '#5080c0', hair: '#3a2a1a', skin: '#e8b888' },
            { body: '#70a060', hair: '#8a6a3a', skin: '#f0c8a0' },
            { body: '#c070a0', hair: '#2a2a3a', skin: '#d4a878' },
            { body: '#d0a030', hair: '#5a3a1a', skin: '#f0c8a0' },
            { body: '#8060b0', hair: '#1a1a2a', skin: '#e8b888' },
            { body: '#50a0a0', hair: '#4a3020', skin: '#f0c8a0' },
            { body: '#c08040', hair: '#6a4a2a', skin: '#d4a878' },
        ];
        variants.forEach((v, i) => {
            this._drawCharacter(
                `villager-${i}`,
                v.body, v.hair, v.skin
            );
        });
    }

    createMayor() {
        this._drawCharacter(
            'mayor',
            '#6a3080',    // Purple suit
            '#8a7a6a',    // Gray hair
            '#f0c8a0',    // Skin
            {
                hat: true,
                hatColor: '#6a3080',
                pantColor: '#4a2060'
            }
        );
    }

    createRecipient() {
        this._drawCharacter(
            'recipient',
            '#4a90d9',    // Blue outfit (her favorite color!)
            '#2a1a1a',    // Dark hair
            '#f0c8a0',    // Skin
            {
                gradCap: true,
                pantColor: '#3a3a5a'
            }
        );
    }

    createCedjuani() {
        this._drawCharacter(
            'cedjuani',
            '#e07050',    // Warm red shirt
            '#2a2a2a',    // Dark hair
            '#e8b888',    // Skin
            { pantColor: '#3a4a5a' }
        );
    }

    // ---- Objects ----

    createPeony(name, innerColor, outerColor, darkColor) {
        const canvas = this.scene.textures.createCanvas(name, 32, 32);
        const ctx = canvas.getContext();

        // Outer petals
        ctx.fillStyle = outerColor;
        for (let a = 0; a < 6; a++) {
            const angle = (a / 6) * Math.PI * 2;
            const px = 16 + Math.cos(angle) * 8;
            const py = 16 + Math.sin(angle) * 8;
            ctx.beginPath();
            ctx.arc(px, py, 7, 0, Math.PI * 2);
            ctx.fill();
        }

        // Inner petals
        ctx.fillStyle = innerColor;
        for (let a = 0; a < 5; a++) {
            const angle = (a / 5) * Math.PI * 2 + 0.3;
            const px = 16 + Math.cos(angle) * 5;
            const py = 16 + Math.sin(angle) * 5;
            ctx.beginPath();
            ctx.arc(px, py, 5, 0, Math.PI * 2);
            ctx.fill();
        }

        // Center
        ctx.fillStyle = darkColor;
        ctx.beginPath();
        ctx.arc(16, 16, 4, 0, Math.PI * 2);
        ctx.fill();

        // Center highlight
        ctx.fillStyle = '#f4d35e';
        ctx.beginPath();
        ctx.arc(16, 16, 2, 0, Math.PI * 2);
        ctx.fill();

        canvas.refresh();
    }

    createPetal() {
        const canvas = this.scene.textures.createCanvas('petal', 8, 8);
        const ctx = canvas.getContext();
        ctx.fillStyle = '#6ab0ff';
        ctx.beginPath();
        ctx.ellipse(4, 4, 4, 2, Math.PI / 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#4a90d9';
        ctx.beginPath();
        ctx.ellipse(4, 4, 2, 1, Math.PI / 4, 0, Math.PI * 2);
        ctx.fill();
        canvas.refresh();
    }

    // ---- Particles ----

    createFireworkParticle() {
        const colors = ['#ff6b6b', '#ffd93d', '#6bcb77', '#4d96ff', '#ff922b', '#cc5de8'];
        colors.forEach((color, i) => {
            const canvas = this.scene.textures.createCanvas(`firework-${i}`, 4, 4);
            const ctx = canvas.getContext();
            ctx.fillStyle = color;
            ctx.fillRect(0, 0, 4, 4);
            // Bright center
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(1, 1, 2, 2);
            canvas.refresh();
        });
    }

    createConfetti() {
        const colors = ['#ff6b6b', '#ffd93d', '#6bcb77', '#4d96ff', '#ff922b', '#cc5de8', '#f4d35e'];
        colors.forEach((color, i) => {
            const canvas = this.scene.textures.createCanvas(`confetti-${i}`, 6, 4);
            const ctx = canvas.getContext();
            ctx.fillStyle = color;
            ctx.fillRect(0, 0, 6, 4);
            canvas.refresh();
        });
    }

    createFirefly() {
        const canvas = this.scene.textures.createCanvas('firefly', 6, 6);
        const ctx = canvas.getContext();
        // Outer glow
        ctx.fillStyle = 'rgba(255, 255, 180, 0.3)';
        ctx.beginPath();
        ctx.arc(3, 3, 3, 0, Math.PI * 2);
        ctx.fill();
        // Inner bright
        ctx.fillStyle = '#ffffaa';
        ctx.beginPath();
        ctx.arc(3, 3, 1.5, 0, Math.PI * 2);
        ctx.fill();
        // Core
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(2, 2, 2, 2);
        canvas.refresh();
    }

    createStar() {
        const canvas = this.scene.textures.createCanvas('star', 2, 2);
        const ctx = canvas.getContext();
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, 2, 2);
        canvas.refresh();
    }

    createMusicalNote() {
        const canvas = this.scene.textures.createCanvas('musical-note', 12, 16);
        const ctx = canvas.getContext();
        ctx.fillStyle = '#2a2a3a';
        // Note head
        ctx.beginPath();
        ctx.ellipse(4, 12, 4, 3, 0, 0, Math.PI * 2);
        ctx.fill();
        // Stem
        ctx.fillRect(7, 2, 2, 11);
        // Flag
        ctx.fillRect(9, 2, 3, 2);
        ctx.fillRect(10, 4, 2, 2);
        canvas.refresh();
    }

    createHeart() {
        const canvas = this.scene.textures.createCanvas('heart', 10, 10);
        const ctx = canvas.getContext();
        ctx.fillStyle = '#ff6b6b';
        ctx.beginPath();
        ctx.arc(3, 3, 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(7, 3, 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(0, 4);
        ctx.lineTo(5, 10);
        ctx.lineTo(10, 4);
        ctx.fill();
        canvas.refresh();
    }

    createExclamation() {
        const canvas = this.scene.textures.createCanvas('exclamation', 6, 14);
        const ctx = canvas.getContext();
        ctx.fillStyle = '#f4d35e';
        ctx.fillRect(2, 0, 3, 9);
        ctx.fillRect(2, 11, 3, 3);
        canvas.refresh();
    }

    createBonkStar() {
        const canvas = this.scene.textures.createCanvas('bonk-star', 12, 12);
        const ctx = canvas.getContext();
        ctx.fillStyle = '#ffd93d';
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
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(5, 5, 2, 2);
        canvas.refresh();
    }

    createSpeechBubble() {
        const canvas = this.scene.textures.createCanvas('speech-bubble', 120, 40);
        const ctx = canvas.getContext();
        // Rounded rect
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.roundRect(0, 0, 120, 32, 6);
        ctx.fill();
        // Tail
        ctx.beginPath();
        ctx.moveTo(20, 32);
        ctx.lineTo(30, 40);
        ctx.lineTo(35, 32);
        ctx.fill();
        // Border
        ctx.strokeStyle = '#3a3a5a';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.roundRect(0, 0, 120, 32, 6);
        ctx.stroke();
        canvas.refresh();
    }

    createButton() {
        const canvas = this.scene.textures.createCanvas('button', 200, 40);
        const ctx = canvas.getContext();
        // Shadow
        ctx.fillStyle = '#8a6030';
        ctx.beginPath();
        ctx.roundRect(2, 4, 196, 36, 4);
        ctx.fill();
        // Main button
        ctx.fillStyle = '#c4944a';
        ctx.beginPath();
        ctx.roundRect(0, 0, 196, 36, 4);
        ctx.fill();
        // Highlight
        ctx.fillStyle = '#d4a45a';
        ctx.fillRect(4, 2, 188, 4);
        canvas.refresh();
    }

    createDialogueBox() {
        const canvas = this.scene.textures.createCanvas('dialogue-box', 340, 120);
        const ctx = canvas.getContext();
        // Dark semi-transparent background
        ctx.fillStyle = 'rgba(20, 20, 40, 0.92)';
        ctx.beginPath();
        ctx.roundRect(0, 0, 340, 120, 8);
        ctx.fill();
        // Border
        ctx.strokeStyle = '#f4d35e';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(1, 1, 338, 118, 8);
        ctx.stroke();
        // Inner border
        ctx.strokeStyle = 'rgba(244, 211, 94, 0.3)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.roundRect(4, 4, 332, 112, 6);
        ctx.stroke();
        canvas.refresh();
    }
}
