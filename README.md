# Accessible Gadgets

Classic interactive HTML controls enhanced with **UI SDK Web Components** and procedural **button-synth Web Audio** feedback. A pnpm + TypeScript + Vite project, with no React dependency.

## Run

```sh
pnpm install
pnpm dev
```

```sh
pnpm build        # Type-check and generate dist/
pnpm test         # Vitest accessibility/inclusion suite + Playwright Chromium E2E suite
pnpm test:vitest  # Vitest browser accessibility and inclusion tests across all 27 pages
pnpm test:e2e     # Chromium integration, audio rendering and accessibility checks
pnpm test:ios     # After building: iPhone/iPad WebKit emulation and enhanced checks
```

For a fresh Playwright installation, run `pnpm exec playwright install chromium webkit` once. Tests start their own server; the iPhone/iPad suite tests the built output on port 5199. Device emulation does not replace actual iOS Safari or VoiceOver testing.

## Live test pages and GitHub Pages

The root index links to every test page and also contains all live examples with collapsible code snippets. Dedicated pages live under `components/<name>/`, with one live example, technical specs and copy-ready code under **Usage & code**, a manual testing checklist, reset, an **Accessibility & inclusion considerations** breakdown below the primary component information, and previous/index/next navigation. There are 26 pages, including date/time and color variants of the input component. For example, open `/components/slider/` or `/components/dial/` while running `pnpm dev`.

`pnpm build` pre-renders full semantic HTML (`<header>`, `<main>`, `<nav>`, `<footer>`, with zero `<div>` elements and no `<div id="app">`) via `vite.config.ts` from `src/page-markup.ts` and `src/collection-markup.ts`, emitting `dist/index.html` and every `dist/components/<name>/index.html`. Relative asset URLs and navigation support deployment under `/accessible-gadgets/` as well as a root domain. `pnpm test:built` tests the production output under the repository subpath after building, including links, direct reloads, interactions and automated accessibility checks on every page.

`.github/workflows/pages.yml` installs dependencies with the pinned pnpm version and frozen lockfile, runs the interaction/audio/accessibility tests, builds all pages, and tests the built output in Chromium and iPhone/iPad WebKit emulation. Pull requests run checks; successful pushes to `main` and manual runs on `main` also deploy the `dist/` artifact to GitHub Pages. Successful and failed runs upload separate test reports for inspection.

To enable the first deployment, select **Settings → Pages → Build and deployment → Source → GitHub Actions** in the repository. After the workflow succeeds, the index will be at `https://designerzen.github.io/accessible-gadgets/` and the slider at `https://designerzen.github.io/accessible-gadgets/components/slider/`.

## Components

The collection includes 26 examples across 24 reusable custom elements. Each component has its own source file and imports only its relevant UI SDK entry. UI SDK ships these entries in the shared `@ui-sdk/web` package; `@ui-sdk/core` is its peer dependency. Both are installed through pnpm and pinned by the lockfile.

| Custom element | Underlying control | Feedback |
| --- | --- | --- |
| `ag-slider` | `ui-slider` / native range input | Live value, ± buttons, pitch proportional to value |
| `ag-dial` | Shadow DOM rotary SVG + native range input | Live value, 270° arc & pointer, ± repeat buttons, pitch proportional to value |
| `ag-button` | `ui-button` / native button | Activation status and soft click |
| `ag-toggle` | `ui-toggle` / native button | Pressed/not pressed status and distinct on/off cues |
| `ag-checkbox` | `ui-checkbox` | Visible check and different on/off cues |
| `ag-switch` | `ui-switch` | Visible state and different on/off cues |
| `ag-radio` | `ui-radio-group` | Selection status and pitch by option position |
| `ag-segmented` | `ui-segmented-control` | Sliding indicator, selection status, and pitch by segment position |
| `ag-rating` | `ui-rating` | Star score status and pitch proportional to star count |
| `ag-select` | `ui-select` | Selection status and pitch by option position |
| `ag-combobox` | `ui-combobox` | Filterable listbox selection status and pitch by option position |
| `ag-input` | `ui-input` / native input | Validation status and accepted/error cues on commitment |
| `ag-number` | native `<input type="number">` (+ optional `slider` and `text`) | Live number, optional Shadow DOM range track, and pitch by value |
| `ag-textarea` | `ui-textarea` / native textarea | Live character count, new-line and capacity cues |
| `ag-password` | `ui-password-input` | Show/hide status and distinct cues |
| `ag-otp` | `ui-otp-input` | Digit progress ticks and completion chime |
| `ag-file` | `ui-file-input` | Accepted/rejected/removed status and cues |
| `ag-details` | `ui-collapsible` | Expanded/collapsed status and cues |
| `ag-accordion` | `ui-accordion` | Multi-section expanded/collapsed status and distinct on/off cues |
| `ag-tabs` | `ui-tabs` | Tab selection status and pitch by tab position |
| `ag-dialog` | `ui-dialog` | Modal open/closed status and distinct on/off cues |
| `ag-popover` | `ui-popover` | Non-modal panel behind a trigger button; open/closed status named by `label`, on/off cues |
| `ag-progress` | `ui-progress` | Percentage and explicit progress/completion cue |
| `ag-meter` | `ui-meter` | Measurement and explicit level cue |
| `ag-link` | Native anchor | Focus and activation feedback |

