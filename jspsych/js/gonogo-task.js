/**
 * Go/No-Go Task - Reusable Logic
 * Measures response inhibition and executive control
 * 
 * This module creates a jsPsych timeline for the Go/No-Go task
 */

/**
 * Generate Go/No-Go stimuli
 * @param {number} nGo - Number of Go trials (default: 45)
 * @param {number} nNoGo - Number of No-Go trials (default: 15)
 * @returns {Array} Array of trial objects
 */
function generateGoNoGoStimuli(nGo = 45, nNoGo = 15) {
    const stimuli = [];

    // Generate Go trials
    for (let i = 0; i < nGo; i++) {
        stimuli.push({
            type: 'go',
            color: '#0066FF', // Blue
            correct_response: ' ' // Spacebar
        });
    }

    // Generate No-Go trials
    for (let i = 0; i < nNoGo; i++) {
        stimuli.push({
            type: 'nogo',
            color: '#FF8C00', // Orange
            correct_response: null // No response expected
        });
    }

    // Shuffle stimuli
    return jsPsych.randomization.shuffle(stimuli);
}

/**
 * Create Go/No-Go task timeline
 * @param {string} phase - 'pre' or 'post'
 * @param {string} participantId - Participant identifier
 * @returns {Array} jsPsych timeline
 */
