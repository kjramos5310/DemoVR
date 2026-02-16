/**
 * Stroop Task - Reusable Logic
 * Measures inhibitory control and selective attention
 * 
 * This module creates a jsPsych timeline for the Stroop task
 */

// Color mappings
const COLORS = {
    ROJO: '#FF0000',
    AZUL: '#0000FF',
    VERDE: '#00FF00',
    AMARILLO: '#FFD700'
};

const COLOR_KEYS = {
    '1': 'ROJO',
    '2': 'AZUL',
    '3': 'VERDE',
    '4': 'AMARILLO'
};

/**
 * Generate Stroop stimuli
 * @param {number} nCongruent - Number of congruent trials
 * @param {number} nIncongruent - Number of incongruent trials
 * @returns {Array} Array of trial objects
 */
function generateStroopStimuli(nCongruent = 20, nIncongruent = 20) {
    const stimuli = [];
    const colorNames = Object.keys(COLORS);
    
    // Generate congruent trials (word matches color)
    for (let i = 0; i < nCongruent; i++) {
        const color = colorNames[i % colorNames.length];
        stimuli.push({
            word: color,
            color: color,
            condition: 'congruent',
            correct_key: Object.keys(COLOR_KEYS).find(key => COLOR_KEYS[key] === color)
        });
    }
    
    // Generate incongruent trials (word doesn't match color)
    for (let i = 0; i < nIncongruent; i++) {
        const wordIndex = i % colorNames.length;
        const colorIndex = (i + 1) % colorNames.length; // Ensure mismatch
        const word = colorNames[wordIndex];
        const color = colorNames[colorIndex];
        
        stimuli.push({
            word: word,
            color: color,
            condition: 'incongruent',
            correct_key: Object.keys(COLOR_KEYS).find(key => COLOR_KEYS[key] === color)
        });
    }
    
    // Shuffle stimuli
    return jsPsych.randomization.shuffle(stimuli);
}

/**
 * Create Stroop task timeline
 * @param {string} phase - 'pre' or 'post'
 * @param {string} participantId - Participant identifier
 * @returns {Array} jsPsych timeline
 */
