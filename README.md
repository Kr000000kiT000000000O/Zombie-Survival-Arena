# Zombie Survival Arena (FSM)

A browser game built with **HTML5 Canvas** and **JavaScript**.  
You survive waves of enemies controlled by a **Finite State Machine (FSM)**.

## Play
Open `index.html` (or deploy the `/game` folder with GitHub Pages).

## Controls
- Move: **WASD** or **Arrow keys**
- Sprint: **Shift**
- Shoot: **Left click**
- Shockwave: **Right click** (cooldown)
- Pause: **ESC**
- Mute: **M**
- Start / Restart: **Enter** (also click from menu)

## Implemented Events (10+)
- `load` (page load initializes module)
- `requestAnimationFrame` (game loop)
- `setInterval` (timed score tick)
- `keydown`, `keyup` (movement, pause, mute)
- `click` (shoot / start)
- `mousemove` (aim)
- `mousedown`, `mouseup` (mouse state)
- `contextmenu` (right-click shockwave)
- `wheel` (zoom control effect)
- `resize` (responsive canvas)
- `focus`, `blur` (auto-pause on blur)
- `visibilitychange` (auto-pause when tab hidden)
- Custom events: `gameStart`, `gameOver`, `levelUp`, `gameStateChange`, `pauseToggle`

## FSM (Enemy AI)
Enemies are controlled by a reusable FSM class.

### States
- **IDLE**: short wait after spawn  
- **PATROL**: wander to random patrol points  
- **CHASE**: move toward the player when close  
- **ATTACK**: damage the player when in range  
- **FLEE**: run away when low health  
- **DEAD**: removed and adds score  

### Transition Table
| Current State | Condition | Next State | Action |
|---|---|---|---|
| IDLE | idle timer ends | PATROL | choose patrol point |
| PATROL | playerDistance < 120 | CHASE | target player |
| CHASE | playerDistance < 42 | ATTACK | start attack cooldown loop |
| CHASE | playerDistance > 220 | PATROL | resume patrol |
| ATTACK | playerDistance > 55 | CHASE | close the distance |
| ANY | health < 25 | FLEE | run away for 1–2s |
| FLEE | flee timer ends | PATROL | resume patrol |
| ANY | health <= 0 | DEAD | dispatch `enemyDead` event |

### Diagram
See **fsm-diagram.png**.

## Tech
- HTML5 Canvas
- JavaScript (ES6 modules/classes)
- WebAudio for sound effects (mute supported)

## Notes
To get a screenshot/GIF: run the game and capture the canvas while playing.
