TODO: complete settings panel implementation

1) Update Settings modal body in script.js (renderSettings)
   - Add UI controls for:
     - Music On/Off
     - Sound Effects On/Off
     - Difficulty (select)
     - Game Speed (slider or select; affects tickMs)
     - Theme Selection (select)
     - Background Selection (select; affects body gradient style/vars)
     - Snake Color (color input)
     - Grid On/Off (toggle)
     - FPS selector (select; affects requestAnimationFrame cadence / optional throttle)
     - Keyboard customization (remap direction keys)
   - Add Save + Close buttons (or auto-save on change)

2) Implement settings storage/load
   - localStorage key: snakeSettings
   - default settings

3) Wire settings into gameplay + visuals
   - theme: set body classes and persist
   - background: update CSS vars / classes
   - snake color: set CSS var --snake
   - grid on/off: toggle grid drawing in draw()
   - difficulty + game speed: adjust tickMs / updateDifficulty behavior
   - fps: adjust draw/loop throttle (render cadence)
   - keyboard remap: replace onKeyDown mapping using settings

4) Update header theme-toggle to reflect theme selection too

5) Manual test
   - Open Settings panel, change settings, verify persistence after reload
   - Verify grid toggle and snake color immediately
   - Verify keyboard remap works