function createStroopTimeline(phase, participantId) {
    const timeline = [];
    
    // Instructions
    const instructions = {
        type: jsPsychHtmlKeyboardResponse,
        stimulus: `
            <div style="max-width: 800px; margin: 0 auto; text-align: left; padding: 30px;">
                <h1 style="color: #667eea; text-align: center;">Test de Stroop ${phase === 'pre' ? '(Pre-Test)' : '(Post-Test)'}</h1>
                <div style="background: #f8f9fa; padding: 20px; border-radius: 10px; margin: 20px 0;">
                    <h3>Instrucciones:</h3>
                    <p style="font-size: 1.1em; line-height: 1.6;">
                        Verás palabras de colores en la pantalla.<br>
                        Tu tarea es <strong>identificar el COLOR de la tinta</strong>, NO leer la palabra.
                    </p>
                    
                    <div style="background: white; padding: 15px; border-radius: 8px; margin: 15px 0; border-left: 4px solid #667eea;">
                        <strong>Teclas de respuesta:</strong><br>
                        <span style="font-family: monospace; font-size: 1.1em;">
                            1 = ROJO &nbsp;|&nbsp; 2 = AZUL &nbsp;|&nbsp; 3 = VERDE &nbsp;|&nbsp; 4 = AMARILLO
                        </span>
                    </div>
                    
                    <h4>Ejemplos:</h4>
                    <ul style="font-size: 1.05em;">
                        <li>Si ves <span style="color: #FF0000; font-weight: bold;">AZUL</span> → presiona <strong>1</strong> (ROJO)</li>
                        <li>Si ves <span style="color: #0000FF; font-weight: bold;">ROJO</span> → presiona <strong>2</strong> (AZUL)</li>
                    </ul>
                    
                    <p style="margin-top: 15px; color: #666;">
                        ⏱️ Responde lo más <strong>rápido</strong> posible sin cometer errores<br>
                        📊 Total: 40 intentos (~2.5 minutos)
                    </p>
                </div>
                
                <p style="text-align: center; font-size: 1.1em; margin-top: 30px;">
                    <strong>Presiona ESPACIO cuando estés listo para comenzar</strong>
                </p>
            </div>
        `,
        choices: [' '],
        post_trial_gap: 500
    };
    timeline.push(instructions);
    
    // Generate stimuli
    const stimuli = generateStroopStimuli(20, 20);
    
    // Fixation cross
    const fixation = {
        type: jsPsychHtmlKeyboardResponse,
        stimulus: '<div style="font-size: 60px;">+</div>',
        choices: "NO_KEYS",
        trial_duration: 500,
        post_trial_gap: 0
    };
    
    // Stroop trial
    const stroopTrial = {
        type: jsPsychHtmlKeyboardResponse,
        stimulus: function() {
            const stim = jsPsych.timelineVariable('stimulus');
            return `
                <div style="font-size: 72px; font-weight: bold; color: ${COLORS[stim.color]};">
                    ${stim.word}
                </div>
            `;
        },
        choices: ['1', '2', '3', '4'],
        data: {
            task: 'stroop',
            phase: phase,
            participant_id: participantId,
            condition: jsPsych.timelineVariable('condition'),
            stimulus_word: jsPsych.timelineVariable('word'),
            stimulus_color: jsPsych.timelineVariable('color'),
            correct_response: jsPsych.timelineVariable('correct_key')
        },
        on_finish: function(data) {
            data.correct = data.response === data.correct_response;
            data.timestamp = new Date().toISOString();
        },
        post_trial_gap: 250
    };
    
    // Main trials (with fixation)
    const mainProcedure = {
        timeline: [fixation, stroopTrial],
        timeline_variables: stimuli.map(s => ({ stimulus: s, condition: s.condition, word: s.word, color: s.color, correct_key: s.correct_key })),
        randomize_order: false // Already shuffled
    };
    timeline.push(mainProcedure);
    
    // End screen
    const endScreen = {
        type: jsPsychHtmlKeyboardResponse,
        stimulus: function() {
            const trials = jsPsych.data.get().filter({task: 'stroop'});
            const correct_trials = trials.filter({correct: true});
            const accuracy = Math.round(correct_trials.count() / trials.count() * 100);
            const avg_rt = Math.round(correct_trials.select('rt').mean());
            
            return `
                <div style="max-width: 600px; margin: 0 auto; text-align: center; padding: 40px;">
                    <h1 style="color: #28a745;">✅ Test Completado</h1>
                    
                    <div style="background: #f8f9fa; padding: 30px; border-radius: 15px; margin: 30px 0;">
                        <h2>Tus Resultados:</h2>
                        <p style="font-size: 48px; margin: 20px 0; color: #667eea; font-weight: bold;">
                            ${accuracy}%
                        </p>
                        <p style="font-size: 1.2em; color: #666;">
                            Precisión
                        </p>
                        <p style="font-size: 32px; margin: 20px 0; color: #764ba2; font-weight: bold;">
                            ${avg_rt} ms
                        </p>
                        <p style="font-size: 1.2em; color: #666;">
                            Tiempo de Reacción Promedio
                        </p>
                    </div>
                    
                    <p style="font-size: 1.1em; margin: 20px 0;">
                        Tus datos se descargarán automáticamente.
                    </p>
                    
                    <p style="color: #666;">
                        Presiona ESPACIO para finalizar
                    </p>
                </div>
            `;
        },
        choices: [' '],
        on_finish: function() {
            downloadStroopData(phase, participantId);
        }
    };
    timeline.push(endScreen);
    
    return timeline;
}

/**
 * Download Stroop data as CSV
 * @param {string} phase - 'pre' or 'post'
 * @param {string} participantId - Participant identifier
 */
function downloadStroopData(phase, participantId) {
    const trials = jsPsych.data.get().filter({task: 'stroop'});
    
    // Calculate summary metrics
    const congruent_trials = trials.filter({condition: 'congruent', correct: true});
    const incongruent_trials = trials.filter({condition: 'incongruent', correct: true});
    
    const rt_mean = trials.filter({correct: true}).select('rt').mean();
    const rt_sd = trials.filter({correct: true}).select('rt').sd();
    const errors_total = trials.filter({correct: false}).count();
    const stroop_effect = incongruent_trials.select('rt').mean() - congruent_trials.select('rt').mean();
    
    // Trial-by-trial data
    const csv = trials.csv();
    
    // Summary data
    const summary = `
SUMMARY METRICS - Stroop ${phase.toUpperCase()}
Participant ID: ${participantId}
RT Mean: ${rt_mean.toFixed(2)} ms
RT SD: ${rt_sd.toFixed(2)} ms
Errors Total: ${errors_total}
Stroop Effect (Incongruent RT - Congruent RT): ${stroop_effect.toFixed(2)} ms

TRIAL DATA:
${csv}
    `.trim();
    
    // Download
    const blob = new Blob([summary], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `stroop_${phase}_${participantId}_${Date.now()}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
}