`ag-input` supports native input types, including text, email, search, URL, telephone, date, time, and color. Date/time and color have separate examples. Static HTML elements such as paragraphs, headings and images retain their usual semantics and do not make sounds.

## Themes and color modes

Every page and widget uses the shared OKLCH custom properties in [`src/theme.css`](./src/theme.css) managed by [`src/theme.ts`](./src/theme.ts). Five built-in themes (**Monochrome**, **Ocean Blue**, **Forest Green**, **Warm Paper**, and **High Contrast**) and three color modes (**System**, **Light**, and **Dark**) can be switched directly from the preferences bar and persist in `localStorage` (`ag-theme`, `ag-color-mode`). Each theme is calibrated for WCAG 2.2 AAA (`>= 7:1`) text contrast and `>= 3:1` control boundary contrast in both light and dark modes.

Override tokens after importing the stylesheet, either globally or on a widget's ancestor. Derived hover, soft-background, focus and feedback-ring colors follow the accent automatically through OKLCH color mixing.

```css
:root {
  --ag-accent: oklch(42% 0.15 265);
  --ag-on-accent: oklch(100% 0 0);
  --ag-radius-control: 3px;
  --ag-radius-card: 6px;
  --ag-target-size: 48px;
}

/* Optional local theme, inherited only by this example. */
ag-slider {
  --ag-accent: oklch(40% 0.12 150);
}
```

Palette tokens are `--ag-background`, `--ag-surface`, `--ag-surface-muted`, `--ag-text`, `--ag-text-muted`, `--ag-border`, `--ag-control-border`, `--ag-track`, `--ag-accent`, `--ag-on-accent`, `--ag-accent-hover`, `--ag-accent-soft`, `--ag-focus`, `--ag-feedback-ring`, `--ag-error`, and `--ag-shadow`. Shape, sizing and typography tokens include `--ag-radius-*`, `--ag-target-size`, `--ag-step-size`, `--ag-focus-width`, `--ag-focus-offset`, and `--ag-font-*`.

Native browser pickers and forced-color mode retain the user's platform colors. The color-input example starts with a black swatch; its value is example data rather than a theme setting. Choose accent/on-accent combinations with sufficient contrast when customizing.

## Use the slider

`<ag-slider>` renders inside an open Shadow DOM using a constructed `CSSStyleSheet` (`adoptedStyleSheets`) with safe token fallbacks and `ElementInternals` (`static formAssociated = true`), so it works standalone without importing `src/style.css` and remains protected from host page CSS. Import the component (and optionally `src/style.css` for the demo tokens/chrome):

```ts
import './src/components/slider';
```

```html
<form id="settings">
  <ag-slider
    label="Audio output intensity"
    name="intensity"
    min="0"
    max="100"
    step="1"
    value="50"
    units="%"
  ></ag-slider>
  <button type="reset">Reset</button>
</form>
```

