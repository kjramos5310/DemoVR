# 🧠 Sistema VR - Análisis de Atención en Entornos de Aprendizaje

Sistema interactivo de realidad virtual basado en principios de neurociencia cognitiva para analizar la atención en entornos de aprendizaje.

**Tesis de Pregrado** - Ingeniería en Tecnologías de la Información  
**Universidad ESPE** - Ecuador

---

## 📋 Descripción del Proyecto

Este sistema combina pruebas cognitivas estandarizadas (jsPsych) con una experiencia inmersiva de realidad virtual (A-Frame/WebXR) para medir y analizar diferentes aspectos de la atención en contextos educativos.

### Arquitectura del Sistema

```
PRE-TEST (jsPsych)  →  EXPERIENCIA VR (A-Frame)  →  POST-TEST (jsPsych)
    ↓                           ↓                          ↓
Atención Base          Logging en Tiempo Real        Cambios Post-VR
```

---

## 🎯 Objetivos

1. **Medir atención base** mediante tests cognitivos (Stroop, Go/No-Go)
2. **Analizar comportamiento atencional** durante experiencia VR educativa
3. **Comparar métricas** pre y post intervención VR
4. **Generar datos objetivos** para análisis estadístico

---

## 🛠️ Stack Tecnológico

| Componente | Tecnología | Versión |
|------------|-----------|---------|
| Tests Cognitivos | jsPsych | 7.3.4 |
| Experiencia VR | A-Frame | 1.4.2 |
| API VR | WebXR Device API | — |
| Logging | Vanilla JavaScript | ES6+ |
| Hosting | GitHub Pages | — |
| Dispositivo | Meta Quest 2 | — |

**Sin dependencias de servidor** - Todo el sistema corre client-side en el navegador.

---

## 📁 Estructura del Proyecto

```
tesisvr/
├── index.html              # Navegación principal + gestión de participant_id
├── instructions.html       # Instrucciones completas del experimento
├── jspsych/
│   ├── stroop-pre.html     # Test Stroop pre-intervención
│   ├── stroop-post.html    # Test Stroop post-intervención
│   ├── gonogo-pre.html     # Test Go/No-Go pre-intervención
│   ├── gonogo-post.html    # Test Go/No-Go post-intervención
│   └── js/
│       ├── stroop-task.js  # Lógica Stroop reutilizable
│       └── gonogo-task.js  # Lógica Go/No-Go reutilizable
├── vr/
│   ├── experience.html     # Escena A-Frame principal
│   ├── js/
│   │   ├── logging.js      # Sistema de logging a CSV
│   │   ├── stimuli.js      # Control de distractores
│   │   ├── tasks.js        # Tareas de respuesta (targets)
│   │   └── utils.js        # Utilidades (timestamps, CSV export)
│   └── assets/             # Assets VR (texturas, modelos)
├── data/
│   └── README.md           # Documentación de datos generados
└── README.md               # Este archivo
```

---

## 🚀 Instalación y Deploy

### Opción 1: GitHub Pages (Recomendado)

1. **Crea un repositorio en GitHub:**
   ```bash
   git init
   git add .
   git commit -m "Initial commit - VR Attention System"
   git branch -M main
   git remote add origin https://github.com/TU-USUARIO/tesisvr.git
   git push -u origin main
   ```

2. **Activa GitHub Pages:**
   - Ve a `Settings` → `Pages`
   - En `Source`, selecciona la rama `main`
   - Guarda los cambios

3. **Accede al sistema:**
   ```
   https://TU-USUARIO.github.io/tesisvr/
   ```

### Opción 2: Servidor Local (Testing)

```bash
# Python 3
python -m http.server 8000

# Node.js con http-server
npx http-server -p 8000

# Acceder en:
# http://localhost:8000
```

---

## 🎮 Uso del Sistema

### Para Participantes

1. **Accede a la URL** del experimento en tu navegador
2. **Anota tu Participant ID** que se genera automáticamente
3. **Completa las 3 fases:**
   - **Fase 1:** Pre-Test en PC/Laptop (5 min)
   - **Fase 2:** Experiencia VR en Meta Quest 2 (15 min)
   - **Fase 3:** Post-Test en PC/Laptop (5 min)
