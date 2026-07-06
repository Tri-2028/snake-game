# TODO_REFACTOR.md — Polish to production-ready

## Plan approval gate
- [x] Confirm refactor approach (single file reorganize)


## Step 1 — Correctness & robustness
- [ ] Reorder initialization so applyVisualSettings/applyTheme never reference symbols before they exist
- [ ] Fix Settings reset button code referencing undefined variables / fragile event listener cleanup
- [ ] Add guarded localStorage JSON parsing/writing helpers
- [ ] Ensure game loop/draw never throws if canvas/context/settings are missing

## Step 2 — Performance
- [ ] Cache computed styles used in draw() outside the render loop
- [ ] Optimize spawnFood occupancy tracking to reduce allocations
- [ ] Respect prefers-reduced-motion for stats animations and loading motion

## Step 3 — Accessibility
- [ ] Add focus management for overlays/panels (restore last focused element)
- [ ] Implement Escape behavior consistently for panel/overlays
- [ ] Ensure dialog semantics and aria-hidden consistency

## Step 4 — Visual consistency & animations
- [ ] Unify overlay/card animation behavior and reduced-motion fallbacks
- [ ] Ensure score bump animation honors reduced motion

## Step 5 — Code quality + removing duplication
- [ ] Extract helpers: clamp, safeJsonParse, storageGet/Set, open/close panel, overlay mode setter
- [ ] Reduce inline duplication (setAchievements/setAchievementFlag/maybeAward)
- [ ] Prefer modern JS style (const/let, structured constants, avoid re-decl)

## Step 6 — Folder structure (if modularizing)
- [ ] Create src/ with ui/game/settings/stats/utils modules
- [ ] Update index.html script loading

## Step 7 — Balancing + feel
- [ ] Tune scoring/growth/speed curve so difficulty feels consistent
- [ ] Ensure food spawn distribution and queue-turn behavior feels fair

## Step 8 — Error handling + loading polish
- [ ] Make loading screen actually cover initialization steps
- [ ] Add friendly error overlay if init fails

## Step 9 — Testing checklist
- [ ] Desktop keyboard: Start/Pause/Resume/Restart/Settings/Statistics/Exit
- [ ] Keyboard remap: verify onKeyDown uses remapped keys
- [ ] Mobile: joystick drag, swipe, arrow buttons; no scroll during gameplay

