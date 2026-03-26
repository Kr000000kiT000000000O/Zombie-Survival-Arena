// Reusable Finite State Machine (FSM) class (assignment requirement)
export class FSM {
  constructor(owner, initialState, states) {
    this.owner = owner;
    this.current = initialState;
    this.states = states;
    this.states[this.current]?.enter?.(this.owner);
  }

  change(next) {
    if (!this.states[next] || this.current === next) return;
    this.states[this.current]?.exit?.(this.owner);
    this.current = next;
    this.states[this.current]?.enter?.(this.owner);
  }

  update(dt) {
    this.states[this.current]?.update?.(this.owner, dt);
  }
}
