import { audio, pulse } from '../audio';
import { adoptComponentSheet, HOST_FLEX_SHADOW_CSS, sharedFeedbackCss } from './styles';

export type FeedbackHost = HTMLElement & {
  listen: (target: EventTarget, event: string, handler: (event: any) => void, capture?: boolean) => void;
  report: (text: string) => void;
  signal: AbortSignal;
};

/** Preserve native/SDK form and keyboard semantics; encapsulate layout & styles. */
export function defineFeedback(tag: string, connect: (host: FeedbackHost) => void, styles = '') {
  const combinedStyles = styles ? `${sharedFeedbackCss(tag)}\n${styles}` : sharedFeedbackCss(tag);

  class FeedbackElement extends HTMLElement {
    private events?: AbortController;
    private status?: HTMLElement;
    private shadow: ShadowRoot;

    constructor() {
      super();
      this.shadow = this.attachShadow({ mode: 'open' });
      adoptComponentSheet(this.shadow, HOST_FLEX_SHADOW_CSS);
      this.shadow.innerHTML = '<slot></slot>';
    }

    get signal() { return this.events!.signal; }

    connectedCallback() {
      const rootNode = this.getRootNode();
      const styleRoot = rootNode instanceof ShadowRoot ? rootNode : this.ownerDocument;
      adoptComponentSheet(styleRoot, combinedStyles);

      this.events?.abort();
      this.events = new AbortController();
      this.status = this.querySelector<HTMLElement>('[data-feedback]') ?? undefined;
      this.listen(this, 'focusin', (event: FocusEvent) => {
        if (event.relatedTarget instanceof Node && this.contains(event.relatedTarget)) return;
        void audio.play('focus');
      });
      connect(this);
    }

    disconnectedCallback() { this.events?.abort(); }

    listen(target: EventTarget, event: string, handler: (event: any) => void, capture = false) {
      target.addEventListener(event, handler, { capture, signal: this.events!.signal });
    }

    report(text: string) {
      if (this.status) this.status.textContent = text;
      pulse(this);
      this.dispatchEvent(new CustomEvent('feedback', { detail: { text }, bubbles: true, composed: true }));
    }
  }
  customElements.define(tag, FeedbackElement);
}

// A change event is a cancellable request, so report only after it is accepted.
export function afterChange(event: Event, action: () => void) {
  queueMicrotask(() => { if (!event.defaultPrevented) action(); });
}
