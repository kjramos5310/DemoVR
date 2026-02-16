/**
 * Utilities Module
 * Helper functions for participant management, timestamps, and CSV export
 */

/**
 * Get participant ID from URL params or localStorage
 * @returns {string} Participant ID
 */
function getParticipantId() {
    const urlParams = new URLSearchParams(window.location.search);
    let participantId = urlParams.get('participant');

    if (!participantId) {
        participantId = localStorage.getItem('vr_participant_id');
    }

    if (!participantId) {
        // Generate new ID if none exists
        const timestamp = Date.now().toString(36);
        const random = Math.random().toString(36).substring(2, 6);
        participantId = `P${timestamp}${random}`.toUpperCase();
        localStorage.setItem('vr_participant_id', participantId);
    }

    return participantId;
}

/**
 * Generate ISO 8601 timestamp with milliseconds
 * @returns {string} Timestamp string
 */
function generateTimestamp() {
    return new Date().toISOString();
}

/**
 * Convert array of objects to CSV string
 * @param {Array} data - Array of objects
 * @returns {string} CSV string
 */
function arrayToCSV(data) {
    if (data.length === 0) return '';

    // Get headers from first object
    const headers = Object.keys(data[0]);

    // Create CSV rows
    const rows = data.map(obj => {
        return headers.map(header => {
            const value = obj[header];
            // Handle values with commas or quotes
            if (typeof value === 'string' && (value.includes(',') || value.includes('"'))) {
                return `"${value.replace(/"/g, '""')}"`;
            }
            return value === null || value === undefined ? '' : value;
        }).join(',');
    });

    // Combine headers and rows
    return [headers.join(','), ...rows].join('\n');
}

/**
 * Download data as CSV file
 * @param {string} csvContent - CSV content string
 * @param {string} filename - Filename for download
 */
function downloadCSV(csvContent, filename) {
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
}

/**
 * Raycast from origin in direction to check intersection with targets
 * @param {THREE.Vector3} origin - Ray origin
 * @param {THREE.Vector3} direction - Ray direction (normalized)
 * @param {Array} targets - Array of THREE.Object3D to check
 * @returns {Object|null} Intersection object or null
 */
function rayCast(origin, direction, targets) {
    const raycaster = new THREE.Raycaster(origin, direction.normalize());
    const intersects = raycaster.intersectObjects(targets, true);

    return intersects.length > 0 ? intersects[0] : null;
}

/**
 * Check if camera is looking at a specific object
 * @param {HTMLElement} camera - A-Frame camera element
 * @param {HTMLElement} target - A-Frame target element
 * @param {number} threshold - Angle threshold in degrees (default: 15)
 * @returns {boolean} True if looking at target
 */
function isLookingAt(camera, target, threshold = 15) {
    const cameraEl = camera.object3D;
    const targetEl = target.object3D;

    // Get camera world position and direction
    const cameraPos = new THREE.Vector3();
    cameraEl.getWorldPosition(cameraPos);

    const cameraDir = new THREE.Vector3(0, 0, -1);
    cameraDir.applyQuaternion(cameraEl.quaternion);

    // Get target world position
    const targetPos = new THREE.Vector3();
    targetEl.getWorldPosition(targetPos);

    // Calculate direction to target
    const dirToTarget = new THREE.Vector3();
    dirToTarget.subVectors(targetPos, cameraPos).normalize();

    // Calculate angle between camera direction and direction to target
    const angle = THREE.MathUtils.radToDeg(cameraDir.angleTo(dirToTarget));

    return angle < threshold;
}

/**
 * Calculate distance between two A-Frame entities
 * @param {HTMLElement} entity1 - First entity
 * @param {HTMLElement} entity2 - Second entity
 * @returns {number} Distance in meters
 */
function getDistance(entity1, entity2) {
    const pos1 = new THREE.Vector3();
    const pos2 = new THREE.Vector3();

    entity1.object3D.getWorldPosition(pos1);
    entity2.object3D.getWorldPosition(pos2);

    return pos1.distanceTo(pos2);
}

/**
 * Format duration in milliseconds to MM:SS
 * @param {number} ms - Duration in milliseconds
 * @returns {string} Formatted time string
 */
function formatDuration(ms) {
    const totalSeconds = Math.floor(ms / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
}

/**
 * Generate random position within bounds
 * @param {Object} bounds - {x: {min, max}, y: {min, max}, z: {min, max}}
 * @returns {Object} {x, y, z} position
 */
function randomPosition(bounds) {
    return {
        x: Math.random() * (bounds.x.max - bounds.x.min) + bounds.x.min,
        y: Math.random() * (bounds.y.max - bounds.y.min) + bounds.y.min,
        z: Math.random() * (bounds.z.max - bounds.z.min) + bounds.z.min
    };
}

/**
 * Show toast notification in VR
 * @param {string} message - Message to display
 * @param {number} duration - Duration in ms (default: 3000)
 */
function showToast(message, duration = 3000) {
    const scene = document.querySelector('a-scene');
    const camera = document.querySelector('#camera');

    if (!scene || !camera) return;

    // Create toast entity
    const toast = document.createElement('a-entity');
    toast.setAttribute('position', '0 -0.3 -1');
    toast.setAttribute('text', {
        value: message,
        align: 'center',
        width: 2,
        color: '#ffffff',
        shader: 'msdf',
        font: 'https://cdn.aframe.io/fonts/Roboto-msdf.json'
    });
    toast.setAttribute('geometry', {
        primitive: 'plane',
        width: 1.5,
        height: 0.3
    });
    toast.setAttribute('material', {
        color: '#000000',
        opacity: 0.8
    });

    camera.appendChild(toast);

    // Remove after duration
    setTimeout(() => {
        if (toast.parentNode) {
            toast.parentNode.removeChild(toast);
        }
    }, duration);
}