4. **Descarga los archivos CSV** al finalizar cada fase
5. **Entrega todos los CSVs** al investigador

[Ver instrucciones detalladas](instructions.html)

### Para Investigadores

**Configuración del experimento:**
- Los parámetros de los tests están en `jspsych/js/stroop-task.js` y `gonogo-task.js`
- Los distractores VR se configuran en `vr/js/stimuli.js`
- El intervalo de logging está en `vr/js/logging.js` (default: 100ms)

**Análisis de datos:**
- Todos los CSVs incluyen el `participant_id` para vincular datos
- Ver `data/README.md` para la descripción de cada columna
- Ejemplos de análisis en Python/R disponibles en `/docs` (próximamente)

---

## 📊 Métricas Capturadas

### Pre/Post Tests (jsPsych)

**Test de Stroop:**
- `RT_media`: Tiempo de reacción promedio (ms)
- `RT_sd`: Desviación estándar del RT
- `errores_total`: Número de errores
- `efecto_stroop`: RT_incongruente - RT_congruente

**Test Go/No-Go:**
- `RT_media_go`: RT promedio en trials Go
- `falsas_alarmas`: Respuestas en No-Go trials
- `omisiones`: No respuestas en Go trials
- `variabilidad_RT`: Desviación estándar

### Experiencia VR (Logging)

- `tiempo_en_pizarra`: Segundos mirando la zona de interés
- `num_distracciones`: Número de veces que miró fuera
- `latencia_respuesta`: ms desde estímulo hasta respuesta
- `varianza_cabeza`: Estabilidad del head tracking
- `tasa_aciertos`: Respuestas correctas / total

---

## 🔧 Requisitos del Sistema

### Para Desarrollo
- Navegador moderno (Chrome, Firefox, Edge)
- Editor de código (VS Code recomendado)
- Git para control de versiones

### Para Ejecución

**Fase 1 y 3 (Pre/Post Tests):**
- PC o Laptop
- Navegador moderno con JavaScript habilitado
- Conexión a internet (para CDNs de jsPsych)

**Fase 2 (Experiencia VR):**
- **Meta Quest 2** (firmware actualizado)
- **Oculus Browser** (pre-instalado en Quest 2)
- Conexión WiFi estable
- Espacio seguro de 2m × 2m mínimo

---

## 🐛 Troubleshooting

### El botón "Enter VR" no aparece en el Quest 2
- Verifica que estés usando **Oculus Browser**, no Chrome u otro
- Asegúrate de que la URL es HTTPS (GitHub Pages es HTTPS por defecto)
- Recarga la página y acepta permisos de VR si los solicita

### Los CSVs no se descargan
- Verifica que las descargas estén permitidas en el navegador
- En Quest 2, los archivos se guardan en `Files` → `Downloads`
- Transfiérelos a PC usando cable USB o app de Meta

### La experiencia VR va lenta (FPS bajo)
- Cierra otras apps en el Quest 2
- Verifica que no haya demasiados distractores activos simultáneamente
- Ajusta el intervalo de logging en `vr/js/logging.js` (aumenta de 100ms a 200ms)

### El participant_id no se mantiene entre fases
- Asegúrate de NO usar modo incógnito/privado
- Verifica que localStorage esté habilitado
- Como alternativa, copia manualmente el ID y úsalo en cada fase

---

## 📚 Documentación Adicional

- **jsPsych:** https://www.jspsych.org/7.3/
- **A-Frame:** https://aframe.io/docs/1.4.0/
- **WebXR Device API:** https://www.w3.org/TR/webxr/
- **Meta Quest 2 Development:** https://developer.oculus.com/

---

## 📄 Licencia

Este proyecto es parte de una tesis de pregrado de la Universidad ESPE, Ecuador.

**Uso académico permitido** con atribución apropiada.

---

## 👤 Autor

**Tesis de Pregrado**  
Ingeniería en Tecnologías de la Información  
Universidad ESPE - Ecuador  
Año 2026

---

## 🙏 Agradecimientos

- Universidad ESPE por el préstamo del Meta Quest 2
- Comunidad de jsPsych por la excelente documentación
- Equipo de A-Frame por el framework WebVR