- `value` is the initial value and reset target. Set the **`.value` property** for subsequent changes; UI SDK clamps and snaps it.
- Use `orientation="vertical" compact` for a narrow mixer-style fader with paired tick marks, a rectangular handle, and −/+ buttons, label, and value stacked below the track. The minimum is at the bottom; dragging upward or pressing Arrow Up increases the value. `heading` optionally supplies a separate channel title. Descriptions are opt-in via the `description` attribute/property or `<span slot="description">` (so multi-slider interfaces stay compact and do not repeat boilerplate instructions to screen readers); when a description is provided alongside `compact`, it stays available to assistive technology while remaining visually hidden. See the [three-channel example](components/slider/compact/index.html), also linked from the slider demo. Set `--ag-slider-height`, `--ag-slider-width`, `--ag-fader-thumb-width`, and `--ag-fader-thumb-background` to adjust its dimensions and handle appearance. Compact defaults are 144px wide with a 300px control height, preserving 44px touch targets.
- Use `compact` without `orientation="vertical"` for toolbars: label, −, track, +, and the value sit on one row as tall as a step button, with the scale hidden. Below 22rem of the slider's own width, the label and value move to a row above the buttons and track. The slider is a size container (`container: ag-slider / inline-size`), so give it a width in flex or inline layouts. See the [inline example](components/slider/compact/index.html).
- `min`, `max`, `step`, `label`, `description`, `units` (with `unit` accepted as a legacy alias), `name`, `form`, `disabled`, `read-only`, and `button-step` can be changed as attributes. `.min`, `.max`, `.step`, `.disabled`, `.readOnly`, `.buttonStep`, `.units`, and `.description` are also properties, like a native range.
- `button-step` sets how far each −/+ press moves, rounded to whole steps (one step by default), for example `step="1" button-step="5"`.
- Style the inside from the page with `::part()`: `label`, `output`, `value`, `unit`, `control`, `track`, `indicator`, `thumb`, `scale`, and `step-button` (with `decrement` and `increment` for each one). Short 1–2 character `units` (`%`, `C`, `g`) display inline beside the `<output>` number while longer units (`BPM`) stack neatly below it without shifting controls.
- `name`, `form`, `disabled`, and parent `<fieldset disabled>` / form reset participate in native form submission via `ElementInternals`. `new FormData(form)` includes its numeric value, form reset restores the initial value, and disabled controls are excluded.
- `.value` reads the current number. Listen to standard bubbling `input` events for live updates and `change` events for committed interactions. As with a native range, these events, the tick, and the pulse come only from the person's actions: setting `.value` from code updates the display silently.
- Minus/plus move one step (or `button-step`) and retain focus at the limits. They announce the resulting value through a polite live region. The range input supplies its own screen reader value announcements.
- Hold minus/plus to repeat after 500 ms, at 10 actions per second. Set `repeat-after`, `repeat-rate`, `shift-rate`, `alt-rate`, and `ctrl-rate` on `ag-slider` to configure both buttons (see below).
- Arrow keys move one step; Page Up / Down and Shift + arrows move larger steps; Home / End select the limits. Pointer and touch drag use UI SDK behavior.
- Each changed value triggers one short tonal tick. Pitch maps continuously from −12 to +12 semitones: **220 Hz → 440 Hz → 880 Hz** across the range. Rapid pointer movement can skip numerical steps, so cues represent the values actually reported by the slider rather than queuing stale intermediate ticks.

```ts
const slider = document.querySelector('ag-slider')!;
slider.value = 75;
slider.addEventListener('input', () => console.log(slider.value));
```

## Repeating buttons

Import `src/components/repeat-button` to register `<ag-repeat-button>`, or import the slider or all components. Wrap one native `type="button"` control and listen for its bubbling, composed `action` event:

```html
<ag-repeat-button repeat-after="500" repeat-rate="10"
  shift-rate="0.25" alt-rate="0.5" ctrl-rate="2">
  <button type="button" aria-label="Increase quantity">+</button>
</ag-repeat-button>
```

```ts
document.querySelector('ag-repeat-button')!.addEventListener('action', event => {
  // One action per tap or repeat; detail.repeat distinguishes held actions.
  console.log((event as CustomEvent<{ repeat: boolean }>).detail.repeat);
});
```

