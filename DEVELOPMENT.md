# Development Notes

This file contains technical notes for developers working on this project.

## Project Structure

All files are organized following a modular approach:
- `/jspsych/` - Cognitive tests (Stroop, Go/No-Go)
- `/vr/` - VR experience files
- `/data/` - Documentation for generated data

## Local Development

To run locally for testing:

```bash
# Option 1: Python
python -m http.server 8000

# Option 2: Node.js
npx http-server -p 8000

# Option 3: PHP
php -S localhost:8000
```

Then navigate to `http://localhost:8000`

## Customization

### jsPsych Tests
- **Stroop trials**: Edit `nCongruent` and `nIncongruent` in `jspsych/js/stroop-task.js` function `generateStroopStimuli()`
- **Go/No-Go trials**: Edit `nGo` and `nNoGo` in `jspsych/js/gonogo-task.js` function `generateGoNoGoStimuli()`

### VR Experience
- **Logging rate**: Edit `this.loggingRate` in `vr/js/logging.js` (default: 100ms)
- **Distractor frequency**: Edit `minInterval` and `maxInterval` in `vr/js/stimuli.js`
- **Task frequency**: Edit `minInterval` and `maxInterval` in `vr/js/tasks.js`
- **Experience duration**: Edit `experienceDuration` in `vr/experience.html` (default: 12 min)

### Scene Modifications
All scene elements are in `vr/experience.html` within the `<a-scene>` tag. You can:
- Change whiteboard position: Edit `#whiteboard` entity
- Add more content: Add new `<a-text>` entities to `#whiteboard-content`
- Modify classroom: Adjust wall positions, add furniture, etc.

## Performance Optimization

### For Quest 2
The scene is already optimized, but if you add more elements:

1. **Use simple geometries**: Prefer primitives (box, sphere, plane) over complex models
2. **Limit entities**: Keep total entities under 100
3. **Avoid real-time shadows**: Current setup uses baked lighting
4. **Texture compression**: Use compressed textures if adding images
5. **Reduce logging rate**: If experiencing lag, increase from 100ms to 200ms

### Testing Performance
Enable A-Frame stats in VR:
- Look for the stats panel in top-left corner
- Target: 72 FPS minimum on Quest 2
- If FPS drops below 60, reduce scene complexity

## Troubleshooting

### CSV Downloads Not Working
- Check browser permissions for downloads
- On Quest 2, files save to `/sdcard/Download` (access via USB or Files app)

### VR Mode Not Entering
- Ensure using HTTPS (GitHub Pages is HTTPS by default)
- Verify WebXR support in browser (Oculus Browser recommended)
- Check browser console for errors

### Participant ID Not Persisting
- Verify localStorage is enabled (not in incognito mode)
- Check browser console for localStorage errors
- As fallback, manually pass ID via URL: `?participant=P123ABC`

### Logging Not Working
- Open browser console (F12) and check for errors
- Verify all JS modules loaded successfully (check Network tab)
- Ensure `vrLogger.init()` returns true

## Known Limitations

1. **No Server-Side Storage**: All data is client-side, downloaded as CSV
2. **WebXR Only**: Requires WebXR-compatible browser (Oculus Browser, Chrome with flags)
3. **Single Session**: No resume capability - must complete in one session
4. **Manual Data Collection**: Researcher must collect CSV files from participants

## Future Enhancements

Potential improvements for future versions:

- [ ] Firebase/Supabase integration for automatic data upload
- [ ] Eye tracking support (if Quest 2 Pro or Quest 3)
- [ ] Adaptive difficulty based on performance
- [ ] Audio distractors (spatial audio)
- [ ] Multiple classroom environments
- [ ] Real-time data visualization dashboard
- [ ] Automated analysis reports

## Testing Checklist

Before deploying:

- [ ] Test all jsPsych tests on desktop
- [ ] Test VR experience on Quest 2
- [ ] Verify CSV downloads work on both devices
- [ ] Check participant ID persistence
- [ ] Validate all links in index.html
- [ ] Test complete flow: Pre → VR → Post
- [ ] Verify instructions.html is accurate
- [ ] Check README.md for broken links

## Contact

For technical questions about this implementation, refer to the main README.md or contact the project maintainer.

---

**Last Updated:** 2026-02-15
