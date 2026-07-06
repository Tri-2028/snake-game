Settings panel requirement (to implement)

Include in Settings modal/panel:
- Music On/Off
- Sound Effects On/Off
- Difficulty
- Game Speed
- Theme Selection
- Background Selection
- Snake Color
- Grid On/Off
- FPS selector
- Keyboard customization

Storage:
- Persist all settings to localStorage.

Implementation notes:
- Theme selection should set the existing body class: theme-dark/theme-light (or extend to custom themes).
- Background selection should swap CSS variables or add background classes.
- Snake color should set CSS var --snake.
- Grid on/off should toggle canvas grid rendering in script.js.
- FPS selector should adapt tickMs or render loop cadence.
- Keyboard customization should allow remapping controls (direction keys).