function createGoNoGoTimeline(phase, participantId) {
    const timeline = [];

    // Instructions
    const instructions = {
        type: jsPsychHtmlKeyboardResponse,
        stimulus: `
            <div style="max-width: 800px; margin: 0 auto; text-align: left; padding: 30px;">
                <h1 style="color: #667eea; text-align: center;">Test Go/No-Go ${phase === 'pre' ? '(Pre-Test)' : '(Post-Test)'}</h1>
                <div style="background: #f8f9fa; padding: 20px; border-radius: 10px; margin: 20px 0;">
                    <h3>Instrucciones:</h3>
                    <p style="font-size: 1.1em; line-height: 1.6;">
                        Verás círculos de colores aparecer en la pantalla.<br>
                        Debes responder <strong>solo cuando veas un círculo AZUL</strong>.
                    </p>
                    
                    <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0;">
                        <div style="display: flex; justify-content: space-around; align-items: center;">
                            <div style="text-align: center;">
                                <div style="width: 100px; height: 100px; border-radius: 50%; background: #0066FF; margin: 0 auto 10px;"></div>
                                <strong style="font-size: 1.2em; color: #0066FF;">AZUL (Go)</strong><br>
                                <span style="background: #667eea; color: white; padding: 8px 20px; border-radius: 5px; display: inline-block; margin-top: 10px; font-family: monospace;">
                                    Presiona ESPACIO
                                </span>
                            </div>
                            
                            <div style="text-align: center;">
                                <div style="width: 100px; height: 100px; border-radius: 50%; background: #FF8C00; margin: 0 auto 10px;"></div>
                                <strong style="font-size: 1.2em; color: #FF8C00;">NARANJA (No-Go)</strong><br>
                                <span style="background: #95a5a6; color: white; padding: 8px 20px; border-radius: 5px; display: inline-block; margin-top: 10px;">
                                    NO presiones nada
                                </span>
                            </div>
                        </div>
                    </div>
                    
                    <h4>Consejos:</h4>
                    <ul style="font-size: 1.05em;">
                        <li>Mantén tu dedo sobre la tecla ESPACIO, listo para responder</li>
                        <li>Responde <strong>lo más rápido posible</strong> cuando veas AZUL</li>
                        <li>Es crucial que <strong>NO presiones</strong> cuando veas NARANJA</li>
                    </ul>
                    
                    <p style="margin-top: 15px; color: #666;">
                        ⏱️ Total: 60 intentos (~2.5 minutos)
                    </p>
                </div>
                
                <p style="text-align: center; font-size: 1.1em; margin-top: 30px;">
                    <strong>Presiona ESPACIO cuando estés listo para comenzar</strong>
                </p>
            </div>
        `,
        choices: [' '],
        post_trial_gap: 1000
    };
    timeline.push(instructions);

    // Practice trials (optional, 6 trials)
    const practiceStimuli = generateGoNoGoStimuli(4, 2);

    const practiceFeedback = {
        type: jsPsychHtmlKeyboardResponse,
        stimulus: `
            <div style="text-align: center; padding: 30px;">
                <h2 style="color: #667eea;">Práctica</h2>
                <p style="font-size: 1.2em;">Primero haremos 6 intentos de práctica con retroalimentación.</p>
                <p style="color: #666; margin-top: 20px;">Presiona ESPACIO para comenzar</p>
            </div>
        `,
        choices: [' '],
        post_trial_gap: 500
    };
    timeline.push(practiceFeedback);

    // Practice trial
    const practiceTrial = {
        type: jsPsychHtmlKeyboardResponse,
        stimulus: function () {
            const stim = jsPsych.timelineVariable('stimulus');
            return `
                <div style="display: flex; align-items: center; justify-content: center; height: 400px;">
                    <div style="width: 150px; height: 150px; border-radius: 50%; background: ${stim.color};"></div>
                </div>
            `;
        },
        choices: [' '],
        trial_duration: 1000,
        data: {
            task: 'gonogo',
            phase: 'practice',
            trial_type: jsPsych.timelineVariable('type'),
            correct_response: jsPsych.timelineVariable('correct_response')
        },
        on_finish: function (data) {
            if (data.trial_type === 'go') {
                data.correct = data.response === ' ';
            } else {
                data.correct = data.response === null;
            }
        },
        post_trial_gap: 0
    };

    const practiceFeedbackStim = {
        type: jsPsychHtmlKeyboardResponse,
        stimulus: function () {
            const lastTrial = jsPsych.data.get().last(1).values()[0];
            const correct = lastTrial.correct;
            const type = lastTrial.trial_type;

            let message = '';
            let color = '';

            if (type === 'go' && correct) {
                message = '✅ Correcto! Presionaste ESPACIO';
                color = '#28a745';
            } else if (type === 'go' && !correct) {
                message = '❌ Debiste presionar ESPACIO (Go)';
                color = '#dc3545';
            } else if (type === 'nogo' && correct) {
                message = '✅ Correcto! No presionaste nada';
                color = '#28a745';
            } else {
                message = '❌ No debiste presionar (No-Go)';
                color = '#dc3545';
            }

            return `
                <div style="text-align: center; padding: 20px;">
                    <p style="font-size: 32px; color: ${color}; font-weight: bold;">
                        ${message}
                    </p>
                </div>
            `;
        },
        choices: "NO_KEYS",
        trial_duration: 800,
        post_trial_gap: 200
    };

    const practiceProcedure = {
        timeline: [practiceTrial, practiceFeedbackStim],
        timeline_variables: practiceStimuli.map(s => ({ stimulus: s, type: s.type, correct_response: s.correct_response }))
    };
    timeline.push(practiceProcedure);

    // Start main task
    const startMain = {
        type: jsPsychHtmlKeyboardResponse,
        stimulus: `
            <div style="text-align: center; padding: 30px;">
                <h2 style="color: #667eea;">Excelente!</h2>
                <p style="font-size: 1.2em;">Ahora comenzaremos el test real.</p>
                <p style="color: #666;">No habrá retroalimentación en cada intento.</p>
                <p style="margin-top: 20px; font-size: 1.1em;">
                    <strong>Presiona ESPACIO cuando estés listo</strong>
                </p>
            </div>
        `,
        choices: [' '],
        post_trial_gap: 500
    };
    timeline.push(startMain);

    // Generate main stimuli
    const stimuli = generateGoNoGoStimuli(45, 15);

    // Fixation cross
    const fixation = {
        type: jsPsychHtmlKeyboardResponse,
        stimulus: '<div style="font-size: 60px;">+</div>',
        choices: "NO_KEYS",
        trial_duration: 500,
        post_trial_gap: 0
    };

    // Main trial
    const mainTrial = {
        type: jsPsychHtmlKeyboardResponse,
        stimulus: function () {
            const stim = jsPsych.timelineVariable('stimulus');
            return `
                <div style="display: flex; align-items: center; justify-content: center; height: 400px;">
                    <div style="width: 150px; height: 150px; border-radius: 50%; background: ${stim.color};"></div>
                </div>
            `;
        },
        choices: [' '],
        trial_duration: 1000,
        data: {
            task: 'gonogo',
            phase: phase,
            participant_id: participantId,
            trial_type: jsPsych.timelineVariable('type'),
            correct_response: jsPsych.timelineVariable('correct_response')
        },
        on_finish: function (data) {
            if (data.trial_type === 'go') {
                data.correct = data.response === ' ';
                data.omission = data.response === null;
                data.false_alarm = false;
            } else {
                data.correct = data.response === null;
                data.false_alarm = data.response === ' ';
                data.omission = false;
            }
            data.timestamp = new Date().toISOString();
        },
        post_trial_gap: function () {
            // Random inter-trial interval between 800-1200ms
            return Math.random() * 400 + 800;
        }
    };

    // Main procedure
    const mainProcedure = {
        timeline: [fixation, mainTrial],
        timeline_variables: stimuli.map(s => ({ stimulus: s, type: s.type, correct_response: s.correct_response })),
        randomize_order: false // Already shuffled
    };
    timeline.push(mainProcedure);

    // End screen
    const endScreen = {
        type: jsPsychHtmlKeyboardResponse,
        stimulus: function () {
            const trials = jsPsych.data.get().filter({ task: 'gonogo', phase: phase });
            const go_trials = trials.filter({ trial_type: 'go' });
            const nogo_trials = trials.filter({ trial_type: 'nogo' });

            const correct_trials = trials.filter({ correct: true });
            const accuracy = Math.round(correct_trials.count() / trials.count() * 100);

            const go_correct = go_trials.filter({ correct: true });
            const avg_rt_go = go_correct.count() > 0 ? Math.round(go_correct.select('rt').mean()) : 'N/A';
            const rt_variability = go_correct.count() > 0 ? Math.round(go_correct.select('rt').sd()) : 'N/A';

            const false_alarms = nogo_trials.filter({ false_alarm: true }).count();
            const omissions = go_trials.filter({ omission: true }).count();

            return `
                <div style="max-width: 700px; margin: 0 auto; text-align: center; padding: 40px;">
                    <h1 style="color: #28a745;">✅ Test Completado</h1>
                    
                    <div style="background: #f8f9fa; padding: 30px; border-radius: 15px; margin: 30px 0; text-align: left;">
                        <h2 style="text-align: center; margin-bottom: 20px;">Tus Resultados:</h2>
                        
                        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin: 20px 0;">
                            <div style="background: white; padding: 20px; border-radius: 10px; text-align: center;">
                                <p style="font-size: 40px; margin: 10px 0; color: #667eea; font-weight: bold;">
                                    ${accuracy}%
                                </p>
                                <p style="color: #666;">Precisión Total</p>
                            </div>
                            
                            <div style="background: white; padding: 20px; border-radius: 10px; text-align: center;">
                                <p style="font-size: 40px; margin: 10px 0; color: #764ba2; font-weight: bold;">
                                    ${avg_rt_go}
                                </p>
                                <p style="color: #666;">RT Promedio (ms)</p>
                            </div>
                            
                            <div style="background: white; padding: 20px; border-radius: 10px; text-align: center;">
                                <p style="font-size: 40px; margin: 10px 0; color: #e74c3c; font-weight: bold;">
                                    ${false_alarms}
                                </p>
                                <p style="color: #666;">Falsas Alarmas</p>
                            </div>
                            
                            <div style="background: white; padding: 20px; border-radius: 10px; text-align: center;">
                                <p style="font-size: 40px; margin: 10px 0; color: #f39c12; font-weight: bold;">
                                    ${omissions}
                                </p>
                                <p style="color: #666;">Omisiones</p>
                            </div>
                        </div>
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
        on_finish: function () {
            downloadGoNoGoData(phase, participantId);
        }
    };
    timeline.push(endScreen);

    return timeline;
}

/**
 * Download Go/No-Go data as CSV
 * @param {string} phase - 'pre' or 'post'
 * @param {string} participantId - Participant identifier
 */
function downloadGoNoGoData(phase, participantId) {
    const trials = jsPsych.data.get().filter({ task: 'gonogo', phase: phase });

    // Calculate summary metrics
    const go_trials = trials.filter({ trial_type: 'go' });
    const nogo_trials = trials.filter({ trial_type: 'nogo' });

    const go_correct = go_trials.filter({ correct: true });
    const rt_mean_go = go_correct.select('rt').mean();
    const rt_variability = go_correct.select('rt').sd();

    const false_alarms = nogo_trials.filter({ false_alarm: true }).count();
    const omissions = go_trials.filter({ omission: true }).count();

    // Trial-by-trial data
    const csv = trials.csv();

    // Summary data
    const summary = `
SUMMARY METRICS - Go/No-Go ${phase.toUpperCase()}
Participant ID: ${participantId}
RT Mean (Go trials): ${rt_mean_go.toFixed(2)} ms
RT Variability (SD): ${rt_variability.toFixed(2)} ms
False Alarms (responded on No-Go): ${false_alarms}
Omissions (no response on Go): ${omissions}

TRIAL DATA:
${csv}
    `.trim();

    // Download
    const blob = new Blob([summary], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `gonogo_${phase}_${participantId}_${Date.now()}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
}
