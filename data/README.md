# 📊 Datos Generados - Descripción

Esta carpeta contiene información sobre los archivos CSV generados por el sistema VR de análisis de atención.

## Archivos Generados por Participante

Cada participante generará **5 archivos CSV** durante el experimento completo:

### 1. Pre-Test: Stroop
**Nombre:** `stroop_pre_[PARTICIPANT_ID]_[TIMESTAMP].csv`

**Contenido:**
- Métricas resumen:
  - `RT Mean`: Tiempo de reacción promedio (ms)
  - `RT SD`: Desviación estándar del RT
  - `Errors Total`: Número total de errores
  - `Stroop Effect`: Diferencia de RT entre incongruente y congruente

- Datos por ensayo:
  - `participant_id`: ID del participante
  - `trial`: Número de ensayo (0-39)
  - `condition`: "congruent" o "incongruent"
  - `stimulus_word`: Palabra mostrada
  - `stimulus_color`: Color de la tinta
  - `response`: Tecla presionada por el participante
  - `correct`: true/false
  - `rt`: Tiempo de reacción en milisegundos
  - `timestamp`: ISO 8601 timestamp

### 2. Pre-Test: Go/No-Go
**Nombre:** `gonogo_pre_[PARTICIPANT_ID]_[TIMESTAMP].csv`

**Contenido:**
- Métricas resumen:
  - `RT Mean (Go trials)`: Tiempo de reacción en ensayos Go
  - `RT Variability (SD)`: Desviación estándar
  - `False Alarms`: Respuestas incorrectas en No-Go
  - `Omissions`: No respuestas en Go

- Datos por ensayo:
  - `participant_id`: ID del participante
  - `trial`: Número de ensayo (0-59)
  - `trial_type`: "go" o "nogo"
  - `response`: " " (espacio) o null
  - `correct`: true/false
  - `rt`: Tiempo de reacción (null para No-Go)
  - `omission`: true si no respondió en Go
  - `false_alarm`: true si respondió en No-Go
  - `timestamp`: ISO 8601 timestamp

### 3. Experiencia VR
**Nombre:** `vr_logging_[PARTICIPANT_ID]_[TIMESTAMP].csv`

**Contenido:**
- Métricas resumen:
  - `Total Duration`: Duración total en segundos
  - `Time Looking at Whiteboard`: Tiempo mirando zona de interés
  - `Percent Time in Zone`: Porcentaje de tiempo en zona
  - `Distraction Count`: Número de distracciones
  - `Head Rotation Variance`: Varianza del movimiento de cabeza
  - `Tasks Completed`: Tareas correctas/total
  - `Task Accuracy`: Porcentaje de precisión

- Datos detallados (logging cada 100ms):
  - `participant_id`: ID del participante
  - `timestamp`: ISO 8601 timestamp
  - `elapsed_time_ms`: Tiempo transcurrido desde inicio
  - `camera_pos_x/y/z`: Posición de la cámara (m)
  - `camera_rot_x/y/z`: Rotación de la cámara (grados)
  - `looking_at_whiteboard`: 1 o 0
  - `current_focus`: "whiteboard", "distractor", "other"
  - `time_in_whiteboard_zone_sec`: Tiempo acumulado en zona
  - `distraction_count`: Contador de distracciones
  - `event_type`: "gaze", "task_presented", "task_response", "distractor_appeared", "distractor_disappeared"
  - `event_data`: JSON con datos del evento

### 4. Post-Test: Stroop
**Nombre:** `stroop_post_[PARTICIPANT_ID]_[TIMESTAMP].csv`

**Formato idéntico al Pre-Test Stroop**

### 5. Post-Test: Go/No-Go
**Nombre:** `gonogo_post_[PARTICIPANT_ID]_[TIMESTAMP].csv`

**Formato idéntico al Pre-Test Go/No-Go**

---

## Análisis de Datos

### Importar Datos en Python

