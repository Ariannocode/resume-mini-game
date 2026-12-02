---
name: pixel-arcade-ui
description: >-
  Guides pixel-art UI design, RTL/LTR bilingual CSS, sprite matrices, and the
  60fps Packet Hero Canvas game loop. Use when building or updating frontend
  styles, pixel sprites, game mechanics, or responsive layouts.
---

# Pixel Arcade UI & Packet Hero Skill

## 1. Visual Design Tokens
- **Palette (Cyber Rack Default)**:
  - Void: `#0D1117`, Panel: `#161E2E`, Inset Screen: `#090D14`
  - Pixel Borders: `#2E3D59` (outer), `#4B638E` (highlight bevel)
  - Text: `#EBF1F8` (primary), `#8D9DB6` (muted)
  - Accents: `#2EE6D6` (cyan/packets), `#34D399` (healthy/200 OK), `#FFB020` (amber/boss/admin), `#FF4D6D` (bugs/threats/damage)
- **Themes**: Support `data-theme="cyber" | "retro-gb" | "paper-crt"` via CSS custom properties only.
- **Pixel Craft**:
  - Use `border-radius: 0` with stepped pixel `box-shadow` corners (`0 -2px 0 0 ...`, `4px 4px 0 0 ...`).
  - Disable anti-aliasing on canvases (`ctx.imageSmoothingEnabled = false`).
  - Use logical CSS properties (`padding-inline`, `margin-inline`, `inset-inline-start`) so `dir="rtl"` and `dir="ltr"` mirror seamlessly.

## 2. Packet Hero / Server Guard Mechanics
- **Entities & Sprites (16x16 Offscreen Pre-rendered)**:
  - Player: Pixel Server Turret (`#2EE6D6` chassis + blinking status LED + shield aura).
  - Threats (Shoot to score): `SQLi` (crimson worm), `DDoS Bot` (swarm drone), `Zero-Day` (armored skull/glitch, 2 HP), Boss `Friday Deploy` (appears every 250 pts / Wave 3+, multi-HP bar + bursts).
  - Healthy Traffic (Catch or let pass safely; shooting deducts 1 life or breaks combo!): `PR Merged` (emerald checkmark badge), `200 OK` (green packet), `Coffee` (`☕` power-up: temporary rapid-fire + shield restore).
- **Controls**:
  - Desktop: `ArrowLeft`/`ArrowRight` or `A`/`D` + mouse/pointer horizontal drag inside Canvas.
  - Mobile (`320px+`): Direct finger drag on Canvas (`touch-action: none`) AND optional on-screen pixel `<` / `>` hold buttons below Canvas.
  - Firing: Automatic pulse laser while playing (toggleable manual burst via `Space` or tap).
- **Performance**:
  - Clamp `dt = Math.min((now - last) / 1000, 0.05)`.
  - Cap active particles at 40; pool or splice cleanly without heavy allocations.
  - Respect `prefers-reduced-motion` by reducing screen-shake intensity.
