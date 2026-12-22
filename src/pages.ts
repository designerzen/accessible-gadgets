export function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

export interface KeyboardShortcut {
  readonly keys: string;
  readonly effect: string;
}

export interface ComponentPage {
  readonly slug: string;
  readonly title: string;
  readonly card: string;
  readonly tag: string;
  readonly primitive: string;
  readonly description: string;
  readonly guidance: { readonly use: string; readonly example: string; readonly instead: string };
  readonly attributes: readonly string[];
  readonly events: readonly string[];
  readonly keyboard: readonly KeyboardShortcut[];
  readonly audioCue: string;
  readonly code: string;
  readonly checks: readonly string[];
}

export const componentPages: readonly ComponentPage[] = [
  {
    slug: 'slider',
    guidance: { use: 'Adjusting a number within a fixed range when relative position matters.', example: 'Set playback volume from 0 to 100%.', instead: 'Use a number input when entering an exact value is the main task.' },
    title: 'Slider',
    card: 'slider',
    tag: '<ag-slider>',
    primitive: 'ui-slider · role="slider"',
    description: 'Shadow-DOM encapsulated, form-associated range slider with native <label>, <output> (plus adaptive inline/below units), increment/decrement step buttons, and boundary announcements.',
    attributes: ['label', 'description (or slot="description")', 'min', 'max', 'step', 'value', 'units', 'unit', 'name', 'form', 'disabled', 'read-only', 'orientation (horizontal / vertical)', 'compact', 'heading'],
    events: ['input (live value)', 'change (committed)', 'valuechange / valuecommit (ui-slider)'],
    keyboard: [
      { keys: 'Left / Down', effect: 'Decrease by one step' },
      { keys: 'Right / Up', effect: 'Increase by one step' },
      { keys: 'Page Down / Page Up', effect: 'Move by a larger step' },
      { keys: 'Home / End', effect: 'Jump to minimum or maximum' },
    ],
    audioCue: 'Pitch-mapped tick from 220 Hz to 880 Hz across the range; focus cue on entry.',
    code: `<ag-slider
  label="Audio output intensity"
  description="Controls master volume for demo audio cues."
  name="intensity"
  min="0"
  max="100"
  step="1"
  value="50"
  units="%"
></ag-slider>

<!-- Compact vertical channel strip: scale, buttons, label, then value. -->
<ag-slider orientation="vertical" compact
  heading="Melody" label="Harmonies"
  name="harmonies" value="25" units="%"
></ag-slider>`,
    checks: [
      'Drag the thumb and check that the value updates before releasing.',
      'Use − / +, arrow keys, Home and End. Confirm the controls stop at the limits.',
      'Try short inline units (%, g, C) and longer units (BPM) below the readout.',
      'Enable sound and compare the low, middle and high pitches.',
    ],
  },
  {
    slug: 'dial',
    guidance: { use: 'Tuning a bounded numeric setting in a compact instrument-style interface.', example: 'Adjust a synthesizer filter frequency.', instead: 'Prefer a slider for an unfamiliar audience or easier comparison along a scale.' },
    title: 'Dial',
    card: 'ag-dial-18',
    tag: '<ag-dial>',
    primitive: 'Shadow DOM rotary SVG + native <input type="range">',
    description: 'Shadow-DOM encapsulated, form-associated rotary dial with 270° arc gauge, exact numeric entry, pointer drag, repeat-enabled − / + step buttons, units, and pitch-mapped audio.',
    attributes: ['label', 'description (or slot="description")', 'compact', 'min', 'max', 'step', 'value', 'units', 'unit', 'name', 'form', 'disabled', 'read-only'],
    events: ['input (live value)', 'change (committed)'],
    keyboard: [
      { keys: 'Left / Down', effect: 'Decrease by one step' },
      { keys: 'Right / Up', effect: 'Increase by one step' },
      { keys: 'Page Down / Page Up / Shift + Arrows', effect: 'Move by a larger step' },
      { keys: 'Home / End', effect: 'Jump to minimum or maximum' },
    ],
    audioCue: 'Pitch-mapped tick from 220 Hz to 880 Hz across the range; focus cue on entry.',
    code: `<ag-dial
  label="Dimmer level"
  description="Adjusts target lamp brightness from 0% to 100%."
  name="dimmer"
  min="0"
  max="100"
  step="1"
  value="50"
  units="%"
></ag-dial>`,
    checks: [
      'Drag up/down or left/right on the dial and check that the arc, pointer, and readout stay in sync.',
      'Type an exact value and press Enter or leave the field. Check that values snap to the configured step and stop at the limits.',
      'Use − / +, arrow keys, Page Up/Down, Home, and End. Confirm the controls stop at the limits.',
      'Enable sound and compare the low, middle, and high pitches across the dial sweep.',
    ],
  },
  {
    slug: 'button',
    guidance: { use: 'Performing a discrete action on the current page.', example: 'Save notification settings.', instead: 'Use a link to navigate, or a toggle button for a persistent pressed state.' },
    title: 'Button',
    card: 'ag-button-02',
    tag: '<ag-button>',
    primitive: 'ui-button · native <button>',
    description: 'Container-responsive, zero-wrapper CSS Grid button with OKLCH light-dark() / color-mix() / contrast-color() styling, dual-layer decorative icons, tactile depth, and live status feedback.',
    attributes: ['variant (primary | secondary | tertiary | ghost | danger | close)', 'icon (named icon, image URL or none; or use a direct child SVG with data-button-icon)', 'icon-position (start | end)', 'align (start | center | end)', 'full-width', 'responsive-icon', 'hue (OKLCH hue angle)', 'disabled / aria-disabled (on native <button>)'],
    events: ['action (ui-button)', 'click (native <button>)', 'feedback (detail: { text })'],
    keyboard: [
      { keys: 'Enter', effect: 'Activate the button' },
      { keys: 'Space', effect: 'Activate the button on key release' },
    ],
    audioCue: 'Soft press click on activation; focus cue on entry.',
    code: `<ag-button>
  <ui-button>
    <button class="primary-button" type="button">Save notification settings</button>
  </ui-button>
  <p data-feedback role="status" aria-atomic="true">Ready to save settings</p>
</ag-button>

<!-- Use primary for the main action, secondary for alternatives, tertiary for quieter actions.
     Danger signals a destructive action; close is a compact named dismissal control. -->
<ag-button variant="tertiary"><button type="button">Remind me later</button></ag-button>
<ag-button variant="close"><button type="button" aria-label="Close notification">Close notification</button></ag-button>
<!-- Custom SVG is decorative; the text supplies the accessible name. -->
<ag-button><button type="button"><svg data-button-icon viewBox="0 0 24 24" fill="none" stroke="currentColor"><circle cx="12" cy="12" r="8" /></svg>Custom action</button></ag-button>
<!-- A relative or HTTPS image URL can also be supplied via icon. -->
<ag-button icon="/icons/star.svg"><button type="button">Favourite</button></ag-button>

<!-- Variants, icon side, text alignment, OKLCH hue & container-query collapse -->
<ag-button variant="ghost" icon="arrow-right" icon-position="end">
  <ui-button><button type="button">Preview digest</button></ui-button>
</ag-button>
<ag-button variant="primary" icon="check" icon-position="start" responsive-icon full-width>
  <ui-button><button type="button">Save changes</button></ui-button>
</ag-button>`,
    checks: [
      'Activate the button with a click, Enter and Space, and confirm Activated increments cleanly.',
      'Drag the Container width slider below 128px and verify the responsive button collapses to a 44×44px icon square while retaining its accessible name.',
      'Check Primary, Secondary, Tertiary, Ghost, Danger, Close, aria-disabled, and custom OKLCH hue states across themes and Light/Dark modes.',
      'Enable sound and listen for the soft press click; verify reduced-motion disables depth motion.',
    ],
  },
  {
    slug: 'checkbox',
    guidance: { use: 'Selecting independent yes/no options, often saved together in a form.', example: 'Choose which email topics to receive.', instead: 'Use radios for one choice; use a switch for an immediately applied on/off setting.' },
    title: 'Checkbox',
    card: 'ag-checkbox-03',
    tag: '<ag-checkbox>',
    primitive: 'ui-checkbox · role="checkbox"',
    description: 'Tri-state capable checkbox wrapped with a native <label>, linked <p> field description, high-contrast indicator, and distinct on/off status cues.',
    attributes: ['name', 'value', 'default-checked', 'checked', 'indeterminate', 'disabled'],
    events: ['checkedchange (ui-checkbox)', 'feedback (detail: { text })'],
    keyboard: [
      { keys: 'Space', effect: 'Toggle between checked and unchecked states' },
    ],
    audioCue: 'Distinct rising "on" tone when checked, falling "off" tone when unchecked, or neutral "select" tone for indeterminate.',
    code: `<ag-checkbox>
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
  <p data-feedback role="status" aria-atomic="true">Not selected</p>
</ag-checkbox>`,
    checks: [
      'Click the checkbox and its text label.',
      'Focus the checkbox and press Space to toggle it.',
      'Check the visible check, status text and distinct on/off sounds.',
    ],
  },
  {
    slug: 'switch',
    guidance: { use: 'Turning a setting on or off immediately.', example: 'Enable desktop break reminders.', instead: 'Use a checkbox when the choice takes effect after submitting a form.' },
    title: 'Switch',
    card: 'ag-switch-04',
    tag: '<ag-switch>',
    primitive: 'ui-switch · role="switch"',
    description: 'Binary toggle switch with native <label> and <p> description, directional thumb travel, RTL mirroring, and On/Off confirmation.',
    attributes: ['name', 'value', 'default-checked', 'checked', 'disabled'],
    events: ['checkedchange (ui-switch)', 'feedback (detail: { text })'],
    keyboard: [
      { keys: 'Space', effect: 'Toggle switch between On and Off' },
    ],
    audioCue: 'Distinct "on" tone when turned on and "off" tone when turned off.',
    code: `<ag-switch>
  <ui-field>
    <label class="choice-label switch-label">
      <span>Enable desktop break reminders</span>
      <ui-switch name="reminders">
        <ui-switch-thumb></ui-switch-thumb>
      </ui-switch>
    </label>
    <ui-field-description as-child>
      <p id="field-reminders-hint">Displays a subtle break reminder every 50 minutes while open.</p>
    </ui-field-description>
  </ui-field>
  <p data-feedback role="status" aria-atomic="true">Off</p>
</ag-switch>`,
    checks: [
      'Click the switch or its label to change the setting.',
      'Use Space to toggle it from the keyboard.',
      'Confirm that thumb position, On / Off text and sound agree.',
    ],
  },
  {
    slug: 'radio',
    guidance: { use: 'Choosing exactly one value from a short, visible list.', example: 'Pick daily, weekly or monthly emails.', instead: 'Use checkboxes for multiple choices or a select for a longer list.' },
    title: 'Radio group',
    card: 'ag-radio-05',
    tag: '<ag-radio>',
    primitive: 'ui-radio-group · fieldset + legend + role="radiogroup"',
    description: 'Single-choice radio group inside a native <fieldset> and <legend> with descriptive hint text, roving arrow-key navigation, and pitch feedback.',
    attributes: ['name', 'default-value', 'value (on group and items)', 'disabled'],
    events: ['valuechange (ui-radio-group)', 'feedback (detail: { text })'],
    keyboard: [
      { keys: 'Tab', effect: 'Enter or leave the radio group as one stop' },
      { keys: 'Arrow keys', effect: 'Move selection between radio options' },
    ],
    audioCue: 'Pitch-indexed tick proportional to the selected option position.',
    code: `<ag-radio>
  <ui-field-set>
    <fieldset>
      <legend id="field-frequency-legend">Email digest frequency</legend>
      <ui-field-description as-child>
        <p id="field-frequency-hint">Choose how often summary emails are sent. Use arrow keys to change selection.</p>
      </ui-field-description>
      <ui-radio-group name="frequency" default-value="weekly" aria-labelledby="field-frequency-legend" aria-describedby="field-frequency-hint">
        <label class="radio-choice">
          <ui-radio value="daily"><ui-radio-indicator></ui-radio-indicator></ui-radio>
          Daily
        </label>
        <label class="radio-choice">
          <ui-radio value="weekly"><ui-radio-indicator></ui-radio-indicator></ui-radio>
          Weekly
        </label>
      </ui-radio-group>
    </fieldset>
  </ui-field-set>
  <p data-feedback role="status" aria-atomic="true">Weekly selected</p>
</ag-radio>`,
    checks: [
      'Select each frequency and confirm only one option is selected.',
      'Tab into the group, then use the arrow keys.',
      'Enable sound and compare pitches across the options.',
    ],
  },
  {
    slug: 'select',
    guidance: { use: 'Choosing one predefined value while saving space.', example: 'Choose a feedback animation speed.', instead: 'Use radios when choices should stay visible, or a combobox when search helps.' },
    title: 'Select',
    card: 'ag-select-06',
    tag: '<ag-select>',
    primitive: 'ui-select · role="combobox" + role="listbox"',
    description: 'Accessible listbox dropdown labeled by a native <label>, with keyboard navigation, Escape focus restoration, and option-indexed pitch feedback.',
    attributes: ['name', 'default-value', 'value', 'disabled', 'value / label (on ui-select-item)'],
    events: ['valuechange (ui-select)', 'feedback (detail: { text })'],
    keyboard: [
      { keys: 'Enter / Space / Arrow Down', effect: 'Open the listbox popup' },
      { keys: 'Up / Down', effect: 'Move highlight across options' },
      { keys: 'Enter', effect: 'Commit the highlighted option' },
      { keys: 'Escape', effect: 'Close the popup and return focus to the trigger' },
    ],
    audioCue: 'Pitch-indexed tick proportional to the selected option index.',
    code: `<ag-select>
  <ui-select name="pace" default-value="steady">
    <ui-select-label as-child><label>Feedback animation pace</label></ui-select-label>
    <ui-select-trigger>
      <button class="select-trigger" type="button" aria-describedby="field-pace-hint">
        <ui-select-value></ui-select-value>
      </button>
    </ui-select-trigger>
    <ui-select-content>
      <ui-select-item value="slow">
        <ui-select-item-text>Relaxed (slower transitions)</ui-select-item-text>
      </ui-select-item>
      <ui-select-item value="steady">
        <ui-select-item-text>Balanced (standard pace)</ui-select-item-text>
      </ui-select-item>
    </ui-select-content>
  </ui-select>
  <p id="field-pace-hint" class="field-hint">Controls how quickly visual feedback transitions respond.</p>
  <p data-feedback role="status" aria-atomic="true">Balanced (standard pace) selected</p>
</ag-select>`,
    checks: [
      'Open the list and choose an option.',
      'Use the keyboard to open, navigate and select; Escape should dismiss the list.',
      'Check the selected label, status and pitch feedback.',
    ],
  },
  {
    slug: 'input',
    guidance: { use: 'Entering a short, single-line text value.', example: 'Enter a display name.', instead: 'Use a textarea for paragraphs, or a dedicated input for numbers, dates or passwords.' },
    title: 'Text input',
    card: 'ag-input-07',
    tag: '<ag-input>',
    primitive: 'ui-input · native <input>',
    description: 'Native text input paired with a native <label for>, descriptive <p> guidance, aria-describedby validation linkage, and commit/blur checks.',
    attributes: ['type', 'placeholder', 'autocomplete', 'maxlength', 'required (on native <input>)', 'name (on ui-field)'],
    events: ['input / change / invalid (native <input>)', 'feedback (detail: { text })'],
    keyboard: [
      { keys: 'Enter / Tab', effect: 'Commit value or move focus to trigger validation' },
    ],
    audioCue: 'Confirmation tone ("select") when valid; distinct error tone when invalid.',
    code: `<ag-input>
  <ui-field name="display-name">
    <ui-field-label as-child><label for="field-display-name">Display name</label></ui-field-label>
    <ui-input>
      <input id="field-display-name" name="display-name" type="text" placeholder="e.g. Alex Rivera" autocomplete="nickname" maxlength="60">
    </ui-input>
    <ui-field-description as-child>
      <p id="field-display-name-hint">Public name shown on comments, up to 60 characters.</p>
    </ui-field-description>
  </ui-field>
  <p data-feedback role="status" aria-atomic="true">Ready for input</p>
</ag-input>`,
    checks: [
      'Type a display name, then Tab out to commit it.',
      'Check that Value accepted appears.',
      'Clear the field and commit again; check the empty state.',
    ],
  },
  {
    slug: 'number',
    guidance: { use: 'Entering or stepping through a numeric quantity, with optional limits.', example: 'Choose 3 tickets from a maximum of 10.', instead: 'Use text for phone numbers, postcodes and identifiers; their digits are not quantities.' },
    title: 'Number input',
    card: 'ag-number-08',
    tag: '<ag-number>',
    primitive: 'native <input type="number"> (+ optional ui-slider)',
    description: 'Native number input with <label for>, 44px step buttons, an optional synchronized range slider (slider attribute), an opt-in text input (text attribute), and value-mapped pitch feedback.',
    attributes: ['slider, text (on ag-number)', 'name, value, min, max, step, disabled, readonly (on input)'],
    events: ['input, change (native)', 'feedback (detail: { text })'],
    keyboard: [
      { keys: 'Up / Down', effect: 'Increment or decrement by one step' },
      { keys: 'Enter / Tab', effect: 'Commit the typed number' },
      { keys: 'Home / End (text option)', effect: 'Jump to the minimum or maximum' },
      { keys: 'Arrow Left / Right / Home / End (slider)', effect: 'Adjust value or jump to bounds via the optional range slider' },
    ],
    audioCue: 'Pitch-mapped tick across [min, max] on every accepted value change.',
    code: `<ag-number slider>
  <label for="field-quantity">Ticket quantity</label>
  <button type="button" data-step="-1" aria-label="Decrease ticket quantity"><span aria-hidden="true">−</span></button>
  <input id="field-quantity" name="quantity" type="number" min="1" max="10" step="1" value="3"
         aria-describedby="field-quantity-hint">
  <button type="button" data-step="1" aria-label="Increase ticket quantity"><span aria-hidden="true">+</span></button>
  <p id="field-quantity-hint">Choose a whole number from 1 to 10 using typing, arrow keys, step buttons, or the optional range slider.</p>
  <p data-feedback role="status" aria-atomic="true">Ticket quantity: 3</p>
</ag-number>

<!-- Opt in to a text field; ag-number adds the spinbutton semantics. -->
<ag-number text>…</ag-number>`,
    checks: [
      'Type a quantity and commit it with Enter.',
      'Try the step buttons, up/down arrow keys, and the optional range slider to confirm two-way synchronization.',
      'Turn on the Text input toggle and repeat the typing, arrow key and step button checks.',
      'Use the Range slider toggle button to hide or show the slider track and confirm values stay between 1 and 10.',
    ],
  },
  {
    slug: 'textarea',
    guidance: { use: 'Entering several lines of plain text.', example: 'Add delivery instructions.', instead: 'Use a text input for a short value or a dedicated editor for formatted documents.' },
    title: 'Textarea',
    card: 'ag-textarea-09',
    tag: '<ag-textarea>',
    primitive: 'ui-textarea · native <textarea>',
    description: 'Multi-line text area with a native <label for>, field guidance, and a visible character counter that announces thresholds and blur totals responsibly.',
    attributes: ['rows', 'maxlength', 'placeholder (on native <textarea>)', 'name (on ui-field)'],
    events: ['input / blur / keydown (native <textarea>)', 'feedback (detail: { text })'],
    keyboard: [
      { keys: 'Enter', effect: 'Insert a new line and play optional newline cue' },
      { keys: 'Tab', effect: 'Leave the field and announce final character count' },
    ],
    audioCue: 'Subtle tone on Enter (non-composing) and error cue at maxlength; avoids per-keystroke audio noise.',
    code: `<ag-textarea>
  <ui-field name="note">
    <ui-field-label as-child><label for="field-note">Delivery instructions</label></ui-field-label>
    <ui-textarea>
      <textarea id="field-note" name="note" rows="3" maxlength="200" placeholder="e.g. Leave package inside the front porch."></textarea>
    </ui-textarea>
    <ui-field-description as-child>
      <p id="field-note-hint">Optional multi-line note, up to 200 characters.</p>
    </ui-field-description>
  </ui-field>
  <p data-feedback aria-live="off">0 / 200 characters</p>
</ag-textarea>`,
    checks: [
      'Type, paste and delete text; check the live character count.',
      'Enable sound and press Enter for a new-line cue.',
      'Reach the 200-character limit and check the capacity feedback.',
    ],
  },
  {
    slug: 'password',
    guidance: { use: 'Entering a secret that should be concealed on screen.', example: 'Enter an account password.', instead: 'Use a verification-code input for a short one-time code, or text for non-secret data.' },
    title: 'Password input',
    card: 'ag-password-10',
    tag: '<ag-password>',
    primitive: 'ui-password-input · native <input type="password|text">',
    description: 'Password entry field with native <label for>, privacy guidance, Caps Lock status indicator, and a stable aria-pressed visibility toggle.',
    attributes: ['name', 'autocomplete', 'placeholder', 'data-capslock (managed by SDK)'],
    events: ['visiblechange (ui-password-input)', 'feedback (detail: { text })'],
    keyboard: [
      { keys: 'Tab', effect: 'Move from password input to Show account password toggle' },
      { keys: 'Enter / Space', effect: 'Toggle password visibility while focused on Show button' },
    ],
    audioCue: 'Plays "on" when shown and "off" when hidden; never sonifies or copies typed characters.',
    code: `<ag-password>
  <ui-field>
    <ui-field-label as-child><label for="field-password">Account password</label></ui-field-label>
    <ui-password-input name="password">
      <input id="field-password" name="password" type="password" autocomplete="new-password" placeholder="At least 12 characters">
      <ui-password-input-toggle><button type="button" aria-label="Show account password">Show</button></ui-password-input-toggle>
    </ui-password-input>
    <ui-field-description as-child>
      <p id="field-password-hint">Use at least 12 characters. Typed characters are never announced or logged.</p>
    </ui-field-description>
  </ui-field>
  <p class="caps-lock-note" data-caps-lock role="status" aria-live="polite"></p>
  <p data-feedback role="status" aria-atomic="true">Password hidden</p>
</ag-password>`,
    checks: [
      'Enter a demo password, then toggle Show account password on and off.',
      'Check that the visible state, pressed state and status text agree without leaking characters.',
      'Use the keyboard to toggle visibility and listen for distinct cues.',
    ],
  },
  {
    slug: 'file',
    guidance: { use: 'Selecting existing local files, with clear type and size limits.', example: 'Attach a text log to a support request.', instead: 'Use text entry for a message; file selection alone does not upload or save anything.' },
    title: 'File input',
    card: 'ag-file-11',
    tag: '<ag-file>',
    primitive: 'ui-file-input · dropzone + native file picker',
    description: 'Local-only file selector pairing a native field label, drag-and-drop region, accessible browse button, validation messages, and removable items.',
    attributes: ['name', 'accept', 'max-size', 'min-size', 'max-files'],
    events: ['valuechange (ui-file-input)', 'reject (validation failure)', 'feedback (detail: { text })'],
    keyboard: [
      { keys: 'Enter / Space', effect: 'Open system file picker on trigger button or remove a selected item' },
    ],
    audioCue: 'Success cue on accepted selection, off cue when cleared, error cue on rejected file.',
    code: `<ag-file>
  <ui-field>
    <ui-field-label as-child><label>Support log attachment</label></ui-field-label>
    <ui-file-input name="attachment" accept=".txt,text/plain" max-size="1048576">
      <ui-file-input-dropzone>
        <p id="ag-file-hint">Plain text (.txt) files up to 1 MB. Drag and drop or browse your device.</p>
        <ui-file-input-trigger><button id="field-attachment-trigger" type="button" aria-describedby="ag-file-hint">Choose text file</button></ui-file-input-trigger>
      </ui-file-input-dropzone>
      <ui-file-input-list aria-label="Selected attachment files"></ui-file-input-list>
    </ui-file-input>
  </ui-field>
  <p data-feedback role="status" aria-atomic="true">No files selected</p>
</ag-file>`,
    checks: [
      'Choose or drop a text file smaller than 1 MB.',
      'Confirm the file name and accepted status, then remove it.',
      'Try an image or oversized file and check rejection feedback.',
    ],
  },
  {
    slug: 'details',
    guidance: { use: 'Revealing one optional block of supporting information.', example: 'Expand an explanation of how a setting works.', instead: 'Keep essential instructions visible; use an accordion for several related disclosures.' },
    title: 'Details and summary',
    card: 'ag-details-12',
    tag: '<ag-details>',
    primitive: 'ui-collapsible · button[aria-expanded] + panel',
    description: 'Disclosure panel exposing aria-expanded and aria-controls state, keyboard toggle support, and synchronized status and audio feedback.',
    attributes: ['default-open', 'open', 'disabled', 'keep-mounted', 'hidden (on ui-collapsible-panel)'],
    events: ['openchange (ui-collapsible)', 'feedback (detail: { text })'],
    keyboard: [
      { keys: 'Enter / Space', effect: 'Toggle panel visibility from trigger button' },
    ],
    audioCue: 'Plays "on" when expanded and "off" when collapsed.',
    code: `<ag-details>
  <ui-collapsible>
    <ui-collapsible-trigger>
      <button class="disclosure-trigger" type="button" aria-expanded="false">How do these controls meet accessibility standards?</button>
    </ui-collapsible-trigger>
    <ui-collapsible-panel keep-mounted hidden>
      <p>Visible native labels, 44px minimum touch targets, complete keyboard operation, and optional sounds.</p>
    </ui-collapsible-panel>
  </ui-collapsible>
  <p data-feedback role="status" aria-atomic="true">Details collapsed</p>
</ag-details>`,
    checks: [
      'Open and close the panel with a pointer.',
      'Focus the summary and use Enter or Space.',
      'Confirm the panel, expanded state, status and audio agree.',
    ],
  },
  {
    slug: 'progress',
    guidance: { use: 'Showing how far an ongoing task has advanced.', example: 'Show a document export reaching 75% complete.', instead: 'Use a meter for a current measurement; avoid percentages when the total work is unknown.' },
    title: 'Progress',
    card: 'ag-progress-13',
    tag: '<ag-progress>',
    primitive: 'ui-progress · role="progressbar"',
    description: 'Determinate progress indicator with semantic <p> label and <menu> action toolbar, speaking only on explicit user-triggered announce events.',
    attributes: ['value (omit for indeterminate)', 'min', 'max'],
    events: ['announce (custom event on <ag-progress>)', 'feedback (detail: { text })'],
    keyboard: [
      { keys: 'Enter / Space', effect: 'Activate the step or reset demo buttons' },
    ],
    audioCue: 'Pitch-mapped tick along [min, max] on announce; success chime at maximum.',
    code: `<ag-progress>
  <ui-progress value="0">
    <ui-progress-label as-child><p>Document export progress</p></ui-progress-label>
    <ui-progress-value data-text="">0%</ui-progress-value>
    <ui-progress-track><ui-progress-indicator></ui-progress-indicator></ui-progress-track>
  </ui-progress>
  <menu class="inline-actions">
    <li><button type="button" data-progress-step>Advance export 25%</button></li>
    <li><button type="button" data-progress-reset>Reset export progress</button></li>
  </menu>
  <p data-feedback role="status" aria-atomic="true">Ready to begin</p>
</ag-progress>`,
    checks: [
      'Advance the task in 25% steps.',
      'Check the live percentage and completion confirmation at 100%.',
      'Reset the task and check it returns to zero.',
    ],
  },
  {
    slug: 'meter',
    guidance: { use: 'Displaying a current numeric measurement within a known range.', example: 'Show 65% of storage capacity in use.', instead: 'Use progress for task completion, or an input when the user should change the value.' },
    title: 'Meter',
    card: 'ag-meter-14',
    tag: '<ag-meter>',
    primitive: 'ui-meter · role="meter"',
    description: 'Scalar gauge with semantic <p> label, bordered track contrast, low/high/optimum semantics, and an explicit on-demand level announcement trigger.',
    attributes: ['value', 'min', 'max', 'low', 'high', 'optimum'],
    events: ['announce (custom event on <ag-meter>)', 'feedback (detail: { text })'],
    keyboard: [
      { keys: 'Enter / Space', effect: 'Activate Announce storage level button to report measurement' },
    ],
    audioCue: 'Pitch-mapped tick representing the current value within [min, max] when announced.',
    code: `<ag-meter>
  <ui-meter value="65" min="0" max="100" low="25" high="80" optimum="30">
    <ui-meter-label as-child><p>Cloud storage used</p></ui-meter-label>
    <ui-meter-value data-text="">65%</ui-meter-value>
    <ui-meter-track><ui-meter-indicator></ui-meter-indicator></ui-meter-track>
  </ui-meter>
  <button type="button" data-meter-listen>Announce storage level</button>
  <p data-feedback role="status" aria-atomic="true">Activate button to announce storage level</p>
</ag-meter>`,
    checks: [
      'Check that the visible level is 65%.',
      'Enable sound and activate Announce storage level.',
      'Check the same measurement is available to a screen reader.',
    ],
  },
  {
    slug: 'link',
    guidance: { use: 'Navigating to a page, resource or location within the page.', example: 'Jump to the Slider example.', instead: 'Use a button to save, submit or change the current interface.' },
    title: 'Link',
    card: 'ag-link-15',
    tag: '<ag-link>',
    primitive: 'native <a> element',
    description: 'Accessible anchor wrapper with automatic link-kind icons (internal, external, anchor, download, contact), optical underlines, hover/active/visited/current/disabled states, automatic new-tab safety & screen-reader hints, and anchor focus management.',
    attributes: ['variant (standalone | action | card | inline | subtle)', 'icon (named icon or URL | none)', 'href / target / download / aria-current / aria-disabled (on native <a>)'],
    events: ['click (native <a>)', 'feedback (detail: { text })'],
    keyboard: [
      { keys: 'Enter', effect: 'Follow the link or transfer focus to an in-page anchor target' },
    ],
    audioCue: 'Confirmation "select" cue when activated; silent on unavailable or current-page links.',
    code: `<ag-link>
  <a class="demo-link" href="#slider">Jump to Slider example</a>
  <p data-feedback role="status" aria-atomic="true">Follow the link to explore</p>
</ag-link>

<!-- Action card, external (auto rel + SR hint), download, inline, current & disabled -->
<ag-link variant="action"><a href="../button/">Explore Button component</a></ag-link>
<ag-link><a href="https://www.w3.org/TR/WCAG22/" target="_blank">WCAG 2.2 Specification</a></ag-link>
<ag-link variant="inline"><a href="#a11y-breakdown-title">accessibility considerations</a></ag-link>`,
    checks: [
      'Tab through each link and confirm the 3px focus outline, contrast halo, and solid thickened underline.',
      'Inspect contextual icons: internal (→), in-page anchor (↓), external (↗ with auto rel="noopener noreferrer" and new-tab SR hint), and download.',
      'Activate the in-page anchor link and verify keyboard focus transfers to the destination heading.',
      'Confirm current-page (aria-current="page") and disabled (aria-disabled="true") links prevent navigation cleanly.',
    ],
  },
  {
    slug: 'date-time',
    guidance: { use: 'Collecting a calendar date or a local clock time.', example: 'Choose an appointment date and start time.', instead: 'Use a number input for a duration; collect a time zone separately when it matters.' },
    title: 'Date and time inputs',
    card: 'ag-input-16',
    tag: '<ag-input>',
    primitive: 'ui-input · fieldset + <input type="date"> / <input type="time">',
    description: 'Native date and time pickers grouped in a <fieldset> with <legend>, explicit <label for> bindings, <p> guidance, and validation feedback.',
    attributes: ['type="date" | "time"', 'min', 'max', 'step', 'required'],
    events: ['change / blur / invalid (native <input>)', 'feedback (detail: { text })'],
    keyboard: [
      { keys: 'Arrow keys / digits', effect: 'Navigate and edit date or time segments' },
      { keys: 'Space / Alt+Down', effect: 'Open native picker popup where supported' },
    ],
    audioCue: 'Confirmation "select" cue when accepted, error cue if invalid.',
    code: `<ui-field-set>
  <fieldset class="date-time-fieldset">
    <legend>Appointment schedule</legend>
    <ag-input>
      <ui-field name="date">
        <ui-field-label as-child><label for="field-date">Appointment date</label></ui-field-label>
        <ui-input><input id="field-date" name="date" type="date"></ui-input>
        <ui-field-description as-child><p id="field-date-hint">Select a calendar date in your local format.</p></ui-field-description>
      </ui-field>
      <p data-feedback role="status" aria-atomic="true">No date selected</p>
    </ag-input>
    <ag-input>
      <ui-field name="time">
        <ui-field-label as-child><label for="field-time">Appointment time</label></ui-field-label>
        <ui-input><input id="field-time" name="time" type="time"></ui-input>
        <ui-field-description as-child><p id="field-time-hint">Select a local start time.</p></ui-field-description>
      </ui-field>
      <p data-feedback role="status" aria-atomic="true">No time selected</p>
    </ag-input>
  </fieldset>
</ui-field-set>`,
    checks: [
      'Choose a date and time with the native pickers or keyboard.',
      'Commit each field and check its acceptance status.',
      'Clear each value and check its empty state.',
    ],
  },
  {
    slug: 'color',
    guidance: { use: 'Choosing a custom colour value.', example: 'Set a brand accent colour.', instead: 'Use labelled presets for a fixed palette; a colour picker does not guarantee accessible contrast.' },
    title: 'Color input',
    card: 'ag-input-17',
    tag: '<ag-input>',
    primitive: 'ui-input · <input type="color">',
    description: 'Native color well with native <label for>, <p> guidance, and a synchronized hexadecimal <output for> readout.',
    attributes: ['type="color"', 'value (hex string)'],
    events: ['input / change (native <input>)', 'feedback (detail: { text })'],
    keyboard: [
      { keys: 'Enter / Space', effect: 'Open the system color picker' },
    ],
    audioCue: 'Confirmation "select" cue when a color selection is committed.',
    code: `<ag-input class="color-field">
  <ui-field name="color">
    <ui-field-label as-child><label for="field-color">Brand accent color</label></ui-field-label>
    <ui-input><input id="field-color" name="color" type="color" value="#000000"></ui-input>
    <output for="field-color" class="color-value" aria-live="off">#000000</output>
    <ui-field-description as-child><p id="field-color-hint">Hexadecimal notation updates beside the color swatch.</p></ui-field-description>
  </ui-field>
  <p data-feedback role="status" aria-atomic="true">Current color: #000000</p>
</ag-input>`,
    checks: [
      'Open the native color picker.',
      'Choose a different color and commit the selection.',
      'Check the swatch, hex output, accepted status and optional sound.',
    ],
  },
  {
    slug: 'toggle',
    guidance: { use: 'Switching an action or mode between pressed and unpressed states.', example: 'Bookmark or unbookmark a guide.', instead: 'Use a regular button for a one-off action, or a switch for an on/off setting.' },
    title: 'Toggle button',
    card: 'ag-toggle-19',
    tag: '<ag-toggle>',
    primitive: 'ui-toggle · native <button aria-pressed>',
    description: 'Stateful press-and-hold toggle button preserving a stable accessible name while reporting pressed state visually, structurally, and audibly.',
    attributes: ['default-pressed', 'pressed', 'disabled'],
    events: ['pressedchange (ui-toggle)', 'feedback (detail: { text })'],
    keyboard: [
      { keys: 'Enter / Space', effect: 'Toggle between pressed and not pressed states' },
    ],
    audioCue: 'Distinct "on" tone when pressed and "off" tone when released.',
    code: `<ag-toggle>
  <ui-toggle>
    <button type="button">
      <ui-toggle-icon aria-hidden="true">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
      </ui-toggle-icon>
      <span>Bookmark guide</span>
    </button>
  </ui-toggle>
  <p data-feedback role="status" aria-atomic="true">Bookmark guide: not pressed</p>
</ag-toggle>`,
    checks: [
      'Activate the toggle button with a click, Enter, and Space.',
      'Check that aria-pressed, filled icon state, status text, and sound agree.',
      'Confirm the button label remains stable in both states.',
    ],
  },
  {
    slug: 'segmented',
    guidance: { use: 'Choosing one of a few short, closely related values.', example: 'Set layout density to compact, comfortable or spacious.', instead: 'Use radios for longer labels or a select when there are too many options to fit.' },
    title: 'Segmented control',
    card: 'ag-segmented-20',
    tag: '<ag-segmented>',
    primitive: 'ui-segmented-control · role="radiogroup" + role="radio"',
    description: 'Single-choice segmented button bar with a native <label>, sliding active indicator, single tab stop, roving arrow keys, and option-indexed pitch feedback.',
    attributes: ['name', 'default-value', 'value', 'orientation', 'disabled'],
    events: ['valuechange (ui-segmented-control)', 'feedback (detail: { text })'],
    keyboard: [
      { keys: 'Tab', effect: 'Enter or leave the segmented control as one stop' },
      { keys: 'Arrow keys', effect: 'Move selection between segments' },
    ],
    audioCue: 'Pitch-indexed tick proportional to the selected segment position.',
    code: `<ag-segmented>
  <ui-field>
    <ui-field-label as-child><label id="field-density-label">Layout density</label></ui-field-label>
    <ui-segmented-control name="density" default-value="comfortable" aria-labelledby="field-density-label" aria-describedby="field-density-hint">
      <ui-segmented-control-indicator></ui-segmented-control-indicator>
      <ui-segmented-control-item value="compact">Compact</ui-segmented-control-item>
      <ui-segmented-control-item value="comfortable">Comfortable</ui-segmented-control-item>
      <ui-segmented-control-item value="spacious">Spacious</ui-segmented-control-item>
    </ui-segmented-control>
    <ui-field-description as-child>
      <p id="field-density-hint">Switch between compact, comfortable, and spacious spacing.</p>
    </ui-field-description>
  </ui-field>
  <p data-feedback role="status" aria-atomic="true">Comfortable selected</p>
</ag-segmented>`,
    checks: [
      'Click each segment and confirm the active indicator moves cleanly.',
      'Tab into the control and switch segments with the arrow keys.',
      'Enable sound and compare the rising pitch across segments.',
    ],
  },
  {
    slug: 'rating',
    guidance: { use: 'Collecting an ordered score on a small, defined scale.', example: 'Rate documentation clarity from 1 to 5 stars.', instead: 'Use labelled radios when each score needs explanation, or a number input for exact measurements.' },
    title: 'Rating',
    card: 'ag-rating-21',
    tag: '<ag-rating>',
    primitive: 'ui-rating · role="radiogroup" + star radios',
    description: 'Accessible 5-star rating control with native field labeling, 44px star targets, hover preview, arrow-key navigation, and pitch-mapped audio per star.',
    attributes: ['name', 'default-value', 'value', 'max', 'step', 'disabled', 'read-only'],
    events: ['valuechange (ui-rating)', 'feedback (detail: { text })'],
    keyboard: [
      { keys: 'Tab', effect: 'Enter or leave the rating group as one stop' },
      { keys: 'Arrow keys', effect: 'Increase or decrease the selected star score' },
    ],
    audioCue: 'Pitch-mapped tick proportional to the chosen star count.',
    code: `<ag-rating>
  <ui-field>
    <ui-field-label as-child><label id="field-rating-label">Documentation clarity</label></ui-field-label>
    <ui-rating name="clarity" max="5" default-value="3" aria-labelledby="field-rating-label" aria-describedby="field-rating-hint">
      <template>
        <ui-rating-item>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
        </ui-rating-item>
      </template>
    </ui-rating>
    <ui-field-description as-child>
      <p id="field-rating-hint">Rate from 1 to 5 stars using pointer or arrow keys.</p>
    </ui-field-description>
  </ui-field>
  <p data-feedback role="status" aria-atomic="true">Rated 3 out of 5 stars</p>
</ag-rating>`,
    checks: [
      'Click different stars and confirm filled stars and status text match.',
      'Tab into the rating and adjust the score with Left and Right arrow keys.',
      'Enable sound and listen for the pitch rising from 1 to 5 stars.',
    ],
  },
  {
    slug: 'combobox',
    guidance: { use: 'Searching a predefined list to choose one value.', example: 'Find a preferred time zone by typing its city.', instead: 'Use a select for a short list; use text input when any value is acceptable.' },
    title: 'Combobox',
    card: 'ag-combobox-22',
    tag: '<ag-combobox>',
    primitive: 'ui-combobox · role="combobox" + filterable listbox',
    description: 'Searchable dropdown pairing a native text input, 44px popup trigger, live option filtering, Escape restoration, and pitch-indexed selection cues.',
    attributes: ['name', 'default-value', 'value', 'disabled', 'allow-custom-value'],
    events: ['valuechange / querychange / openchange (ui-combobox)', 'feedback (detail: { text })'],
    keyboard: [
      { keys: 'Type characters', effect: 'Filter the option list in real time' },
      { keys: 'Up / Down', effect: 'Open popup and highlight matching options' },
      { keys: 'Enter', effect: 'Select the highlighted option' },
      { keys: 'Escape', effect: 'Close the popup and restore focus to the input' },
    ],
    audioCue: 'Pitch-indexed tick proportional to the selected option index.',
    code: `<ag-combobox>
  <ui-combobox name="timezone" default-value="utc">
    <ui-combobox-label as-child><label for="field-timezone">Preferred time zone</label></ui-combobox-label>
    <span class="combobox-row">
      <ui-combobox-input>
        <input id="field-timezone" placeholder="Search time zones…" aria-describedby="field-timezone-hint" />
      </ui-combobox-input>
      <ui-combobox-trigger>
        <button type="button" aria-label="Show time zones"></button>
      </ui-combobox-trigger>
    </span>
    <ui-combobox-content hidden>
      <ui-combobox-empty>No matching time zones.</ui-combobox-empty>
      <ui-combobox-list>
        <ui-combobox-item value="utc" label="UTC (Coordinated Universal Time)">UTC (Coordinated Universal Time)<ui-combobox-item-indicator aria-hidden="true">✓</ui-combobox-item-indicator></ui-combobox-item>
        <ui-combobox-item value="america-ny" label="Eastern Time (New York)">Eastern Time (New York)<ui-combobox-item-indicator aria-hidden="true">✓</ui-combobox-item-indicator></ui-combobox-item>
      </ui-combobox-list>
    </ui-combobox-content>
  </ui-combobox>
  <p id="field-timezone-hint" class="field-hint">Type to filter or open the list to choose a time zone.</p>
  <p data-feedback role="status" aria-atomic="true">UTC (Coordinated Universal Time) selected</p>
</ag-combobox>`,
    checks: [
      'Type a partial query like "Tokyo" and select the filtered match with Enter.',
      'Open the popup via the trigger button and press Escape to close it.',
      'Confirm the selected value, status text, and pitch feedback agree.',
    ],
  },
  {
    slug: 'otp',
    guidance: { use: 'Entering a short verification code with a fixed format.', example: 'Paste a six-digit sign-in code.', instead: 'Use a password input for reusable secrets or text input for identifiers of varying length.' },
    title: 'Verification code',
    card: 'ag-otp-23',
    tag: '<ag-otp>',
    primitive: 'ui-otp-input · single input + visual character slots',
    description: 'Segmented six-digit verification code input backed by a single native input for seamless paste, autofill, undo, and pitch-mapped entry cues.',
    attributes: ['name', 'max-length', 'pattern', 'disabled', 'read-only'],
    events: ['valuechange / valuecommit (ui-otp-input)', 'feedback (detail: { text })'],
    keyboard: [
      { keys: 'Digits 0–9', effect: 'Fill the active slot and advance automatically' },
      { keys: 'Left / Right / Backspace', effect: 'Move between slots or delete digits' },
      { keys: 'Paste (Ctrl/Cmd + V)', effect: 'Fill all slots at once from clipboard' },
    ],
    audioCue: 'Pitch-mapped tick per entered digit; confirmation chime when all 6 digits are complete.',
    code: `<ag-otp>
  <ui-field>
    <ui-field-label as-child><label>Verification code</label></ui-field-label>
    <ui-otp-input name="code" max-length="6" pattern="digits">
      <ui-otp-input-group>
        <ui-otp-input-slot></ui-otp-input-slot>
        <ui-otp-input-slot></ui-otp-input-slot>
        <ui-otp-input-slot></ui-otp-input-slot>
      </ui-otp-input-group>
      <ui-otp-input-separator aria-hidden="true">–</ui-otp-input-separator>
      <ui-otp-input-group>
        <ui-otp-input-slot></ui-otp-input-slot>
        <ui-otp-input-slot></ui-otp-input-slot>
        <ui-otp-input-slot></ui-otp-input-slot>
      </ui-otp-input-group>
    </ui-otp-input>
    <ui-field-description as-child>
      <p id="field-otp-hint">Enter or paste a 6-digit numeric verification code.</p>
    </ui-field-description>
  </ui-field>
  <p data-feedback role="status" aria-atomic="true">0 of 6 digits entered</p>
</ag-otp>`,
    checks: [
      'Type six digits and confirm each slot fills and reports progress.',
      'Paste a 6-digit code and confirm all slots populate at once.',
      'Enable sound and listen for rising ticks ending with a completion chime.',
    ],
  },
  {
    slug: 'accordion',
    guidance: { use: 'Revealing several related sections independently.', example: 'Browse answers to frequently asked questions.', instead: 'Keep essential content visible; use tabs for alternative views of the same subject.' },
    title: 'Accordion',
    card: 'ag-accordion-24',
    tag: '<ag-accordion>',
    primitive: 'ui-accordion · heading + button[aria-expanded] + panel',
    description: 'Multi-section collapsible accordion with semantic heading triggers, 44px hit targets, synchronized aria-expanded state, and open/close audio cues.',
    attributes: ['default-value', 'value', 'multiple', 'collapsible', 'disabled'],
    events: ['valuechange (ui-accordion)', 'feedback (detail: { text })'],
    keyboard: [
      { keys: 'Tab', effect: 'Move between accordion section headers' },
      { keys: 'Enter / Space', effect: 'Expand or collapse the focused section' },
    ],
    audioCue: 'Plays "on" when a section expands and "off" when all sections collapse.',
    code: `<ag-accordion>
  <ui-accordion default-value="audio">
    <ui-accordion-item value="audio">
      <ui-accordion-header>
        <h3><ui-accordion-trigger><button type="button" aria-expanded="true">Audio feedback policy</button></ui-accordion-trigger></h3>
      </ui-accordion-header>
      <ui-accordion-panel>
        <p>Sound cues start muted and only play after explicit opt-in.</p>
      </ui-accordion-panel>
    </ui-accordion-item>
    <ui-accordion-item value="motion">
      <ui-accordion-header>
        <h3><ui-accordion-trigger><button type="button" aria-expanded="false">Reduced motion support</button></ui-accordion-trigger></h3>
      </ui-accordion-header>
      <ui-accordion-panel hidden>
        <p>All transitions and feedback pulses disable automatically when reduced motion is preferred.</p>
      </ui-accordion-panel>
    </ui-accordion-item>
  </ui-accordion>
  <p data-feedback role="status" aria-atomic="true">Audio feedback policy expanded</p>
</ag-accordion>`,
    checks: [
      'Expand and collapse each section using pointer clicks and keyboard.',
      'Check that opening another section updates aria-expanded and status text.',
      'Enable sound and verify distinct open and all-collapsed cues.',
    ],
  },
  {
    slug: 'tabs',
    guidance: { use: 'Switching between related content views in the same space.', example: 'Compare email, SMS and push notification settings.', instead: 'Use links for separate destinations or an accordion when sections need to be read together.' },
    title: 'Tabs',
    card: 'ag-tabs-25',
    tag: '<ag-tabs>',
    primitive: 'ui-tabs · role="tablist" + role="tab" + role="tabpanel"',
    description: 'Tabbed content switcher with arrow-key roving focus, Home/End navigation, clear active indicator border, and tab-indexed pitch feedback.',
    attributes: ['default-value', 'value', 'orientation', 'activation-mode'],
    events: ['valuechange (ui-tabs)', 'feedback (detail: { text })'],
    keyboard: [
      { keys: 'Tab', effect: 'Move between the active tab and its panel content' },
      { keys: 'Left / Right', effect: 'Switch between tabs in the tablist' },
      { keys: 'Home / End', effect: 'Jump to the first or last tab' },
    ],
    audioCue: 'Pitch-indexed tick proportional to the active tab position.',
    code: `<ag-tabs>
  <ui-tabs default-value="email">
    <ui-tabs-list aria-label="Notification channels">
      <ui-tabs-tab value="email"><button type="button">Email</button></ui-tabs-tab>
      <ui-tabs-tab value="sms"><button type="button">SMS</button></ui-tabs-tab>
      <ui-tabs-tab value="push"><button type="button">Push</button></ui-tabs-tab>
    </ui-tabs-list>
    <ui-tabs-panel value="email"><p>Receive structured daily summaries in your inbox.</p></ui-tabs-panel>
    <ui-tabs-panel value="sms" hidden><p>Receive urgent security alerts by text message.</p></ui-tabs-panel>
    <ui-tabs-panel value="push" hidden><p>Receive real-time desktop notifications while signed in.</p></ui-tabs-panel>
  </ui-tabs>
  <p data-feedback role="status" aria-atomic="true">Email tab selected</p>
</ag-tabs>`,
    checks: [
      'Select each tab with a pointer and confirm only its panel is visible.',
      'Focus the active tab and navigate with Left, Right, Home, and End.',
      'Enable sound and listen for distinct pitches per tab.',
    ],
  },
  {
    slug: 'dialog',
    guidance: { use: 'Requesting a brief decision or focused task that interrupts the current flow.', example: 'Review an export summary before continuing.', instead: 'Use inline content for routine information or a full page for a long, complex task.' },
    title: 'Dialog',
    card: 'ag-dialog-26',
    tag: '<ag-dialog>',
    primitive: 'ui-dialog · role="dialog" + modal focus management',
    description: 'Modal dialog with a sticky title bar, close button and footer slots, modes that hide some of that chrome, focus containment, Escape and backdrop dismissal, focus restoration, and open/close cues.',
    attributes: ['mode (standard | confirm | bare)', 'slot="title | close | footer" (children of ui-dialog-content)', 'default-open', 'open', 'modal'],
    events: ['openchange / openchangecomplete (ui-dialog)', 'feedback (detail: { text })'],
    keyboard: [
      { keys: 'Enter / Space', effect: 'Open the dialog from its trigger button' },
      { keys: 'Tab / Shift + Tab', effect: 'Move focus within the open dialog' },
      { keys: 'Escape', effect: 'Close the dialog and return focus to the trigger' },
    ],
    audioCue: 'Plays "on" when the dialog opens and "off" when it closes.',
    code: `<ag-dialog mode="standard">
  <ui-dialog>
    <ui-dialog-trigger>
      <button type="button">Open export summary</button>
    </ui-dialog-trigger>
    <ui-dialog-backdrop hidden></ui-dialog-backdrop>
    <ui-dialog-content hidden>
      <ui-dialog-title slot="title">Export accessibility report</ui-dialog-title>
      <ui-dialog-close slot="close"><button type="button" aria-label="Close dialog">×</button></ui-dialog-close>
      <ui-dialog-description>Your report includes component specs, WCAG criteria, and contrast measurements in plain JSON.</ui-dialog-description>
      <menu slot="footer" class="dialog-actions">
        <li><ui-dialog-close><button type="button">Cancel</button></ui-dialog-close></li>
        <li><ui-dialog-close><button type="button" class="primary-button">Done</button></ui-dialog-close></li>
      </menu>
    </ui-dialog-content>
  </ui-dialog>
  <p data-feedback role="status" aria-atomic="true">Dialog closed</p>
</ag-dialog>`,
    checks: [
      'Open the dialog and confirm focus moves inside the modal.',
      'Compare the confirm mode (no close button) and bare mode (no visible title bar), and confirm each dialog is still announced by its title.',
      'Press Escape or activate Done and confirm focus returns to the trigger button.',
      'Enable sound and verify distinct open and close cues.',
    ],
  },
  {
    slug: 'popover',
    guidance: { use: 'Keeping occasional settings one press away from a compact toolbar readout.', example: 'Show "120 BPM" in a toolbar and open the tempo, swing and clock settings beneath it.', instead: 'Use a dialog when the task needs the person’s full attention, or inline controls when they are adjusted constantly.' },
    title: 'Popover',
    card: 'ag-popover-28',
    tag: '<ag-popover>',
    primitive: 'ui-popover · non-modal disclosure anchored to its trigger',
    description: 'Non-modal panel anchored to a trigger button, for grouped controls behind a compact readout. Escape, an outside press or focus leaving closes it and returns focus to the trigger.',
    attributes: ['label (names the open / closed report)', 'no-caret', 'default-open (ui-popover)', 'side / align (ui-popover-content)'],
    events: ['openchange / openchangecomplete (ui-popover)', 'feedback (detail: { text })'],
    keyboard: [
      { keys: 'Enter / Space', effect: 'Open or close the panel from its trigger button' },
      { keys: 'Tab / Shift + Tab', effect: 'Move through the controls in the panel; leaving it closes the panel' },
      { keys: 'Escape', effect: 'Close the panel and return focus to the trigger' },
    ],
    audioCue: 'Plays "on" when the panel opens and "off" when it closes.',
    code: `<ag-popover label="Tempo settings">
  <ui-popover>
    <ui-popover-trigger>
      <button type="button"><span>120 BPM</span><span class="sr-only">, tempo settings</span></button>
    </ui-popover-trigger>
    <ui-popover-content side="bottom" align="start" hidden>
      <ui-popover-title>Tempo</ui-popover-title>
      <ag-slider label="Tempo" min="40" max="240" value="120" units="BPM" compact></ag-slider>
      <ag-slider label="Swing" min="0" max="100" value="0" units="%" compact></ag-slider>
    </ui-popover-content>
  </ui-popover>
  <p data-feedback role="status" aria-atomic="true" class="sr-only">Tempo settings closed</p>
</ag-popover>`,
    checks: [
      'Open the panel from its trigger and confirm focus moves to the first control inside.',
      'Press Escape and confirm the panel closes and focus returns to the trigger.',
      'Tab past the last control and confirm the panel closes on its own.',
    ],
  },
  {
    slug: 'figure',
    guidance: { use: 'Presenting an image, diagram or chart with a caption and text alternative.', example: 'Inspect a chart at full size.', instead: 'Use text or a table when exact values are the main task; explain essential visual information in text.' },
    title: 'Figure',
    card: 'ag-figure-27',
    tag: '<ag-figure>',
    primitive: 'native <figure> + <picture> + <figcaption> · role="figure"',
    description: 'Configurable, container-responsive, and keyboard/pointer-resizable figure widget with smart alt text, streaming progress-bar image loading, and decode-gated fade-in.',
    attributes: ['placement (top | bottom | start | end | overlay | inset)', 'aspect (auto | 16/9 | 4/3 | 3/2 | 1/1 | 21/9 | 4/5)', 'fit (cover | contain | scale-down | none)', 'focal', 'caption-align (start | center | end)', 'media-ratio', 'fade-duration', 'stream-progress', 'resizable', 'width', 'min-width', 'step', 'zoomable', 'decorative', 'alt'],
    events: ['ag-resize (detail: { widthPercent, widthPx })', 'ag-loadprogress (detail: { state, progress })', 'altchange (detail: { strategy, alt })', 'feedback (detail: { text })'],
    keyboard: [
      { keys: 'Left / Right / Up / Down (on resize handle)', effect: 'Resize figure width by one step (Shift for double step)' },
      { keys: 'Home / End (on resize handle)', effect: 'Jump to minimum or 100% full width' },
      { keys: 'Enter / Space (on toolbar buttons)', effect: 'Step width narrower/wider, reset size, or open full-size preview' },
      { keys: 'Escape (in full-size preview)', effect: 'Close modal preview and return focus to Inspect button' },
    ],
    audioCue: 'Pitch-mapped tick while resizing; "on"/"off" tones when opening or closing full-size preview.',
    code: `<ag-figure placement="top" aspect="16/9" fit="cover" resizable zoomable>
  <figure>
    <picture>
      <source media="(prefers-color-scheme: dark)" data-scheme="dark"
              srcset="diagram-dark.svg"
              data-alt="Dark-mode acoustic pitch curve from 220 Hz to 880 Hz." />
      <img src="diagram-light.svg"
           alt="Light-mode acoustic pitch curve from 220 Hz to 880 Hz."
           width="800" height="450" loading="lazy" decoding="async" />
    </picture>
    <figcaption>
      <strong class="figure-title">Acoustic pitch &amp; contrast telemetry</strong>
      <span class="figure-detail">Art-directed light/dark sources with live resize controls.</span>
    </figcaption>
  </figure>
  <p data-feedback role="status" aria-atomic="true">Figure width: 100%</p>
</ag-figure>`,
    checks: [
      'Switch Image location between Top, Bottom, Start, End, Overlay, and Inset and verify clean layout reflow.',
      'Resize the figure using the drag handle, keyboard Arrow/Home/End keys, and Narrower/Wider/Reset buttons.',
      'Toggle Light and Dark color modes and inspect how <picture> art and the Active smart alt readout update together.',
      'Toggle Decorative mode and open Inspect full size (press Escape to confirm focus returns cleanly).',
    ],
  },
] as const;