```python
import pandas as pd

# Cargar datos
participant_id = 'P1234ABC'

# Pre-Test
stroop_pre = pd.read_csv(f'stroop_pre_{participant_id}.csv', skiprows=7)  # Skip summary rows
gonogo_pre = pd.read_csv(f'gonogo_pre_{participant_id}.csv', skiprows=6)

# VR
vr_data = pd.read_csv(f'vr_logging_{participant_id}.csv', skiprows=10)

# Post-Test
stroop_post = pd.read_csv(f'stroop_post_{participant_id}.csv', skiprows=7)
gonogo_post = pd.read_csv(f'gonogo_post_{participant_id}.csv', skiprows=6)

# Análisis básico
print("Pre-Test Stroop RT mean:", stroop_pre[stroop_pre['correct']]['rt'].mean())
print("Post-Test Stroop RT mean:", stroop_post[stroop_post['correct']]['rt'].mean())
print("VR time in zone:", vr_data['time_in_whiteboard_zone_sec'].max())
```

### Importar Datos en R

```r
library(tidyverse)

# Cargar datos
participant_id <- 'P1234ABC'

# Pre-Test
stroop_pre <- read_csv(paste0('stroop_pre_', participant_id, '.csv'), skip = 7)
gonogo_pre <- read_csv(paste0('gonogo_pre_', participant_id, '.csv'), skip = 6)

# VR
vr_data <- read_csv(paste0('vr_logging_', participant_id, '.csv'), skip = 10)

# Post-Test
stroop_post <- read_csv(paste0('stroop_post_', participant_id, '.csv'), skip = 7)
gonogo_post <- read_csv(paste0('gonogo_post_', participant_id, '.csv'), skip = 6)

# Análisis básico
mean_rt_pre <- mean(stroop_pre[stroop_pre$correct,]$rt, na.rm = TRUE)
mean_rt_post <- mean(stroop_post[stroop_post$correct,]$rt, na.rm = TRUE)

cat("RT improvement:", mean_rt_pre - mean_rt_post, "ms\n")
```

---

## Métricas Clave

### Atención Selectiva
- **Efecto Stroop**: Diferencia de RT entre condiciones incongruentes y congruentes
- **Variabilidad RT**: Desviación estándar del tiempo de reacción

### Control Ejecutivo
- **Falsas Alarmas**: Respuestas en ensayos No-Go (menor es mejor)
- **Omisiones**: No respuestas en ensayos Go (menor es mejor)

### Atención en VR
- **Tiempo en Zona**: Porcentaje de tiempo mirando la pizarra
- **Frecuencia de Distracción**: Número de veces que miró fuera de la zona
- **Latencia de Respuesta**: Tiempo para responder a targets
- **Precisión en Tareas**: Porcentaje de targets clickeados correctamente

---

## Análisis Sugeridos

### 1. Comparación Pre-Post
Comparar métricas de atención antes y después de la experiencia VR:
- Efecto Stroop (RT incongruente - RT congruente)
- RT promedio en Go trials
- Tasa de errores

### 2. Correlaciones VR
Analizar relación entre métricas VR y cambios pre-post:
- ¿Mayor tiempo en pizarra correlaciona con mejor atención post-VR?
- ¿Menor frecuencia de distracción predice mejor control inhibitorio?

### 3. Análisis Temporal
Estudiar cambios durante la experiencia VR:
- ¿Disminuye el tiempo en zona con el tiempo?
- ¿Aumenta la latencia de respuesta por fatiga?

---

## Notas Importantes

### Privacidad
- Los participant_id son anónimos
- No incluir información personal identificable en los análisis

### Formato de Datos
- Todos los timestamps están en UTC (ISO 8601)
- Todos los tiempos de reacción están en milisegundos
- Posiciones VR están en metros (eje Y es altura)
- Rotaciones VR están en grados

### Valores Faltantes
- `rt` será `null` en trials No-Go donde no se esperaba respuesta
- `event_data` estará vacío para eventos tipo "gaze"

---

**Para más información sobre el experimento, consulta el README.md principal.**