| Attribute | Default | Meaning |
| --- | --- | --- |
| `repeat-after` | `500` | Hold delay in milliseconds; `0` disables repetition |
| `repeat-rate` | `10` | Actions per second after the delay; `0` disables repetition |
| `shift-rate` | `0.25` | Rate multiplier while Shift is held |
| `alt-rate` | `0.5` | Rate multiplier while Alt is held |
| `ctrl-rate` | `2` | Rate multiplier while Ctrl is held |

The `.repeatAfter` and `.repeatRate` properties reflect the corresponding attributes. Attribute changes apply during a hold. Modifier multipliers combine, update when keys change, and can be set to `0` to pause repetition or `1` to ignore that modifier. The effective rate is capped at 60 actions per second. Invalid or negative settings use the defaults.

A short mouse/touch tap or Space/Enter press emits one action on release. A hold emits its first action after the delay and continues at the configured rate; release adds no extra action. Assistive technology and programmatic native clicks also emit one action. Listen to `action` for the operation rather than `click`, which remains the native release event.

Repetition stops on release, pointer cancellation, leaving the control, losing focus, hiding the document, Escape, or disconnection. Set `disabled` or `aria-disabled="true"` on the native button to block actions; disabled fieldsets are respected. The wrapper adds no tab stop, accessible role, or visual styling, so the native button keeps its existing label, focus treatment, and appearance. The slider applies `display: contents` to the wrapper to retain its grid layout.

## Compose the other widgets

`ag-dialog` gives `<ui-dialog-content>` `title`, `close` and `footer` slots around
its default body slot. Set `mode` on `<ag-dialog>` to choose how much of that
chrome is shown; it can be changed at any time:

| `mode` | Title | Close slot | Footer | Use for |
| --- | --- | --- | --- | --- |
| `standard` (default) | Sticky bar | In the bar | Shown | Tasks and longer content |
| `confirm` | In the flow, no bar | Hidden | Shown | A decision made with the footer actions |
| `bare` | Visually hidden, still names the dialog | Floats over the body | Hidden | Media and custom layouts |

A mode never hides the last close control: `confirm` keeps the close slot when the
dialog has no other `ui-dialog-close`, and `bare` keeps the footer when the close
slot is empty. Always supply a title.

```html
<ag-dialog mode="standard">
  <ui-dialog>
    <ui-dialog-trigger><button type="button">Open report</button></ui-dialog-trigger>
    <ui-dialog-backdrop hidden></ui-dialog-backdrop>
    <ui-dialog-content hidden>
      <ui-dialog-title slot="title">Report</ui-dialog-title>
      <ui-dialog-close slot="close">
        <button type="button" aria-label="Close dialog">×</button>
      </ui-dialog-close>
      <p>Your report is ready.</p>
      <menu slot="footer" class="dialog-actions">
        <li><ui-dialog-close><button type="button">Done</button></ui-dialog-close></li>
      </menu>
    </ui-dialog-content>
  </ui-dialog>
</ag-dialog>
```

The remaining 15 `<ag-*>` custom elements attach an open Shadow DOM `<slot>` for host flex/gap layout and adopt tag-scoped `@layer ag-components` constructed stylesheets onto their root node (`Document` or `ShadowRoot`) with `var(--ag-*, <fallback>)` defaults, while demo chrome styling stays isolated inside `@layer ag-demo`. Each wrapper enhances the semantic UI SDK and native HTML supplied inside it—keeping labels, descriptions, form names, defaults, constraints, disabled states, and event cancellation under the application's control. Put options on the underlying UI SDK element or native input according to its docs.

```ts
import './src/components/checkbox';
import { audio } from './src/audio';

// Optional: share your app's existing AudioContext (and optional bus/destination node).
// Accessible Gadgets never closes a host-owned AudioContext.
audio.setAudioContext(myAppAudioContext, myUiGainBus);

// Call from an explicit user interaction, such as a sound preference button.
soundButton.addEventListener('click', () => {
  audio.setEnabled(!audio.enabled);
  if (audio.enabled) void audio.play('success');
});
```

```html
<ag-checkbox>
  <ui-field>
    <label class="choice-label">
      <ui-checkbox name="updates">
        <ui-checkbox-indicator aria-hidden="true">✓</ui-checkbox-indicator>
      </ui-checkbox>
      <span>Receive weekly accessibility release notes</span>
    </label>
    <ui-field-description as-child>
      <p id="field-updates-hint">Sent once a week with a plain-text summary; unsubscribe anytime.</p>
    </ui-field-description>
  </ui-field>
  <p class="feedback-status" data-feedback role="status" aria-atomic="true">Not selected</p>
</ag-checkbox>
```

