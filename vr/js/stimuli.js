/**
 * Stimuli System
 * Controls distractor stimuli (visual, movement)
 * Schedules distractors to appear at random intervals
 */

class DistractorSystem {
    constructor() {
        this.distractors = [];
        this.activeDistractors = [];
        this.scene = null;
        this.isRunning = false;
        this.scheduleTimeout = null;

        // Distractor configuration
        this.config = {
            minInterval: 15000, // 15 seconds
            maxInterval: 30000, // 30 seconds
            displayDuration: 3000, // 3 seconds
            types: ['visual', 'movement']
        };
    }

    /**
     * Initialize the distractor system
     */
    init() {
        this.scene = document.querySelector('a-scene');

        if (!this.scene) {
            console.error('DistractorSystem: Scene not found');
            return false;
        }

        // Create distractor entities
        this.createDistractors();

        console.log('DistractorSystem initialized');
        return true;
    }

    /**
     * Create distractor entities in the scene
     */
    createDistractors() {
        // Visual distractor 1 - Red box (right side)
        const visual1 = document.createElement('a-box');
        visual1.setAttribute('id', 'distractor-visual-1');
        visual1.setAttribute('class', 'distractor');
        visual1.setAttribute('position', '3 1.5 -2.5');
        visual1.setAttribute('scale', '0.3 0.3 0.3');
        visual1.setAttribute('color', '#FF0000');
        visual1.setAttribute('visible', 'false');
        this.scene.appendChild(visual1);
        this.distractors.push({ element: visual1, type: 'visual' });

        // Visual distractor 2 - Green sphere (left side)
        const visual2 = document.createElement('a-sphere');
        visual2.setAttribute('id', 'distractor-visual-2');
        visual2.setAttribute('class', 'distractor');
        visual2.setAttribute('position', '-3 1.8 -2');
        visual2.setAttribute('radius', '0.2');
        visual2.setAttribute('color', '#00FF00');
        visual2.setAttribute('visible', 'false');
        this.scene.appendChild(visual2);
        this.distractors.push({ element: visual2, type: 'visual' });

        // Movement distractor - Blue box that moves
        const movement1 = document.createElement('a-box');
        movement1.setAttribute('id', 'distractor-movement-1');
        movement1.setAttribute('class', 'distractor');
        movement1.setAttribute('position', '2 1.0 -3');
        movement1.setAttribute('scale', '0.25 0.25 0.25');
        movement1.setAttribute('color', '#0088FF');
        movement1.setAttribute('visible', 'false');
        this.scene.appendChild(movement1);
        this.distractors.push({ element: movement1, type: 'movement' });

        console.log(`Created ${this.distractors.length} distractors`);
    }

    /**
     * Start the distractor system
     */
    start() {
        this.isRunning = true;
        this.scheduleNextDistractor();
        console.log('DistractorSystem started');
    }

    /**
     * Stop the distractor system
     */
    stop() {
        this.isRunning = false;

        if (this.scheduleTimeout) {
            clearTimeout(this.scheduleTimeout);
            this.scheduleTimeout = null;
        }

        // Hide all distractors
        this.distractors.forEach(d => {
            d.element.setAttribute('visible', 'false');
        });

        console.log('DistractorSystem stopped');
    }

    /**
     * Schedule the next distractor to appear
     */
    scheduleNextDistractor() {
        if (!this.isRunning) return;

        // Random interval between min and max
        const interval = Math.random() * (this.config.maxInterval - this.config.minInterval) + this.config.minInterval;

        this.scheduleTimeout = setTimeout(() => {
            this.showRandomDistractor();
            this.scheduleNextDistractor();
        }, interval);
    }

    /**
     * Show a random distractor
     */
    showRandomDistractor() {
        // Pick a random distractor
        const randomIndex = Math.floor(Math.random() * this.distractors.length);
        const distractor = this.distractors[randomIndex];

        // Show the distractor
        distractor.element.setAttribute('visible', 'true');

        // Log event
        if (vrLogger) {
            vrLogger.logEvent('distractor_appeared', {
                distractor_id: distractor.element.id,
                distractor_type: distractor.type,
                position: distractor.element.getAttribute('position')
            });
        }

        // Add movement animation for movement type
        if (distractor.type === 'movement') {
            const currentPos = distractor.element.getAttribute('position');
            const targetX = currentPos.x + (Math.random() > 0.5 ? 1 : -1);

            distractor.element.setAttribute('animation', {
                property: 'position',
                to: `${targetX} ${currentPos.y} ${currentPos.z}`,
                dur: this.config.displayDuration,
                easing: 'linear'
            });
        }

        // Hide after duration
        setTimeout(() => {
            distractor.element.setAttribute('visible', 'false');
            distractor.element.removeAttribute('animation');

            if (vrLogger) {
                vrLogger.logEvent('distractor_disappeared', {
                    distractor_id: distractor.element.id
                });
            }
        }, this.config.displayDuration);
    }
}

// Global instance
let distractorSystem = null;