export function renderComponentDocs(page: ComponentPage): string {
  const keyboardItems = page.keyboard
    .map(shortcut => `<li><kbd>${escapeHtml(shortcut.keys)}</kbd> — ${escapeHtml(shortcut.effect)}</li>`)
    .join('');

  return `
    <section class="component-docs" aria-labelledby="component-docs-title">
      <h2 id="component-docs-title">Usage &amp; code</h2>
      <dl class="spec-list">
        <dt>Custom element</dt>
        <dd><code>${escapeHtml(page.tag)}</code></dd>
        <dt>Underlying primitive</dt>
        <dd><code>${escapeHtml(page.primitive)}</code></dd>
        <dt>Key attributes</dt>
        <dd>${page.attributes.map(attr => `<code>${escapeHtml(attr)}</code>`).join(', ')}</dd>
        <dt>Events</dt>
        <dd>${page.events.map(evt => `<code>${escapeHtml(evt)}</code>`).join(', ')}</dd>
        <dt>Keyboard interaction</dt>
        <dd><ul class="keyboard-list">${keyboardItems}</ul></dd>
        <dt>Audio feedback</dt>
        <dd>${escapeHtml(page.audioCue)}</dd>
      </dl>
      <header class="code-header">
        <h3 id="component-code-title">Copy-ready example</h3>
        <button type="button" class="copy-code-button" data-copy-code>Copy code</button>
      </header>
      <p class="sr-only" data-copy-status role="status" aria-atomic="true"></p>
      <pre class="code-block"><code data-code-source>${escapeHtml(page.code)}</code></pre>
    </section>
  `;
}