`data-feedback` identifies the element where the wrapper writes visible status text. A wrapper emits a bubbling `feedback` event with `{ text }` in its detail. UI SDK events remain available on their original elements. `<ag-number>` enhances a native `<input type="number">`; its boolean `text` attribute switches it to a text input. `<ag-number>` also accepts an optional boolean `slider` attribute (or `.slider` property) to mount a synchronized, Shadow DOM-encapsulated range slider track inside the field without duplicating form submission. See `src/collection-markup.ts` and `src/collection.ts` for complete composition examples for every control. All components can also be registered with `import './src/components/index'`.

`<ag-popover>` keeps occasional settings one press away from a compact toolbar readout. Put the current value on the trigger button and the controls that change it in `<ui-popover-content>`; `side` and `align` there place the panel, and it flips when the viewport has no room. The panel is non-modal: Escape, an outside press, or focus leaving it closes the panel and returns focus to the trigger, while selects and other popups opened inside it keep it open. `label` names the open and closed report, `no-caret` hides the chevron on icon triggers, and `--ag-popover-width` and `--ag-popover-layer` size and stack the panel.

Progress and meter updates are silent by default. After an explicit user request, dispatch `new Event('announce')` on `ag-progress` or `ag-meter` to report the current value visually and audibly. The demo uses a step button for progress and a read button for the meter; it does not start a background task or upload any files.

## Sound preferences and accessibility

The target is WCAG 2.2 AA plus selected AAA criteria and Apple's iOS/iPadOS accessibility guidance. Enhanced checks cover 44px targets, text contrast, focus, reduced motion and mobile text scaling. See [the accessibility testing record](./ACCESSIBILITY.md) for the exact scope and the unverified real-device acceptance checklist. CI fails on automated violations; a green build is not a certification of full accessibility or full AAA conformance.

- Sound starts **off**. The UI provides a sound toggle and independent cue-volume control. Preferences persist in local storage when available.
- One shared `audio` singleton (registered on `globalThis` via `Symbol.for('accessible-gadgets.audio')`) drives all `<ag-*>` components. By default, it lazily creates a single `AudioContext` on the first enabled interaction and disposes it on page exit. Call `audio.setAudioContext(ctx, destination?)` to route all widgets through an existing host-owned `AudioContext` (and optional destination `AudioNode`)—host contexts are never closed, and passing `null` detaches cleanly. Muting immediately silences active voices; the engine limits voice counts and cleans up finished nodes.
- All sound cues have a visible counterpart. Focus outlines, labels, textual states and live values remain usable without audio or local storage.
- Text fields give a cue when a value is committed; textareas signal new lines and capacity rather than every keystroke. Password characters are never sonified or copied into status text, and the visibility toggle keeps a stable accessible name with `aria-pressed`.
- Textareas keep their visible count in real time while announcing it on blur or near/at capacity, rather than on every keystroke. Field errors are linked to their input and remain available when it is refocused.
- Reduced motion disables visual pulses. Native input semantics and UI SDK keyboard, form, focus, and screen reader behavior are preserved. Automated tests supplement, rather than replace, assistive technology and listening checks.

## Dependencies and provenance

- [UI SDK Web Components](https://ui-sdk.dev/docs/web-components/components/slider) supplies control behavior. Installed from pnpm as `@ui-sdk/web` and `@ui-sdk/core`.
- [designerzen/button-synth](https://github.com/designerzen/button-synth) supplies the synthesis engine. Upstream is a private application package without a distributable library entry. Its [documented reuse method](https://github.com/designerzen/button-synth#reuse-the-engine) is to copy `synth.ts`, `game-profiles.ts`, and `profiles.json`; these are vendored unchanged under `src/vendor/button-synth`.
- `src/vendor/button-synth/UPSTREAM.txt` records the exact upstream commit. Its third-party notices are retained beside the source. The application authors only the short slider tick profile and chooses parameters/presets through the upstream engine.

No recorded audio assets or sound network requests are needed. The demo theme uses Google Fonts with system fallbacks.
