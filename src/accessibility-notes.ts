import type { ComponentPage } from './pages';

export type ComponentSlug = ComponentPage['slug'];

export interface AccessibilityBreakdown {
  summary: string;
  criteria: readonly string[];
  semantics: readonly string[];
  keyboardMotor: readonly string[];
  visualSensory: readonly string[];
  cognitivePlatform: readonly string[];
}

export const accessibilityBreakdowns: Record<ComponentSlug, AccessibilityBreakdown> = {
  slider: {
    summary:
      'Encapsulated inside Shadow DOM with constructed stylesheets so host CSS cannot collapse layout, supporting continuous drag, keyboard steps, and dedicated step buttons.',
    criteria: [
      '1.3.1 Info & Relationships',
      '1.4.11 Non-text Contrast',
      '2.1.1 Keyboard',
      '2.4.7 / 2.4.13 Focus',
      '2.5.5 Target Size (AAA)',
      '2.5.7 Dragging Movements',
      '4.1.2 Name, Role, Value',
      '4.1.3 Status Messages',
    ],
    semantics: [
      'Wraps a native `<label>` inside `<ui-field-label as-child>` and binds an optional contextual `<p>` inside `<ui-field-description as-child>` only when `description` or `slot="description"` is provided, avoiding repetitive screen-reader instructions across multi-slider UIs.',
      'The visible `<output for>` links explicitly to the range input ID and uses `aria-live="off"` so screen readers announce the slider directly without duplicate speech.',
      'Form-associated `ElementInternals` preserves `FormData` submission, `form.reset()`, `read-only`, and `disabled` across the Shadow DOM boundary.',
    ],
    keyboardMotor: [
      'Arrow keys adjust by one step, Page Up/Down or Shift + arrows move larger steps, and Home/End jump to the minimum and maximum bounds.',
      'Step buttons provide single-tap alternatives to dragging (WCAG 2.5.7) and remain focusable with `aria-disabled="true"` at bounds so keyboard focus never drops.',
      'Shadow DOM CSS Grid isolates track and step-button geometry while enforcing >= 44×44 CSS-pixel targets and `touch-action: pan-y pinch-zoom`.',
    ],
    visualSensory: [
      'Visible focus outlines (>= 3px) wrap the thumb via `:has(:focus-visible)`, and high-contrast track borders convey the full scale in light, dark, and forced-colors modes.',
      'Tonal audio ticks scale smoothly from 220 Hz to 880 Hz (only when sound is opted in), while the visible `<output>` and filled indicator remain primary.',
      'Reduced-motion settings cancel visual feedback pulse animations.',
    ],
    cognitivePlatform: [
      'Values format with `Intl.NumberFormat` plus optional `units` (displayed beside 1–2 character units or stacked below longer units without shifting controls), while submitting plain numeric values in `FormData` and restoring defaults on form reset.',
      'Read-only prevents value changes while keeping the control focusable and submittable; disabled excludes it from tab order and form submission.',
      'Manual check needed: verify VoiceOver adjustable-control swipe gestures and NVDA/JAWS slider announcements on real hardware.',
    ],
  },
  button: {
    summary:
      'Zero-wrapper CSS Grid button combining native activation semantics, container-query responsiveness, OKLCH light-dark() / color-mix() / contrast-color() styling, dual-layer decorative icons, and live status announcements.',
    criteria: [
      '1.4.3 / 1.4.6 Contrast (AAA)',
      '1.4.11 Non-text Contrast',
      '2.1.1 Keyboard',
      '2.4.7 / 2.4.13 Focus',
      '2.5.3 Label in Name',
      '2.5.5 Target Size (AAA)',
      '4.1.2 Name, Role, Value',
      '4.1.3 Status Messages',
    ],
    semantics: [
      'Wraps a real `<button type="button">` without requiring inner label wrappers (`display: inline-grid` auto-places bare text nodes alongside masked `::before`/`::after` decorative icons excluded from the accessibility tree).',
      'Repeated presses increment the status count ("Activated", "Activated (2)") so polite live regions re-announce consecutive activations rather than suppressing identical strings.',
      'Supports focusable disabled buttons via `aria-disabled="true"` (blocking activation while keeping keyboard focus) alongside native `disabled`.',
    ],
    keyboardMotor: [
      'Responds identically to pointer click, Space, and Enter keys without requiring pointer precision.',
      'Enforces >= 44×44 CSS-pixel targets and uses `container: ag-button / inline-size` with `cqi` units so opt-in `responsive-icon` buttons collapse to a centered 44×44px icon square in narrow containers while preserving the full accessible name.',
    ],
    visualSensory: [
      'Derives hover, active, border, and depth tokens procedurally with OKLCH `light-dark()` and `color-mix(in oklch, ...)`, progressively enhancing foreground contrast with `contrast-color()` where supported.',
      'Pairs a 3px `:focus-visible` outline with a high-contrast focus halo (`--ag-focus-halo`), maps cleanly to system colors under `forced-colors: active`, and disables press transforms and icon depth shadows under `prefers-reduced-motion: reduce` and `prefers-contrast: more`.',
    ],
    cognitivePlatform: [
      'Keeps visible button text aligned with the accessible name for speech-control users (WCAG 2.5.3) and mirrors directional icons automatically in `dir="rtl"`.',
      'Supports Primary, Secondary, Ghost, Danger, and custom OKLCH `hue` styles while maintaining >= 7:1 AAA text contrast and >= 3:1 boundary contrast.',
      'Manual check needed: verify live-region pacing with NVDA and VoiceOver during rapid repeated activations and collapsed icon-only states.',
    ],
  },
  checkbox: {
    summary:
      'Supports checked, unchecked, and indeterminate states with an enclosing native `<label>`, linked `<p>` description via `<ui-field>`, and clear status confirmation.',
    criteria: [
      '1.3.1 Info & Relationships',
      '1.4.1 Use of Color',
      '1.4.11 Non-text Contrast',
      '2.1.1 Keyboard',
      '2.5.5 Target Size (AAA)',
      '4.1.2 Name, Role, Value',
      '4.1.3 Status Messages',
    ],
    semantics: [
      'UI SDK exposes the checkbox role and checked/mixed state (`aria-checked="true"`, `"false"`, or `"mixed"`) via `ElementInternals`.',
      'The enclosing `<label>` names the checkbox programmatically while `<ui-field-description as-child><p>` binds explanatory context through `aria-describedby`.',
      'Status updates announce "Selected", "Not selected", or "Partially selected" in a polite status paragraph.',
    ],
    keyboardMotor: [
      'Tab reaches the checkbox and Space toggles its state; Enter does not accidentally toggle checkboxes inside forms.',
      'Wrapping the control and its text inside a 44px-tall `<label>` gives pointer and touch users a large, forgiving tap target.',
    ],
    visualSensory: [
      'Selection is communicated through a high-contrast check symbol and filled box border, not color alone, and maps to Highlight/HighlightText in forced-colors mode.',
      'Distinct rising/falling audio tones distinguish on, off, and mixed transitions when audio is enabled.',
    ],
    cognitivePlatform: [
      'Uses clear affirmative phrasing ("Receive weekly accessibility release notes") paired with plain-language cadence guidance.',
      'Participates directly in native `FormData` and form reset without hidden proxy inputs.',
      'Manual check needed: confirm mixed/indeterminate state announcements across VoiceOver, NVDA, and TalkBack.',
    ],
  },
  switch: {
    summary:
      'Represents an immediate binary on/off setting with an enclosing `<label>`, descriptive `<p>` help text, high-contrast thumb borders, and RTL-aware thumb travel.',
    criteria: [
      '1.3.1 Info & Relationships',
      '1.4.1 Use of Color',
      '1.4.11 Non-text Contrast',
      '2.1.1 Keyboard',
      '2.5.5 Target Size (AAA)',
      '4.1.2 Name, Role, Value',
      '4.1.3 Status Messages',
    ],
    semantics: [
      'Exposes `role="switch"` and `aria-checked="true" | "false"` named by its `<label>` and described by `<ui-field-description as-child><p>`.',
      'A polite status paragraph explicitly reports "On" or "Off" alongside the visual toggle state.',
    ],
    keyboardMotor: [
      'Focusable via Tab and toggled with Space; Enter submits an enclosing form without accidentally flipping the switch.',
      'Clicking or tapping anywhere along the enclosing 44px-minimum `<label>` row toggles the switch.',
    ],
    visualSensory: [
      'The thumb renders a 2px high-contrast border against the track in both off and on states (>= 3:1 non-text contrast in light, dark, and increased-contrast modes).',
      'In forced-colors mode, the checked track adopts Highlight while the thumb maintains explicit ButtonText/Canvas contrast.',
      'Distinct on/off tones supplement visual thumb movement and status text without being required.',
    ],
    cognitivePlatform: [
      'Thumb translation reverses cleanly in right-to-left (`dir="rtl"`) layouts so the "on" end follows reading direction.',
      'Use switches for settings that apply immediately and checkboxes for selections submitted later in a form.',
      'Manual check needed: verify switch role and state announcements on iOS VoiceOver and Android TalkBack.',
    ],
  },
  radio: {
    summary:
      'Implements the WAI-ARIA radio group pattern inside a native `<fieldset>` and `<legend>` with linked `<p>` instructions, single Tab stop, and roving arrows.',
    criteria: [
      '1.3.1 Info & Relationships',
      '1.4.11 Non-text Contrast',
      '2.1.1 Keyboard',
      '2.4.3 Focus Order',
      '2.5.5 Target Size (AAA)',
      '4.1.2 Name, Role, Value',
      '4.1.3 Status Messages',
    ],
    semantics: [
      '`<ui-field-set>` wraps a native `<fieldset>` and `<legend>` ("Email digest frequency"), connecting `<ui-radio-group>` (`role="radiogroup"`) via `aria-labelledby` and `aria-describedby`.',
      'Each `<label>` names its `ui-radio` (`role="radio"`), and selection changes announce the chosen option ("Daily selected") or "No selection".',
    ],
    keyboardMotor: [
      'Provides a single Tab stop for the whole group onto the checked (or first enabled) option.',
      'Arrow keys cycle selection across enabled options; each label spans at least 44×44 CSS pixels for comfortable tapping.',
    ],
    visualSensory: [
      'The selected option displays a high-contrast inner dot in addition to border/color emphasis, preserving visibility in dark and forced-colors modes.',
      'Audio feedback shifts pitch proportionally to option index so non-visual users can gauge position in the list.',
    ],
    cognitivePlatform: [
      'Visible option labels stay concise and mutually exclusive so choices can be scanned quickly.',
      'Supports disabled individual radios, read-only groups, and native form reset back to `default-value`.',
      'Manual check needed: confirm roving focus and radio position announcements ("1 of 3") in NVDA and VoiceOver.',
    ],
  },
  select: {
    summary:
      'Follows the WAI-ARIA combobox-and-listbox pattern with a native `<label>` via `as-child`, `<p>` guidance, Escape focus return, and clean status announcements.',
    criteria: [
      '1.3.1 Info & Relationships',
      '1.4.1 Use of Color',
      '2.1.1 Keyboard',
      '2.1.2 No Keyboard Trap',
      '2.4.3 Focus Order',
      '2.5.5 Target Size (AAA)',
      '4.1.2 Name, Role, Value',
    ],
    semantics: [
      '`<ui-select-label as-child><label>` names the `role="combobox"` trigger (`aria-expanded`, `aria-controls`) while `aria-describedby` links explanatory help text.',
      'Decorative checkmarks (`ui-select-item-indicator`) use `aria-hidden="true"`, and selection text reads from `<ui-select-item-text>` so marks never leak into speech.',
    ],
    keyboardMotor: [
      'Enter, Space, or Arrow keys open the popup; Arrow Up/Down and Home/End move highlight; Enter commits; Escape dismisses the popup and returns focus to the trigger.',
      'Both the trigger button and every popup option enforce at least 44px height.',
    ],
    visualSensory: [
      'Highlighted items combine background tint with an inset 3px focus ring; selected items show both bold weight and a checkmark icon (`✓`).',
      'Selected option announcements pair with positional pitch ticks when sound is enabled.',
    ],
    cognitivePlatform: [
      'Closed triggers support typeahead matching so users can jump quickly through longer lists.',
      'The popup respects logical direction and stays readable under 200% zoom and 320px reflow.',
      'Manual check needed: test popup focus transfer and scroll behavior on iOS Safari VoiceOver and macOS VoiceOver.',
    ],
  },
  input: {
    summary:
      'Preserves native text editing and browser autofill with an explicit `<label for>`, descriptive `<p>` instructions, and persistent validation linkage.',
    criteria: [
      '1.3.5 Identify Input Purpose',
      '1.4.1 Use of Color',
      '3.3.1 Error Identification',
      '3.3.2 Labels or Instructions',
      '3.3.3 Error Suggestion',
      '4.1.2 Name, Role, Value',
      '4.1.3 Status Messages',
    ],
    semantics: [
      '`<ui-field-label as-child><label for="field-display-name">` binds the label natively, while `<ui-field-description as-child><p>` and `[data-feedback]` link via `aria-describedby`.',
      '`aria-invalid="true"` is applied only when validation fails and removed once corrected; Tabbing past an untouched optional field avoids false alerts.',
    ],
    keyboardMotor: [
      'Retains standard keyboard text navigation, selection, copy/paste, and form submission behaviors.',
      'Input height meets at least 46px (`>= 44px`) for reliable pointer and touch targeting.',
    ],
    visualSensory: [
      'Invalid inputs pair a 2px dashed border with persistent error text (never relying on red color alone).',
      'Input text size is at least 16px (`max(16px, 1rem)`) to prevent unexpected iOS Safari auto-zoom on focus.',
      'Confirmation and error cues play only on commit or validation failure, never on every keystroke.',
    ],
    cognitivePlatform: [
      'Includes semantic `autocomplete="nickname"` (WCAG 1.3.5) and clear non-jargon labels, guidance, and example placeholders.',
      'Placeholder text maintains full opacity (`--ag-text-muted`) and never replaces the persistent visible label.',
      'Manual check needed: verify browser validation message announcement timing across NVDA, JAWS, and VoiceOver.',
    ],
  },
  number: {
    summary:
      'A native `<input type="number">` with `<label for>`, `<p>` instructions, 44px step buttons, an optional Shadow DOM range slider (`slider` attribute), and an opt-in text field (`text` attribute).',
    criteria: [
      '1.4.11 Non-text Contrast',
      '2.1.1 Keyboard',
      '2.5.5 Target Size (AAA)',
      '2.5.7 Dragging Movements',
      '3.3.1 Error Identification',
      '3.3.2 Labels or Instructions',
      '4.1.2 Name, Role, Value',
      '4.1.3 Status Messages',
    ],
    semantics: [
      'By default the native number input provides the spinbutton role and its limits itself. With the `text` attribute, `<ag-number>` adds `role="spinbutton"`, `aria-valuemin`, `aria-valuemax` and `aria-valuenow`.',
      'When `slider` is enabled on `<ag-number>`, an encapsulated open Shadow DOM `role="slider"` track labeled `"Ticket quantity"` stays synchronized without duplicating form submission.',
      'Decrement and increment buttons use explicit `aria-label` values ("Decrease ticket quantity", "Increase ticket quantity") with `aria-hidden="true"` glyphs.',
    ],
    keyboardMotor: [
      'ArrowUp/ArrowDown step by 1. The text option also supports Home/End for the limits, and the optional range slider supports Arrow keys, Home/End, Page Up/Down, and pointer/touch track presses.',
      'Decrement/increment buttons keep a fixed 44×46px minimum target size without shrinking, and the optional slider thumb provides a 44×44px target with `touch-action: pan-y pinch-zoom`.',
    ],
    visualSensory: [
      'Tabular numerals (`font-variant-numeric: tabular-nums`) stop digits from jumping horizontally as numbers change, and slider track styles stay isolated in Shadow DOM.',
      'Step and slider changes share a single status live region and play one pitch-mapped tone across the 1–10 range when audio cues are enabled.',
    ],
    cognitivePlatform: [
      'Typed values outside `[1, 10]` clamp on commit, step buttons are marked unavailable at the limits without losing focus, and users can type, use the step buttons, or use the optional range slider.',
      'Submits a single value in forms. The text option is never changed by scrolling and keeps invalid typing visible so it can be corrected.',
      'Manual check needed: verify mobile virtual numeric keypad behavior and VoiceOver announcements on iOS/Android with the range slider both shown and hidden.',
    ],
  },
  textarea: {
    summary:
      'Pairs a native `<label for>` and `<p>` instructions with a visible character counter kept quiet per keystroke while announcing thresholds and blur totals.',
    criteria: [
      '1.4.10 Reflow',
      '1.4.12 Text Spacing',
      '2.1.1 Keyboard',
      '3.3.2 Labels or Instructions',
      '4.1.2 Name, Role, Value',
      '4.1.3 Status Messages',
    ],
    semantics: [
      'Both `<ui-field-description as-child><p>` and the visible `aria-live="off"` character counter connect to `<textarea>` via `aria-describedby`.',
      'A separate off-screen polite status `<p>` announces only when 20 characters remain, at the 200-character limit, or when leaving the field.',
    ],
    keyboardMotor: [
      'Enter inserts a new line cleanly without prematurely submitting forms; vertical resize remains available via pointer or keyboard settings.',
      'Supports full multi-line text selection, undo/redo, and dictation input.',
    ],
    visualSensory: [
      'Plays a subtle cue on Enter (new line) and an error cue when reaching maxlength when sound is opted in, staying silent on ordinary letters.',
      'Maintains >= 16px text size and wraps smoothly under 320px reflow and WCAG 1.4.12 text-spacing overrides.',
    ],
    cognitivePlatform: [
      'Visible live count ("0 / 200 characters") helps users pace responses before hitting the hard limit.',
      'IME composition (`event.isComposing`) is respected so multilingual input methods are not interrupted by Enter cues.',
      'Manual check needed: test announcement clarity when reaching maxlength with NVDA and VoiceOver.',
    ],
  },
  password: {
    summary:
      'Keeps the visibility toggle name stable (`Show account password` + `aria-pressed`), binds native `<label for>` and `<p>` guidance, and never leaks secrets.',
    criteria: [
      '2.1.1 Keyboard',
      '2.4.7 Focus Visible',
      '2.5.3 Label in Name',
      '2.5.5 Target Size (AAA)',
      '3.3.2 Labels or Instructions',
      '4.1.2 Name, Role, Value',
      '4.1.3 Status Messages',
    ],
    semantics: [
      'The toggle button keeps a constant accessible name ("Show account password") and visible label ("Show") while `@ui-sdk/core` updates `aria-pressed="false" | "true"` and `aria-controls`.',
      'Status updates announce only "Password visible" or "Password hidden" and never copy password characters into status text or audio.',
      'A dedicated polite status paragraph surfaces "Caps Lock is on" whenever `data-capslock` is active.',
    ],
    keyboardMotor: [
      'Tab moves from the password input to the toggle button; Space or Enter activates the toggle without stealing form submission from Enter inside the input.',
      'Pointer activation of the toggle preserves caret position and selection inside the password field; target width/height exceeds 44×44 CSS pixels.',
    ],
    visualSensory: [
      'Pressed toggle buttons invert to solid accent/on-accent contrast (and Highlight/HighlightText in forced-colors mode) so visibility state is unmistakable.',
      'Distinct on/off tones cue visibility transitions when sound is enabled.',
    ],
    cognitivePlatform: [
      'Uses `autocomplete="new-password"` for password managers and disables spellcheck/autocorrect/autocapitalize even while visible.',
      'Automatically re-masks the password on form submit, form reset, and pagehide so sensitive values are not left exposed.',
      'Manual check needed: test toggle state speech and Caps Lock notices in NVDA and VoiceOver.',
    ],
  },
  file: {
    summary:
      'Pairs a native field `<label>`, keyboard-accessible picker button, and constraint hint with a drag-and-drop zone, single-Tab-stop file list, and actionable errors.',
    criteria: [
      '1.3.1 Info & Relationships',
      '2.1.1 Keyboard',
      '2.5.5 Target Size (AAA)',
      '2.5.7 Dragging Movements',
      '3.3.1 Error Identification',
      '3.3.3 Error Suggestion',
      '4.1.2 Name, Role, Value',
      '4.1.3 Status Messages',
    ],
    semantics: [
      'The "Choose text file" trigger is labeled alongside `<ui-field-label as-child><label>` and linked to the constraint `<p id="ag-file-hint">` via `aria-describedby`.',
      'Suppresses duplicate internal SDK announcements so `[data-feedback]` acts as the single authoritative polite status source; each remove button dynamically includes the filename.',
    ],
    keyboardMotor: [
      'Provides a full button-triggered system file picker alongside drag-and-drop and clipboard paste so no dragging gesture is required.',
      'Selected files form a navigable list with arrow keys, Home/End, and Delete/Backspace removal, plus a >= 44×44px Remove button.',
    ],
    visualSensory: [
      'Dropzone drag-over and drag-reject states vary border style and width (solid vs. dashed 2px) alongside text feedback.',
      'Distinct success, removal, and error tones cue file outcomes when sound is enabled.',
    ],
    cognitivePlatform: [
      'Rejections explain the exact reason ("unsupported file type" or "file is larger than 1 MB") alongside how to fix it ("Choose a text file under 1 MB").',
      'Files stay strictly on-device in browser memory with no automatic upload.',
      'Manual check needed: verify file picker focus return and file list keyboard navigation with VoiceOver and NVDA.',
    ],
  },
  details: {
    summary:
      'Implements the WAI-ARIA disclosure pattern with synchronized `aria-expanded` / `aria-controls`, inert collapsed content, and CSS-only indicator rotation.',
    criteria: [
      '1.3.1 Info & Relationships',
      '2.1.1 Keyboard',
      '2.4.3 Focus Order',
      '2.5.5 Target Size (AAA)',
      '4.1.2 Name, Role, Value',
      '4.1.3 Status Messages',
    ],
    semantics: [
      'The trigger `<button>` exposes `aria-expanded="false" | "true"` and `aria-controls` referencing `<ui-collapsible-panel keep-mounted>` at all times.',
      'Closed panels use the `hidden` attribute so screen readers and Tab navigation skip collapsed content completely.',
    ],
    keyboardMotor: [
      'Enter or Space toggles the panel while keeping keyboard focus on the summary trigger; Tab enters revealed interactive content in document order.',
      'Full-width trigger button exceeds the 44×44 CSS-pixel minimum height.',
    ],
    visualSensory: [
      'The CSS pseudo-element `+` icon rotates to `×` on expansion without adding extra `<span>` nodes, backed by explicit status text.',
      'Transition animations respect `prefers-reduced-motion: reduce`.',
    ],
    cognitivePlatform: [
      'Keeps summary text concise and descriptive so users can decide whether to reveal extra explanation without cluttering the page.',
      'Manual check needed: confirm expanded state announcements and reading order in screen readers.',
    ],
  },
  progress: {
    summary:
      'Exposes task completion with the `progressbar` role, semantic `<p>` label, `<menu>` toolbar, and explicit user-initiated announcements.',
    criteria: [
      '1.4.1 Use of Color',
      '1.4.11 Non-text Contrast',
      '2.1.1 Keyboard',
      '2.5.5 Target Size (AAA)',
      '4.1.2 Name, Role, Value',
      '4.1.3 Status Messages',
    ],
    semantics: [
      'Exposes `role="progressbar"`, semantic `<ui-progress-label as-child><p>` ("Document export progress"), `aria-valuemin`, `aria-valuemax`, and clamped `aria-valuenow`.',
      'Action controls sit inside a semantic `<menu class="inline-actions">` toolbar; the percentage readout stays hidden from screen readers to avoid duplicate speech.',
    ],
    keyboardMotor: [
      '"Advance export 25%" and "Reset export progress" buttons meet 44×44 CSS-pixel targets and operate via pointer, Enter, or Space.',
      'At 100%, "Advance export 25%" sets `aria-disabled="true"` rather than native `disabled` so keyboard focus does not vanish abruptly.',
    ],
    visualSensory: [
      'Track border (`1px solid var(--ag-control-border)`) clearly frames the empty 0% bar as well as the filled indicator in light, dark, and forced-colors modes.',
      'Audio feedback is strictly opt-in and event-driven (`announce` on user action), preventing background audio spam.',
    ],
    cognitivePlatform: [
      'Reports clear milestone text ("25% complete", "Complete", "Ready to begin") and supports custom `min`/`max` bounds.',
      'Manual check needed: confirm progressbar value and `aria-disabled` announcements across NVDA and VoiceOver.',
    ],
  },
  meter: {
    summary:
      'Uses the semantic `meter` role with `low`/`high`/`optimum` thresholds, semantic `<p>` label, and an explicit on-demand level announcement button.',
    criteria: [
      '1.4.1 Use of Color',
      '1.4.11 Non-text Contrast',
      '2.1.1 Keyboard',
      '2.5.5 Target Size (AAA)',
      '4.1.2 Name, Role, Value',
      '4.1.3 Status Messages',
    ],
    semantics: [
      'Exposes `role="meter"`, `<ui-meter-label as-child><p>` ("Cloud storage used"), `aria-valuemin`, `aria-valuemax`, and `aria-valuenow` (65).',
      'Initial status prompts "Activate button to announce storage level" so activating "Announce storage level" mutates the live status to "65% used".',
    ],
    keyboardMotor: [
      'The "Announce storage level" button provides a >= 44×44px target operated via pointer, Enter, or Space.',
    ],
    visualSensory: [
      'Both numeric readout ("65%") and bordered visual gauge track communicate the measurement without relying on color thresholds.',
      'Activating the read button plays a pitch mapped to the percentage level across the 0–100 scale when sound is enabled.',
    ],
    cognitivePlatform: [
      'Distinguishes a static gauge (`meter`) from an active task (`progressbar`) so assistive technology presents accurate context.',
      'Manual check needed: verify `role="meter"` reading and percentage announcement on macOS/iOS VoiceOver and NVDA.',
    ],
  },
  link: {
    summary:
      'Preserves true `<a href>` anchor semantics while adding automatic link-kind icons, optical underlines, hover/active/visited/current/disabled states, new-tab safety & screen-reader notices, and in-page focus transfer.',
    criteria: [
      '1.4.1 Use of Color',
      '1.4.6 Contrast (AAA)',
      '2.1.1 Keyboard',
      '2.4.3 Focus Order',
      '2.4.4 Link Purpose',
      '2.4.7 / 2.4.13 Focus',
      '2.5.5 Target Size (AAA)',
    ],
    semantics: [
      'Uses native `<a>` elements so browsers retain link role, context menus, open-in-new-tab, and Enter activation.',
      'Automatically classifies internal (`→`), in-page anchor (`↓`), external (`↗`), download, and contact links via masked decorative icons excluded from the accessibility tree.',
      'Automatically appends `rel="noopener noreferrer"` and a screen-reader `(opens in a new tab)` hint on `target="_blank"` links, and blocks activation on `aria-disabled="true"` or `aria-current="page"` links.',
    ],
    keyboardMotor: [
      'Frames every link (including `variant="inline"`, `action`, and `subtle`) to meet >= 44×44 CSS-pixel touch targets with balanced optical padding.',
      'Following an in-page `#anchor` link programmatically transfers keyboard focus to the destination target (adding `tabindex="-1"` when needed) so keyboard and screen-reader users resume reading at the target.',
    ],
    visualSensory: [
      'Pairs calibrated AAA unvisited (`--ag-link`) and visited (`--ag-link-visited`) OKLCH tokens with crisp underlines (`text-underline-offset: 0.28em`, `text-decoration-skip-ink: auto`) that thicken on hover and focus.',
      'Uses `color-mix(in oklch, ...)` hover/active frames, a 3px focus outline with `--ag-focus-halo`, directional RTL arrow mirroring, `forced-colors: active` `LinkText`/`VisitedText` mapping, and `prefers-reduced-motion` icon restraint.',
    ],
    cognitivePlatform: [
      'Clearly distinguishes destination type, current-page state (`aria-current="page"`), and unavailable links (`aria-disabled="true"`) visually and structurally.',
      'Manual check needed: verify focus transfer on in-page anchors and new-tab hint speech across VoiceOver, NVDA, and TalkBack.',
    ],
  },
  'date-time': {
    summary:
      'Groups native `<input type="date">` and `<input type="time">` inside `<fieldset><legend>` with explicit `<label for>`, `<p>` instructions, and validation feedback.',
    criteria: [
      '1.3.1 Info & Relationships',
      '1.4.10 Reflow',
      '2.1.1 Keyboard',
      '2.5.5 Target Size (AAA)',
      '3.3.1 / 3.3.2 Errors & Labels',
      '4.1.2 Name, Role, Value',
      '4.1.3 Status Messages',
    ],
    semantics: [
      '`<ui-field-set>` wraps `<fieldset><legend>Appointment schedule</legend>` around both inputs, each with `<label for>`, `<p>` description, and `aria-describedby`.',
      'Status updates report "Value accepted" or "Ready for input" when cleared without interrupting segment-by-segment typing.',
    ],
    keyboardMotor: [
      'Supports keyboard segment entry, Up/Down stepping, and native picker launch while meeting >= 44px height.',
      'Grid layout collapses from 2 columns to 1 column on narrow screens (`<= 480px`) to prevent cramping or overflow.',
    ],
    visualSensory: [
      'Respects system color scheme and forced-colors styling inside native browser pickers while maintaining >= 16px input text.',
      'Plays confirmation/error audio cues only on change/blur commitment, not while stepping individual segments.',
    ],
    cognitivePlatform: [
      'Native date/time inputs follow the user’s OS locale formatting (month/day/year order and 12/24-hour clock) automatically.',
      'Manual check needed: inspect native date/time picker popups at 200%/400% zoom and verify VoiceOver focus return when dismissing OS dialogs.',
    ],
  },
  color: {
    summary:
      'Augments `<input type="color">` with `<label for>`, `<p>` guidance, and an explicit `<output for aria-live="off">` hexadecimal readout.',
    criteria: [
      '1.3.1 Info & Relationships',
      '1.4.1 Use of Color',
      '1.4.6 Contrast (AAA)',
      '2.1.1 Keyboard',
      '2.5.5 Target Size (AAA)',
      '4.1.2 Name, Role, Value',
      '4.1.3 Status Messages',
    ],
    semantics: [
      'Binds `<label for="field-color">` ("Brand accent color") and `<ui-field-description as-child><p>` to the native `<input type="color">`, plus `aria-describedby` status.',
      'Displays a companion `<output for="field-color" aria-live="off">` (`#000000`) showing the exact hexadecimal code beside the color swatch without extra wrapper `<div>`s.',
    ],
    keyboardMotor: [
      'Opens the platform color picker via click, Space, or Enter, with a 54px-tall hit target (`>= 44px`).',
    ],
    visualSensory: [
      'Satisfies WCAG 1.4.1 (Use of Color) by presenting both the color swatch and high-contrast monospace hex notation.',
      'Retains native OS color-picker visibility in forced-colors and dark modes while the surrounding UI uses AAA tokens.',
    ],
    cognitivePlatform: [
      'The initial `#000000` value is sample input data rather than a theme override; hex readout updates immediately on `input` and `change`.',
      'Manual check needed: test native color picker keyboard navigation and screen reader color/hex announcements on macOS, Windows, and iOS Safari.',
    ],
  },
  dial: {
    summary:
      'Shadow-DOM rotary dial backed by a native range input and repeat-enabled step buttons, combining tactile radial feedback with single-tap motor alternatives.',
    criteria: [
      '1.3.1 Info & Relationships',
      '1.4.11 Non-text Contrast',
      '2.1.1 Keyboard',
      '2.4.7 / 2.4.13 Focus',
      '2.5.5 Target Size (AAA)',
      '2.5.7 Dragging Movements',
      '4.1.2 Name, Role, Value',
      '4.1.3 Status Messages',
    ],
    semantics: [
      'Pairs a native `<label for>` and `<output for>` with a native `<input type="range">` so assistive technology exposes standard slider semantics and `aria-valuetext`, binding `aria-describedby` only when an optional `description` attribute or `slot="description"` is supplied.',
      'Form-associated `ElementInternals` preserves `FormData` submission, `form.reset()`, `read-only`, and `disabled` across the Shadow DOM boundary.',
    ],
    keyboardMotor: [
      'Supports exact numeric entry with a labelled native number input, Arrow keys, Page Up/Down, Shift + arrows, Home/End, linear vertical/horizontal pointer dragging, and single-tap `−` / `+` repeat buttons (WCAG 2.5.7).',
      'Step buttons enforce >= 44×44 CSS-pixel targets and keep focus at bounds using `aria-disabled="true"`.',
    ],
    visualSensory: [
      'Draws a high-contrast 270° SVG arc, tick marks, and rotating pointer that adapt to all five themes and `forced-colors: active`.',
      'Pitch-mapped tonal ticks (220 Hz to 880 Hz) accompany value changes when sound is opted in.',
    ],
    cognitivePlatform: [
      'Displays min/max scale endpoints and formatted `<output>` with optional units without shifting layout.',
      'Manual check needed: test VoiceOver adjustable-control swipe gestures and touch dragging on real iOS and Android devices.',
    ],
  },
  toggle: {
    summary:
      'Stateful toggle button that maintains a consistent accessible name while clearly communicating pressed and unpressed states visually, structurally, and audibly.',
    criteria: [
      '1.4.1 Use of Color',
      '1.4.3 / 1.4.6 Contrast (AAA)',
      '2.1.1 Keyboard',
      '2.4.7 / 2.4.13 Focus',
      '2.5.3 Label in Name',
      '2.5.5 Target Size (AAA)',
      '4.1.2 Name, Role, Value',
    ],
    semantics: [
      'Wraps a native `<button type="button">` with `aria-pressed="true" | "false"` managed by `ui-toggle`, keeping the accessible name constant across both states.',
      'Marks the decorative icon with `aria-hidden="true"` so screen readers announce only the text label and pressed state.',
    ],
    keyboardMotor: [
      'Activates identically with pointer click, Space, and Enter, with a minimum 44×44 CSS-pixel touch target.',
    ],
    visualSensory: [
      'Distinguishes pressed state via filled icon geometry, accent surface contrast, and `forced-colors: active` Highlight styling.',
      'Distinct rising "on" and falling "off" cues play when audio is enabled.',
    ],
    cognitivePlatform: [
      'Avoids flipping the visible button text when toggled, preventing ambiguity for screen reader and speech-control users.',
      'Manual check needed: verify pressed-state announcements with NVDA, JAWS, and VoiceOver.',
    ],
  },
  segmented: {
    summary:
      'Single-choice segmented button bar behaving as an accessible radio group with a single tab stop, roving arrow keys, and a sliding high-contrast indicator.',
    criteria: [
      '1.3.1 Info & Relationships',
      '1.4.1 Use of Color',
      '1.4.11 Non-text Contrast',
      '2.1.1 Keyboard',
      '2.5.5 Target Size (AAA)',
      '4.1.2 Name, Role, Value',
      '4.1.3 Status Messages',
    ],
    semantics: [
      'Uses `<ui-field>` with `<ui-field-label as-child><label>` and `<ui-field-description as-child><p>` to name and describe the `radiogroup`.',
      'Each segment exposes radio selection state and updates the polite status region with the selected label.',
    ],
    keyboardMotor: [
      'Provides a single Tab stop into the control and roving Arrow-key navigation between segments.',
      'Every segment maintains >= 44×44 CSS-pixel hit dimensions and wraps gracefully on narrow viewports.',
    ],
    visualSensory: [
      'Combines an accent indicator fill, bold typography, and `forced-colors: active` Highlight styling so selection never relies on color alone.',
      'Indicator slide transitions disable automatically under `prefers-reduced-motion: reduce`.',
    ],
    cognitivePlatform: [
      'Best suited for 2–4 mutually exclusive short options; pitch-indexed audio ticks mirror segment position from left to right.',
      'Manual check needed: confirm arrow-key announcement cadence with VoiceOver and NVDA.',
    ],
  },
  rating: {
    summary:
      'Interactive 5-star rating group built on radio semantics with 44px star targets, hover preview, keyboard adjustment, and pitch-mapped audio cues.',
    criteria: [
      '1.3.1 Info & Relationships',
      '1.4.1 Use of Color',
      '1.4.11 Non-text Contrast',
      '2.1.1 Keyboard',
      '2.5.5 Target Size (AAA)',
      '4.1.2 Name, Role, Value',
      '4.1.3 Status Messages',
    ],
    semantics: [
      'Exposes each star as a labelled radio control inside a named rating group linked to `<ui-field-label>` and `<ui-field-description>`.',
      'Reports the numeric score ("Rated 3 out of 5 stars") in a polite status paragraph.',
    ],
    keyboardMotor: [
      'Single Tab stop enters the rating group; Arrow keys increment or decrement the selected star value.',
      'Every star target is at least 44×44 CSS pixels to prevent adjacent mis-taps.',
    ],
    visualSensory: [
      'Conveys filled vs. unfilled stars through solid fill vs. crisp outline geometry, not color alone, with Highlight mapping in forced-colors mode.',
      'Audio pitch rises across stars 1 to 5 when sound cues are enabled.',
    ],
    cognitivePlatform: [
      'Explicitly states the maximum scale ("out of 5 stars") in both the field description and status text.',
      'Manual check needed: test swipe and tap selection on iOS VoiceOver and Android TalkBack.',
    ],
  },
  combobox: {
    summary:
      'Searchable dropdown pairing a native text input with a filterable listbox popup, 44px toggle button, Escape focus restoration, and pitch-indexed cues.',
    criteria: [
      '1.3.1 Info & Relationships',
      '1.4.11 Non-text Contrast',
      '2.1.1 Keyboard',
      '2.4.7 / 2.4.13 Focus',
      '2.5.5 Target Size (AAA)',
      '4.1.2 Name, Role, Value',
      '4.1.3 Status Messages',
    ],
    semantics: [
      'Associates a native `<label for>` with the `<input>` and links the popup listbox via `aria-controls` and `aria-expanded`.',
      'Excludes decorative checkmarks from the status announcement while reporting the chosen option label.',
    ],
    keyboardMotor: [
      'Typing filters matches live; Down/Up arrows navigate options, Enter commits, and Escape closes the popup while keeping focus on the input.',
      'Both the input, popup trigger button, and every option item meet >= 44px minimum target height.',
    ],
    visualSensory: [
      'Highlighted options display an inset 3px focus outline and soft accent fill; selected options use bold text and a visible checkmark.',
      'Plays a pitch-indexed tick matching the selected option position.',
    ],
    cognitivePlatform: [
      'Shows an explicit empty-state message ("No matching time zones.") when a query matches zero items.',
      'Manual check needed: test virtual cursor + typing interactions in VoiceOver and NVDA.',
    ],
  },
  otp: {
    summary:
      'Segmented verification code input powered by a single native input so paste, autofill, undo, and screen reader editing work reliably across platforms.',
    criteria: [
      '1.3.1 Info & Relationships',
      '1.3.5 Identify Input Purpose',
      '1.4.11 Non-text Contrast',
      '2.1.1 Keyboard',
      '2.5.5 Target Size (AAA)',
      '4.1.2 Name, Role, Value',
      '4.1.3 Status Messages',
    ],
    semantics: [
      'Uses one underlying native input with `autocomplete="one-time-code"` and `inputmode="numeric"` rather than six disconnected inputs.',
      'Decorative separators carry `aria-hidden="true"`, and a polite status region summarizes digits entered without reading back sensitive digits unnecessarily.',
    ],
    keyboardMotor: [
      'Supports full clipboard paste, Backspace, Left/Right navigation, and native undo/redo.',
      'Visual character slots are 44×46 CSS pixels and wrap cleanly at 320px width.',
    ],
    visualSensory: [
      'Highlights the active slot with a 3px focus outline and high-contrast border in all themes and forced-colors mode.',
      'Plays rising pitch ticks as digits fill and a confirmation chime upon reaching all 6 digits.',
    ],
    cognitivePlatform: [
      'Splits the six-digit code into two visual groups of three (3–3) to reduce transcription errors.',
      'Manual check needed: test SMS autofill and paste on iOS Safari and Android Chrome.',
    ],
  },
  accordion: {
    summary:
      'Multi-section collapsible disclosure group pairing semantic heading triggers with synchronized `aria-expanded` state and distinct open/close feedback.',
    criteria: [
      '1.3.1 Info & Relationships',
      '2.1.1 Keyboard',
      '2.4.6 Headings and Labels',
      '2.4.7 / 2.4.13 Focus',
      '2.5.5 Target Size (AAA)',
      '4.1.2 Name, Role, Value',
      '4.1.3 Status Messages',
    ],
    semantics: [
      'Places each native `<button type="button">` inside an `<h3>` heading so screen reader users can scan sections by heading navigation.',
      'Links each trigger to its panel via `aria-controls` and exposes open/closed state with `aria-expanded`.',
    ],
    keyboardMotor: [
      'Tab moves between section headers and Enter or Space toggles the focused panel.',
      'Full-width header buttons meet >= 44px minimum height with generous padding.',
    ],
    visualSensory: [
      'Rotates a decorative chevron icon (`aria-hidden`) to indicate expansion, disabling rotation transitions under `prefers-reduced-motion`.',
      'Plays distinct "on" and "off" audio cues when sections expand or all collapse.',
    ],
    cognitivePlatform: [
      'Keeps section titles concise and announces the expanded section name in the polite status region.',
      'Manual check needed: confirm heading-level navigation and expanded state announcements in VoiceOver and NVDA.',
    ],
  },
  tabs: {
    summary:
      'Tabbed view switcher implementing the WAI-ARIA Tabs pattern with arrow-key roving focus, Home/End shortcuts, and tab-indexed audio cues.',
    criteria: [
      '1.3.1 Info & Relationships',
      '1.4.1 Use of Color',
      '2.1.1 Keyboard',
      '2.4.7 / 2.4.13 Focus',
      '2.5.5 Target Size (AAA)',
      '4.1.2 Name, Role, Value',
      '4.1.3 Status Messages',
    ],
    semantics: [
      'Exposes `role="tablist"` with an accessible name, native `<button>` tabs with `role="tab"` and `aria-selected`, and `role="tabpanel"` regions.',
      'Hides inactive panels with the `hidden` attribute so they are excluded from tab order and the accessibility tree.',
    ],
    keyboardMotor: [
      'Tab enters the active tab and moves next to its panel; Left/Right arrows switch tabs and Home/End jump to the ends.',
      'Every tab button enforces >= 44×44 CSS-pixel minimum dimensions.',
    ],
    visualSensory: [
      'Indicates the active tab with a 3px bottom border, bold weight, and `forced-colors: active` Highlight styling.',
      'Plays a pitch-indexed tick corresponding to the selected tab position.',
    ],
    cognitivePlatform: [
      'Keeps tab labels short and scannable while confirming tab switches in the polite status paragraph.',
      'Manual check needed: verify tablist position announcements ("1 of 3") in NVDA, JAWS, and VoiceOver.',
    ],
  },
  dialog: {
    summary:
      'Modal dialog overlay with labelled title and description, focus containment, Escape dismissal, and reliable focus restoration to the trigger button.',
    criteria: [
      '1.3.1 Info & Relationships',
      '2.1.1 Keyboard',
      '2.1.2 No Keyboard Trap',
      '2.4.3 Focus Order',
      '2.4.7 / 2.4.13 Focus',
      '2.5.5 Target Size (AAA)',
      '4.1.2 Name, Role, Value',
    ],
    semantics: [
      'Exposes `role="dialog"` and `aria-modal="true"` linked to `<ui-dialog-title>` via `aria-labelledby` and `<ui-dialog-description>` via `aria-describedby`.',
      'The `bare` mode hides the title visually but keeps it as the accessible name.',
      'Uses a semantic `<menu>` for dialog actions and reports open/closed state in the polite status region.',
    ],
    keyboardMotor: [
      'Moves focus inside the modal on open, keeps Tab cycling inside the dialog, closes on Escape or backdrop press, and restores focus to the trigger button.',
      'Trigger and close buttons enforce >= 44×44 CSS-pixel touch targets.',
    ],
    visualSensory: [
      'Separates the dialog from background content with a translucent backdrop, high-contrast border, and elevation shadow.',
      'Plays distinct "on" and "off" audio cues on open and close when sound is enabled.',
    ],
    cognitivePlatform: [
      'Provides both an explicit Cancel and Done action so users always have a clear exit path; `confirm` mode keeps the close button when no other close action exists.',
      'Manual check needed: test background inertness and VoiceOver virtual cursor containment on iOS Safari.',
    ],
  },
  popover: {
    summary:
      'Non-modal panel anchored to a trigger button that groups occasional settings behind a compact readout, closing on Escape, outside press or focus leaving, and restoring focus to the trigger.',
    criteria: [
      '1.3.1 Info & Relationships',
      '1.4.13 Content on Hover or Focus',
      '2.1.1 Keyboard',
      '2.1.2 No Keyboard Trap',
      '2.4.3 Focus Order',
      '2.5.5 Target Size (AAA)',
      '4.1.2 Name, Role, Value',
    ],
    semantics: [
      'The trigger exposes `aria-expanded` and `aria-controls`; the panel is `role="dialog"`, named by `<ui-popover-title>`.',
      'Reports open and closed state in the polite status region, named by the `label` attribute.',
    ],
    keyboardMotor: [
      'Opens only on press, never on hover, so the panel cannot appear unasked; moves focus inside on open and back to the trigger on Escape.',
      'Trigger buttons keep >= 44×44 CSS-pixel targets, including icon-only triggers.',
    ],
    visualSensory: [
      'A chevron on the trigger turns when the panel is open; the panel has a high-contrast border and elevation shadow.',
      'The opening animation is skipped under `prefers-reduced-motion`; plays distinct "on" and "off" cues when sound is enabled.',
    ],
    cognitivePlatform: [
      'Keeps the toolbar short by showing the current value on the trigger and the controls that change it one press away.',
      'Manual check needed: confirm screen readers announce the expanded state and the panel name in NVDA, JAWS and VoiceOver.',
    ],
  },
  figure: {
    summary:
      'Wraps native `<figure>`, `<picture>`, `<source>`, `<img>`, and `<figcaption>` with smart `alt` resolution, six container-responsive image placements, and keyboard/button/pointer resizing.',
    criteria: [
      '1.1.1 Non-text Content',
      '1.3.1 Info & Relationships',
      '1.4.6 Contrast (AAA)',
      '1.4.10 Reflow',
      '2.1.1 Keyboard',
      '2.5.5 Target Size (AAA)',
      '2.5.7 Dragging Movements',
      '4.1.2 Name, Role, Value',
      '4.1.3 Status Messages',
    ],
    semantics: [
      'Preserves native `<figure role="figure">` named by `<figcaption>` via `aria-labelledby`, and automatically links `<details class="figure-longdesc">` or `[data-long-description]` via `aria-describedby`.',
      'Smart `alt` engine switches `img.alt` dynamically from matching `<source data-alt>` elements, deduplicates exact matches against `<figcaption>` (`alt=""` so screen readers do not repeat the same sentence twice), honors `decorative` (`alt=""` + `aria-hidden="true"` on `<picture>`), and synthesizes clean fallbacks from captions or filenames when `alt` is omitted.',
      'Broken images render a visible AAA-contrast fallback region showing the resolved text description instead of an empty broken icon.',
    ],
    keyboardMotor: [
      'Provides three synchronized resize methods: a 44×44px pointer/touch drag handle (`role="slider"`), keyboard Arrow/Shift+Arrow/Home/End keys on the handle, and single-tap Narrower/Wider/Reset `<menu>` toolbar buttons (WCAG 2.5.7).',
      'Step buttons stay focusable with `aria-disabled="true"` at min/max bounds, and the optional `zoomable` native `<dialog>` returns focus cleanly to the Inspect button on Escape or Close.',
    ],
    visualSensory: [
      'Container queries (`container: ag-figure-frame / inline-size`) automatically stack `placement="start"` / `end` layouts below 26rem and move `placement="overlay"` captions below the image below 19rem so text is never cramped or clipped.',
      'Smart image loading reserves intrinsic `width`/`height` aspect ratios to prevent layout shift, surfaces a high-contrast native `<progress>` bar (`aria-busy="true"`) during fetch/decode, and applies a smooth decode-gated blur-up fade that disables automatically under `prefers-reduced-motion: reduce`.',
      'Overlay captions sit on a high-contrast surface placard (`>= 7:1` AAA contrast), light/dark `<source>` artwork responds to explicit color-mode toggles as well as OS `prefers-color-scheme`, and resizing plays optional pitch-mapped ticks.',
    ],
    cognitivePlatform: [
      'Width clamps to `min(var(--ag-figure-width), 100%)` so resized figures never cause horizontal overflow at 320px or 200% zoom, and directional keyboard resizing mirrors cleanly in `dir="rtl"`.',
      'Manual check needed: verify `<figure>` landmark announcements, deduplicated `alt` pacing, and `<dialog>` full-size inspection in VoiceOver, NVDA, and TalkBack.',
    ],
  },
};

