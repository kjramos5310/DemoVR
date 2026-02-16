/**
 * Logging System
 * Captures head-gaze tracking, zone-of-interest detection, and interaction metrics
 * Logs data every 100ms and exports to CSV at the end of the experience
 */

class VRLogger {
    constructor(participantId) {
        this.participantId = participantId;
        this.logData = [];
        this.startTime = Date.now();
        this.loggingInterval = null;
        this.loggingRate = 100; // ms

        // Metrics
        this.timeInWhiteboardZone = 0;
        this.distractionCount = 0;
        this.currentFocus = 'none';
        this.previousFocus = 'none';

        // References to scene elements (set after scene loads)
        this.camera = null;
        this.whiteboard = null;
        this.scene = null;
    }

    /**
     * Initialize logger with scene references
     */
    init() {
        this.scene = document.querySelector('a-scene');
        this.camera = document.querySelector('#camera');
        this.whiteboard = document.querySelector('#whiteboard');

        if (!this.scene || !this.camera || !this.whiteboard) {
            console.error('VRLogger: Required elements not found');
            return false;
        }

        console.log('VRLogger initialized');
        return true;
    }

    /**
     * Start logging
     */
    start() {
        if (!this.camera) {
            console.error('VRLogger not initialized');
            return;
        }

        console.log(`VRLogger started (logging every ${this.loggingRate}ms)`);
        this.startTime = Date.now();

        this.loggingInterval = setInterval(() => {
            this.logFrame();
        }, this.loggingRate);
    }

    /**
     * Stop logging
     */
    stop() {
        if (this.loggingInterval) {
            clearInterval(this.loggingInterval);
            this.loggingInterval = null;
            console.log('VRLogger stopped');
        }
    }

    /**
     * Log a single frame of data
     */
    logFrame() {
        const cameraObj = this.camera.object3D;

        // Get camera position
        const position = new THREE.Vector3();
        cameraObj.getWorldPosition(position);

        // Get camera rotation (Euler angles)
        const rotation = new THREE.Euler();
        rotation.setFromQuaternion(cameraObj.quaternion);

        // Check if looking at whiteboard
        const lookingAtWhiteboard = isLookingAt(this.camera, this.whiteboard, 20);

        // Determine current focus
        this.previousFocus = this.currentFocus;
        if (lookingAtWhiteboard) {
            this.currentFocus = 'whiteboard';
            this.timeInWhiteboardZone += this.loggingRate / 1000; // Convert to seconds
        } else {
            // Check if looking at distractors
            const distractors = document.querySelectorAll('.distractor');
            let lookingAtDistractor = false;

            distractors.forEach(distractor => {
                if (distractor.getAttribute('visible') && isLookingAt(this.camera, distractor, 15)) {
                    lookingAtDistractor = true;
                }
            });

            this.currentFocus = lookingAtDistractor ? 'distractor' : 'other';
        }

        // Count distraction if focus changed from whiteboard to elsewhere
        if (this.previousFocus === 'whiteboard' && this.currentFocus !== 'whiteboard') {
            this.distractionCount++;
        }

        // Create log entry
        const logEntry = {
            participant_id: this.participantId,
            timestamp: generateTimestamp(),
            elapsed_time_ms: Date.now() - this.startTime,
            camera_pos_x: position.x.toFixed(3),
            camera_pos_y: position.y.toFixed(3),
            camera_pos_z: position.z.toFixed(3),
            camera_rot_x: THREE.MathUtils.radToDeg(rotation.x).toFixed(2),
            camera_rot_y: THREE.MathUtils.radToDeg(rotation.y).toFixed(2),
            camera_rot_z: THREE.MathUtils.radToDeg(rotation.z).toFixed(2),
            looking_at_whiteboard: lookingAtWhiteboard ? 1 : 0,
            current_focus: this.currentFocus,
            time_in_whiteboard_zone_sec: this.timeInWhiteboardZone.toFixed(2),
            distraction_count: this.distractionCount,
            event_type: 'gaze',
            event_data: ''
        };

        this.logData.push(logEntry);
    }

