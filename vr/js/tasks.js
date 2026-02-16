/**
 * Task System
 * Manages interactive tasks (clicking on yellow targets)
 * Measures response latency and accuracy
 */

class TaskSystem {
    constructor() {
        this.tasks = [];
        this.activeTasks = [];
        this.scene = null;
        this.camera = null;
        this.isRunning = false;
        this.scheduleTimeout = null;
        this.currentTask = null;
        this.taskStartTime = null;

        // Task configuration
        this.config = {
            minInterval: 20000, // 20 seconds
            maxInterval: 35000, // 35 seconds
            displayDuration: 5000, // 5 seconds to respond
            targetSize: 0.12
        };

        // Task positions (on or near whiteboard)
        this.taskPositions = [
            { x: -0.8, y: 1.8, z: -2.85 }, // Left top
            { x: 0.8, y: 1.8, z: -2.85 },  // Right top
            { x: -0.5, y: 1.5, z: -2.85 }, // Left middle
            { x: 0.5, y: 1.5, z: -2.85 },  // Right middle
            { x: 0, y: 1.3, z: -2.85 },    // Center bottom
        ];
    }

    /**
     * Initialize the task system
     */
    init() {
        this.scene = document.querySelector('a-scene');
        this.camera = document.querySelector('#camera');

        if (!this.scene || !this.camera) {
            console.error('TaskSystem: Required elements not found');
            return false;
        }

        console.log('TaskSystem initialized');
        return true;
    }

    /**
     * Start the task system
     */
    start() {
        this.isRunning = true;
        this.scheduleNextTask();
        console.log('TaskSystem started');
    }

    /**
     * Stop the task system
     */
    stop() {
        this.isRunning = false;

        if (this.scheduleTimeout) {
            clearTimeout(this.scheduleTimeout);
            this.scheduleTimeout = null;
        }

        // Remove any active task
        if (this.currentTask) {
            this.removeCurrentTask();
        }

        console.log('TaskSystem stopped');
    }

    /**
     * Schedule the next task
     */
    scheduleNextTask() {
        if (!this.isRunning) return;

        // Random interval
        const interval = Math.random() * (this.config.maxInterval - this.config.minInterval) + this.config.minInterval;

        this.scheduleTimeout = setTimeout(() => {
            this.showTask();
            this.scheduleNextTask();
        }, interval);
    }

    /**
     * Show a task (target sphere)
     */
    showTask() {
        // Don't show if there's already an active task
        if (this.currentTask) return;

        // Pick random position
        const pos = this.taskPositions[Math.floor(Math.random() * this.taskPositions.length)];

        // Create task target
        const target = document.createElement('a-sphere');
        target.setAttribute('id', 'current-task-target');
        target.setAttribute('class', 'clickable task-target');
        target.setAttribute('position', `${pos.x} ${pos.y} ${pos.z}`);
        target.setAttribute('radius', this.config.targetSize);
        target.setAttribute('color', '#FFFF00');
        target.setAttribute('metalness', '0.3');

        // Add pulsing animation
        target.setAttribute('animation', {
            property: 'scale',
            from: '1 1 1',
            to: '1.3 1.3 1.3',
            dir: 'alternate',
            loop: true,
            dur: 500,
            easing: 'easeInOutSine'
        });

        // Add click event
        target.addEventListener('click', () => {
            this.handleTaskResponse(true);
        });

        // Add to scene
        this.scene.appendChild(target);
        this.currentTask = target;
        this.taskStartTime = Date.now();

        // Log task presentation
        if (vrLogger) {
            vrLogger.logEvent('task_presented', {
                position: pos,
                timestamp: this.taskStartTime
            });
        }

        // Auto-remove after display duration (counts as miss)
        setTimeout(() => {
            if (this.currentTask === target) {
                this.handleTaskResponse(false);
            }
        }, this.config.displayDuration);
    }

    /**
     * Handle task response
     * @param {boolean} clicked - Whether the user clicked the target
     */
    handleTaskResponse(clicked) {
        if (!this.currentTask) return;

        const responseTime = Date.now();
        const latency = responseTime - this.taskStartTime;

        // Log response
        if (vrLogger) {
            vrLogger.logEvent('task_response', {
                clicked: clicked,
                correct: clicked, // In this case, clicking is always correct
                latency_ms: latency,
                response_timestamp: responseTime
            });
        }

        // Visual feedback
        if (clicked) {
            // Change color to green briefly
            this.currentTask.setAttribute('color', '#00FF00');

            // Show success toast
            showToast('✓ Correcto!', 1500);

            setTimeout(() => {
                this.removeCurrentTask();
            }, 300);
        } else {
            // Missed - fade out
            this.removeCurrentTask();
        }
    }

    /**
     * Remove the current task from scene
     */
    removeCurrentTask() {
        if (this.currentTask && this.currentTask.parentNode) {
            this.currentTask.parentNode.removeChild(this.currentTask);
        }
        this.currentTask = null;
        this.taskStartTime = null;
    }
}

// Global instance
let taskSystem = null;