function escapeHtml(text: string): string {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function formatText(text: string): string {
  return escapeHtml(text).replace(/`([^`]+)`/g, '<code>$1</code>');
}

function renderList(items: readonly string[]): string {
  return items.map(item => `<li>${formatText(item)}</li>`).join('');
}

export function renderAccessibilityBreakdown(slug: ComponentSlug): string {
  const data = accessibilityBreakdowns[slug];
  const cards = [
    { heading: 'Semantics & screen readers', items: data.semantics },
    { heading: 'Keyboard & motor inclusion', items: data.keyboardMotor },
    { heading: 'Visual, contrast & sensory inclusion', items: data.visualSensory },
    { heading: 'Cognitive, language & platform inclusion', items: data.cognitivePlatform },
  ];

  return `
    <section class="a11y-breakdown" aria-labelledby="a11y-breakdown-title">
      <header class="a11y-breakdown-header">
        <p class="eyebrow">Accessibility &amp; inclusion</p>
        <h2 id="a11y-breakdown-title">Accessibility &amp; inclusion considerations</h2>
        <p class="a11y-breakdown-summary">${formatText(data.summary)}</p>
        <ul class="a11y-criteria" aria-label="Relevant WCAG 2.2 criteria">${renderList(data.criteria)}</ul>
      </header>
      <ul class="a11y-breakdown-grid" role="list">
        ${cards.map((card, idx) => `
          <li>
            <article class="a11y-breakdown-card" aria-labelledby="a11y-card-${slug}-${idx}">
              <h3 id="a11y-card-${slug}-${idx}">${card.heading}</h3>
              <ul>${renderList(card.items)}</ul>
            </article>
          </li>
        `).join('')}
      </ul>
    </section>
  `;
}
