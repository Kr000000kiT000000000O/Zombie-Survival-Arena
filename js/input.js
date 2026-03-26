// Input + events module
export class Input {
  constructor(canvas) {
    this.canvas = canvas;
    this.keys = new Set();
    this.mouse = { x: 0, y: 0, down: false, rightDown: false, wheelDelta: 0 };
    this._bind();
  }

  _bind() {
    // Keyboard events (keydown, keyup)
    window.addEventListener("keydown", (e) => {
      this.keys.add(e.key.toLowerCase());
      // Prevent page scrolling with arrows/space
      if (["arrowup","arrowdown","arrowleft","arrowright"," "].includes(e.key.toLowerCase())) e.preventDefault();
    }, { passive: false });

    window.addEventListener("keyup", (e) => {
      this.keys.delete(e.key.toLowerCase());
    });

    // Mouse events (mousemove, mousedown, mouseup, click)
    this.canvas.addEventListener("mousemove", (e) => {
      const rect = this.canvas.getBoundingClientRect();
      this.mouse.x = (e.clientX - rect.left);
      this.mouse.y = (e.clientY - rect.top);
    });

    this.canvas.addEventListener("mousedown", (e) => {
      if (e.button === 0) this.mouse.down = true;
      if (e.button === 2) this.mouse.rightDown = true;
    });

    this.canvas.addEventListener("mouseup", (e) => {
      if (e.button === 0) this.mouse.down = false;
      if (e.button === 2) this.mouse.rightDown = false;
    });

    // Right click (contextmenu)
    this.canvas.addEventListener("contextmenu", (e) => {
      e.preventDefault(); // keep right-click inside game
      window.dispatchEvent(new CustomEvent("contextAction"));
    });

    // Mouse wheel (wheel) -> zoom minimap scale / camera scale
    this.canvas.addEventListener("wheel", (e) => {
      e.preventDefault();
      this.mouse.wheelDelta = Math.sign(e.deltaY);
      window.dispatchEvent(new CustomEvent("wheelZoom", { detail: { delta: this.mouse.wheelDelta } }));
    }, { passive: false });

    // Click (used for shooting in game)
    this.canvas.addEventListener("click", () => {
      window.dispatchEvent(new CustomEvent("shoot"));
    });

    // Window events (resize, focus/blur, visibilitychange)
    window.addEventListener("resize", () => window.dispatchEvent(new Event("gameResize")));
    window.addEventListener("blur", () => window.dispatchEvent(new Event("gameBlur")));
    window.addEventListener("focus", () => window.dispatchEvent(new Event("gameFocus")));
    document.addEventListener("visibilitychange", () => window.dispatchEvent(new Event("gameVisibility")));
  }

  isDown(key) { return this.keys.has(key); }
}