    /**
     * Log a custom event (e.g., task response, distractor appearance)
     * @param {string} eventType - Type of event
     * @param {Object} eventData - Event data
     */
    logEvent(eventType, eventData = {}) {
        const cameraObj = this.camera.object3D;

        const position = new THREE.Vector3();
        cameraObj.getWorldPosition(position);

        const rotation = new THREE.Euler();
        rotation.setFromQuaternion(cameraObj.quaternion);

        const logEntry = {
            participant_id: this.participantId,
            timestamp: generateTimestamp(),
            elapsed_time_ms: Date.now() - this.startTime,
            camera_pos_x: position.x.toFixed(3),
            camera_pos_y: position.y.toFixed(3),
            camera_pos_z: position.z.toFixed(3),
            camera_rot_x: THREE.MathUtils.radToDeg(rotation.x).toFixed(2),
            camera_rot_y: THREE.MathUtils.radToDeg(rotation.y).toFixed(2),
            camera_rot_z: THREE.MathUtils.radToDeg(rotation.z).toFixed(2),
            looking_at_whiteboard: isLookingAt(this.camera, this.whiteboard, 20) ? 1 : 0,
            current_focus: this.currentFocus,
            time_in_whiteboard_zone_sec: this.timeInWhiteboardZone.toFixed(2),
            distraction_count: this.distractionCount,
            event_type: eventType,
            event_data: JSON.stringify(eventData)
        };

        this.logData.push(logEntry);
    }

    /**
     * Get summary statistics
     * @returns {Object} Summary metrics
     */
    getSummary() {
        const totalDuration = (Date.now() - this.startTime) / 1000; // seconds
        const percentInZone = (this.timeInWhiteboardZone / totalDuration) * 100;

        // Calculate head movement variance (simplified)
        const rotations = this.logData
            .filter(entry => entry.event_type === 'gaze')
            .map(entry => parseFloat(entry.camera_rot_y));

        const meanRotation = rotations.reduce((a, b) => a + b, 0) / rotations.length;
        const variance = rotations.reduce((sum, r) => sum + Math.pow(r - meanRotation, 2), 0) / rotations.length;

        // Get task response metrics
        const taskEvents = this.logData.filter(entry => entry.event_type === 'task_response');
        const correctResponses = taskEvents.filter(entry => {
            const data = JSON.parse(entry.event_data);
            return data.correct;
        }).length;

        const taskAccuracy = taskEvents.length > 0 ? (correctResponses / taskEvents.length) * 100 : 0;

        return {
            total_duration_sec: totalDuration.toFixed(2),
            time_in_whiteboard_zone_sec: this.timeInWhiteboardZone.toFixed(2),
            percent_time_in_zone: percentInZone.toFixed(2),
            distraction_count: this.distractionCount,
            head_rotation_variance: variance.toFixed(2),
            task_total: taskEvents.length,
            task_correct: correctResponses,
            task_accuracy_percent: taskAccuracy.toFixed(2),
            total_log_entries: this.logData.length
        };
    }

    /**
     * Export data to CSV and download
     */
    exportToCSV() {
        const summary = this.getSummary();

        // Create summary section
        const summaryLines = [
            'VR EXPERIENCE SUMMARY METRICS',
            `Participant ID: ${this.participantId}`,
            `Total Duration: ${summary.total_duration_sec} seconds`,
            `Time Looking at Whiteboard: ${summary.time_in_whiteboard_zone_sec} seconds (${summary.percent_time_in_zone}%)`,
            `Distraction Count: ${summary.distraction_count}`,
            `Head Rotation Variance: ${summary.head_rotation_variance}`,
            `Tasks Completed: ${summary.task_correct}/${summary.task_total} (${summary.task_accuracy_percent}%)`,
            `Total Log Entries: ${summary.total_log_entries}`,
            '',
            'DETAILED LOG DATA:',
            ''
        ];

        // Convert log data to CSV
        const csvData = arrayToCSV(this.logData);

        // Combine summary and data
        const fullCSV = summaryLines.join('\n') + csvData;

        // Download
        const filename = `vr_logging_${this.participantId}_${Date.now()}.csv`;
        downloadCSV(fullCSV, filename);

        console.log('VRLogger: Data exported to', filename);
    }
}

// Global logger instance (initialized in experience.html)
let vrLogger = null;
