/** Adds hold-to-repeat actions to a native button, preserving its styling and semantics. */
export class AccessibleRepeatButton extends HTMLElement {
  static observedAttributes = ['repeat-after', 'repeat-rate', 'shift-rate', 'alt-rate', 'ctrl-rate', 'disabled'];

  private events?: AbortController;
  private timer?: ReturnType<typeof setTimeout>;
  private active?: HTMLButtonElement;
  private pointerId?: number;
  private key?: string;
  private repeated = false;
  private repeating = false;
  private suppressClick = false;
  private modifiers = { shiftKey: false, altKey: false, ctrlKey: false };

  connectedCallback() {
    this.events?.abort();
    this.events = new AbortController();
    const options = { signal: this.events.signal };
    this.addEventListener('pointerdown', event => {
      if (!event.isPrimary || event.button !== 0 || this.active) return;
      const button = this.buttonFor(event);
      if (!button || this.blocked(button)) return;
      this.suppressClick = false;
      this.pointerId = event.pointerId;
      this.start(button, event);
    }, options);
    this.addEventListener('pointerleave', () => {
      if (this.pointerId !== undefined) this.stop(true);
    }, options);
    this.ownerDocument.addEventListener('pointerup', event => {
      if (event.pointerId === this.pointerId) this.stop();
    }, options);
    this.ownerDocument.addEventListener('pointercancel', event => {
      if (event.pointerId === this.pointerId) this.stop(true);
    }, options);
    this.addEventListener('click', event => {
      const button = this.buttonFor(event);
      if (!button) return;
      if (this.blocked(button) || (this.suppressClick && event.detail > 0)) {
        event.preventDefault();
        return;
      }
      this.emit(button, false);
    }, options);
    this.addEventListener('keydown', event => {
      if (event.key !== ' ' && event.key !== 'Enter') return;
      const button = this.buttonFor(event);
      if (!button || this.blocked(button)) return;
      event.preventDefault();
      // Own the repeat timer rather than depending on the OS keyboard repeat setting.
      if (event.repeat || this.active) return;
      this.key = event.key;
      this.start(button, event);
    }, options);
    this.ownerDocument.addEventListener('keyup', event => {
      if (event.key !== this.key || !this.active) return;
      event.preventDefault();
      const button = this.active;
      const repeated = this.repeated;
      this.stop();
      if (!repeated && !this.blocked(button)) this.emit(button, false);
    }, options);
    for (const type of ['keydown', 'keyup'] as const) {
      this.ownerDocument.addEventListener(type, event => {
        if (!this.active) return;
        const before = this.interval;
        this.modifiers = event;
        if (this.repeating && before !== this.interval) this.schedule();
        if (event.key === 'Escape') this.stop(true);
      }, options);
    }
    this.addEventListener('focusout', () => this.stop(true), options);
    this.addEventListener('contextmenu', event => {
      if (this.active) { event.preventDefault(); this.stop(true); }
    }, options);
    this.ownerDocument.defaultView?.addEventListener('blur', () => this.stop(true), options);
    this.ownerDocument.addEventListener('visibilitychange', () => {
      if (this.ownerDocument.hidden) this.stop(true);
    }, options);
  }

  disconnectedCallback() {
    this.stop(true);
    this.events?.abort();
  }

  attributeChangedCallback() {
    if (!this.active) return;
    if (this.blocked(this.active)) this.stop(true);
    else if (!this.enabled) clearTimeout(this.timer);
    else if (this.repeating) this.schedule();
    else this.schedule(this.repeatAfter);
  }

  private numberAttribute(name: string, fallback: number) {
    const value = Number(this.getAttribute(name) ?? fallback);
    return Number.isFinite(value) && value >= 0 ? value : fallback;
  }

  get repeatAfter() { return this.numberAttribute('repeat-after', 500); }
  set repeatAfter(value: number) { this.setAttribute('repeat-after', String(value)); }
  get repeatRate() { return this.numberAttribute('repeat-rate', 10); }
  set repeatRate(value: number) { this.setAttribute('repeat-rate', String(value)); }

  private get enabled() { return this.repeatAfter > 0 && this.repeatRate > 0; }
  private get interval() {
    let rate = this.repeatRate;
    if (this.modifiers.shiftKey) rate *= this.numberAttribute('shift-rate', 0.25);
    if (this.modifiers.altKey) rate *= this.numberAttribute('alt-rate', 0.5);
    if (this.modifiers.ctrlKey) rate *= this.numberAttribute('ctrl-rate', 2);
    // Cap repetition to 60 actions/sec. A zero multiplier pauses it while held.
    return rate > 0 ? Math.max(1000 / 60, 1000 / rate) : Infinity;
  }

  private buttonFor(event: Event) {
    return event.composedPath().find((part): part is HTMLButtonElement =>
      part instanceof HTMLButtonElement && part.closest('ag-repeat-button') === this);
  }

  private blocked(button: HTMLButtonElement) {
    return this.hasAttribute('disabled') || button.matches(':disabled') || button.getAttribute('aria-disabled') === 'true';
  }

  private start(button: HTMLButtonElement, event: MouseEvent | KeyboardEvent) {
    this.active = button;
    this.modifiers = event;
    this.repeated = false;
    this.repeating = false;
    if (this.enabled) this.schedule(this.repeatAfter);
  }

  private schedule(delay = this.interval) {
    clearTimeout(this.timer);
    if (!Number.isFinite(delay)) return;
    this.timer = setTimeout(() => {
      const button = this.active;
      if (!button || !this.isConnected || this.blocked(button) || !this.enabled) {
        this.stop(true);
        return;
      }
      this.repeating = true;
      if (Number.isFinite(this.interval)) {
        this.repeated = true;
        if (this.pointerId !== undefined) this.suppressClick = true;
        this.emit(button, true);
      }
      if (this.active) this.schedule();
    }, Math.min(delay, 2_147_483_647));
  }

  private emit(button: HTMLButtonElement, repeat: boolean) {
    button.dispatchEvent(new CustomEvent('action', { bubbles: true, composed: true, detail: { repeat } }));
  }

  private stop(cancel = false) {
    if (cancel && this.pointerId !== undefined) this.suppressClick = true;
    clearTimeout(this.timer);
    this.active = undefined;
    this.pointerId = undefined;
    this.key = undefined;
  }
}

customElements.define('ag-repeat-button', AccessibleRepeatButton);
declare global { interface HTMLElementTagNameMap { 'ag-repeat-button': AccessibleRepeatButton } }
