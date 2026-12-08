const status = (text: string, id?: string) =>
  `<p${id ? ` id="${id}"` : ''} class="feedback-status" data-feedback role="status" aria-atomic="true">${text}</p>`;

const radioOptions = [
  ['daily', 'Daily'],
  ['weekly', 'Weekly'],
  ['monthly', 'Monthly'],
] as const;

const selectOptions = [
  ['slow', 'Relaxed (slower transitions)'],
  ['steady', 'Balanced (standard pace)'],
  ['fast', 'Brisk (fast response)'],
] as const;

const timezoneOptions = [
  ['utc', 'UTC (Coordinated Universal Time)'],
  ['america-ny', 'Eastern Time (New York)'],
  ['europe-london', 'Greenwich Mean Time (London)'],
  ['asia-tokyo', 'Japan Standard Time (Tokyo)'],
  ['australia-sydney', 'Australian Eastern Time (Sydney)'],
] as const;

const starIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>';

export const demoMarkupBySlug: Record<string, string> = {
  slider: `<ag-slider label="Audio output intensity" value="50" min="0" max="100" step="1" units="%" name="intensity"></ag-slider><fieldset class="slider-units-fieldset"><legend>Output units</legend><button type="button" class="option-toggle" data-slider-unit="%" aria-pressed="true">%</button><button type="button" class="option-toggle" data-slider-unit="g" aria-pressed="false">g</button><button type="button" class="option-toggle" data-slider-unit="C" aria-pressed="false">C</button><button type="button" class="option-toggle" data-slider-unit="BPM" aria-pressed="false">BPM</button><button type="button" class="option-toggle" data-slider-unit="" aria-pressed="false">None</button><label class="slider-units-field" for="slider-units-input"><span>Custom units</span><input id="slider-units-input" type="text" value="%" placeholder="e.g. BPM, C, g" autocomplete="off"></label></fieldset>`,

  dial: `<ag-dial label="Dimmer level" value="50" min="0" max="100" step="1" units="%" name="dimmer"></ag-dial>`,

  button: `<ag-button><ui-button><button class="primary-button" type="button">Save notification settings</button></ui-button>${status('Ready to save settings')}</ag-button>`,

  checkbox: `<ag-checkbox><ui-field><label class="choice-label"><ui-checkbox name="updates"><ui-checkbox-indicator aria-hidden="true">✓</ui-checkbox-indicator></ui-checkbox><span>Receive weekly accessibility release notes</span></label><ui-field-description as-child><p id="field-updates-hint">Sent once a week with a plain-text summary; unsubscribe anytime.</p></ui-field-description></ui-field>${status('Not selected')}</ag-checkbox>`,

  switch: `<ag-switch><ui-field><label class="choice-label switch-label"><span>Enable desktop break reminders</span><ui-switch name="reminders"><ui-switch-thumb></ui-switch-thumb></ui-switch></label><ui-field-description as-child><p id="field-reminders-hint">Displays a subtle break reminder every 50 minutes while open.</p></ui-field-description></ui-field>${status('Off')}</ag-switch>`,

  radio: `<ag-radio><ui-field-set><fieldset><legend id="field-frequency-legend">Email digest frequency</legend><ui-field-description as-child><p id="field-frequency-hint">Choose how often summary emails are sent. Use arrow keys to change selection.</p></ui-field-description><ui-radio-group name="frequency" default-value="weekly" aria-labelledby="field-frequency-legend" aria-describedby="field-frequency-hint">${radioOptions.map(([value, label]) => `<label class="radio-choice"><ui-radio value="${value}"><ui-radio-indicator></ui-radio-indicator></ui-radio>${label}</label>`).join('')}</ui-radio-group></fieldset></ui-field-set>${status('Weekly selected')}</ag-radio>`,

  select: `<ag-select><ui-select name="pace" default-value="steady"><ui-select-label as-child><label>Feedback animation pace</label></ui-select-label><ui-select-trigger><button class="select-trigger" type="button" aria-describedby="field-pace-hint"><ui-select-value></ui-select-value></button></ui-select-trigger><ui-select-content>${selectOptions.map(([value, label]) => `<ui-select-item value="${value}"><ui-select-item-text>${label}</ui-select-item-text><ui-select-item-indicator aria-hidden="true">✓</ui-select-item-indicator></ui-select-item>`).join('')}</ui-select-content></ui-select><p id="field-pace-hint" class="field-hint">Controls how quickly visual feedback transitions respond.</p>${status('Balanced (standard pace) selected')}</ag-select>`,

  input: `<ag-input><ui-field name="display-name"><ui-field-label as-child><label id="field-display-name-label" for="field-display-name">Display name</label></ui-field-label><ui-input><input id="field-display-name" name="display-name" type="text" placeholder="e.g. Alex Rivera" autocomplete="nickname" maxlength="60" aria-describedby="field-display-name-feedback"></ui-input><ui-field-description as-child><p id="field-display-name-hint">Public name shown on comments, up to 60 characters.</p></ui-field-description></ui-field>${status('Ready for input', 'field-display-name-feedback')}</ag-input>`,

  number: `<ag-number slider><label for="field-quantity">Ticket quantity</label><button type="button" data-step="-1" aria-label="Decrease ticket quantity"><span aria-hidden="true">−</span></button><input id="field-quantity" name="quantity" type="number" min="1" max="10" step="1" value="3" aria-describedby="field-quantity-hint"><button type="button" data-step="1" aria-label="Increase ticket quantity"><span aria-hidden="true">+</span></button><p id="field-quantity-hint">Choose a whole number from 1 to 10 using typing, arrow keys, step buttons, or the optional range slider.</p>${status('Ticket quantity: 3')}</ag-number><button type="button" class="option-toggle" data-number-slider-toggle aria-pressed="true">Range slider <span aria-hidden="true">On</span></button><button type="button" class="option-toggle" data-number-text-toggle aria-pressed="false">Text input <span aria-hidden="true">Off</span></button>`,

  textarea: `<ag-textarea><ui-field name="note"><ui-field-label as-child><label id="field-note-label" for="field-note">Delivery instructions</label></ui-field-label><ui-textarea><textarea id="field-note" name="note" rows="3" maxlength="200" placeholder="e.g. Leave package inside the front porch." aria-describedby="field-note-feedback"></textarea></ui-textarea><ui-field-description as-child><p id="field-note-hint">Optional multi-line note, up to 200 characters.</p></ui-field-description></ui-field><p id="field-note-feedback" class="feedback-status" data-feedback aria-live="off">0 / 200 characters</p></ag-textarea>`,

  password: `<ag-password><ui-field><ui-field-label as-child><label id="field-password-label" for="field-password">Account password</label></ui-field-label><ui-password-input name="password"><input id="field-password" name="password" type="password" autocomplete="new-password" placeholder="At least 12 characters"><ui-password-input-toggle><button type="button" aria-label="Show account password">Show</button></ui-password-input-toggle></ui-password-input><ui-field-description as-child><p id="field-password-hint">Use at least 12 characters. Typed characters are never announced or logged.</p></ui-field-description></ui-field><p class="caps-lock-note" data-caps-lock role="status" aria-live="polite"></p>${status('Password hidden')}</ag-password>`,

  file: `<ag-file><ui-field><ui-field-label as-child><label id="field-attachment-label">Support log attachment</label></ui-field-label><ui-file-input name="attachment" accept=".txt,text/plain" max-size="1048576"><ui-file-input-dropzone><p id="ag-file-hint">Plain text (.txt) files up to 1 MB. Drag and drop or browse your device.</p><ui-file-input-trigger><button id="field-attachment-trigger" type="button" aria-describedby="ag-file-hint">Choose text file</button></ui-file-input-trigger></ui-file-input-dropzone><ui-file-input-list aria-label="Selected attachment files"><template><ui-file-input-item><span data-file="name"></span><ui-file-input-item-remove><button type="button">Remove</button></ui-file-input-item-remove></ui-file-input-item></template></ui-file-input-list></ui-file-input></ui-field>${status('No files selected')}</ag-file>`,

  details: `<ag-details><ui-collapsible><ui-collapsible-trigger><button class="disclosure-trigger" type="button" aria-expanded="false">How do these controls meet accessibility standards?</button></ui-collapsible-trigger><ui-collapsible-panel keep-mounted hidden><p>Visible native labels, 44px minimum touch targets, complete keyboard operation, AAA text contrast across five themes, and optional Web Audio cues paired with visible status regions.</p></ui-collapsible-panel></ui-collapsible>${status('Details collapsed')}</ag-details>`,

  progress: `<ag-progress><ui-progress value="0"><ui-progress-label as-child><p>Document export progress</p></ui-progress-label><ui-progress-value data-text="">0%</ui-progress-value><ui-progress-track><ui-progress-indicator></ui-progress-indicator></ui-progress-track></ui-progress><menu class="inline-actions"><li><button type="button" data-progress-step>Advance export 25%</button></li><li><button type="button" data-progress-reset>Reset export progress</button></li></menu>${status('Ready to begin')}</ag-progress>`,

  meter: `<ag-meter><ui-meter value="65" min="0" max="100" low="25" high="80" optimum="30"><ui-meter-label as-child><p>Cloud storage used</p></ui-meter-label><ui-meter-value data-text="">65%</ui-meter-value><ui-meter-track><ui-meter-indicator></ui-meter-indicator></ui-meter-track></ui-meter><button type="button" data-meter-listen>Announce storage level</button>${status('Activate button to announce storage level')}</ag-meter>`,

  link: `<ag-link><a class="demo-link" href="#slider">Jump to Slider example</a>${status('Follow the link to explore')}</ag-link>`,

  'date-time': `<ui-field-set><fieldset class="date-time-fieldset"><legend>Appointment schedule</legend><ag-input><ui-field name="date"><ui-field-label as-child><label id="field-date-label" for="field-date">Appointment date</label></ui-field-label><ui-input><input id="field-date" name="date" type="date" aria-describedby="field-date-feedback"></ui-input><ui-field-description as-child><p id="field-date-hint">Select a calendar date in your local format.</p></ui-field-description></ui-field>${status('No date selected', 'field-date-feedback')}</ag-input><ag-input><ui-field name="time"><ui-field-label as-child><label id="field-time-label" for="field-time">Appointment time</label></ui-field-label><ui-input><input id="field-time" name="time" type="time" aria-describedby="field-time-feedback"></ui-input><ui-field-description as-child><p id="field-time-hint">Select a local start time.</p></ui-field-description></ui-field>${status('No time selected', 'field-time-feedback')}</ag-input></fieldset></ui-field-set>`,

  color: `<ag-input class="color-field"><ui-field name="color"><ui-field-label as-child><label id="field-color-label" for="field-color">Brand accent color</label></ui-field-label><ui-input><input id="field-color" name="color" type="color" value="#000000" aria-describedby="field-color-feedback"></ui-input><output for="field-color" class="color-value" data-color-value aria-live="off">#000000</output><ui-field-description as-child><p id="field-color-hint">Hexadecimal notation updates beside the color swatch.</p></ui-field-description></ui-field>${status('Current color: #000000', 'field-color-feedback')}</ag-input>`,

  toggle: `<ag-toggle><ui-toggle><button type="button"><ui-toggle-icon aria-hidden="true">${starIcon}</ui-toggle-icon><span>Bookmark guide</span></button></ui-toggle>${status('Bookmark guide: not pressed')}</ag-toggle>`,

  segmented: `<ag-segmented><ui-field><ui-field-label as-child><label id="field-density-label">Layout density</label></ui-field-label><ui-segmented-control name="density" default-value="comfortable" aria-labelledby="field-density-label" aria-describedby="field-density-hint"><ui-segmented-control-indicator></ui-segmented-control-indicator><ui-segmented-control-item value="compact">Compact</ui-segmented-control-item><ui-segmented-control-item value="comfortable">Comfortable</ui-segmented-control-item><ui-segmented-control-item value="spacious">Spacious</ui-segmented-control-item></ui-segmented-control><ui-field-description as-child><p id="field-density-hint">Switch between compact, comfortable, and spacious spacing.</p></ui-field-description></ui-field>${status('Comfortable selected')}</ag-segmented>`,

  rating: `<ag-rating><ui-field><ui-field-label as-child><label id="field-rating-label">Documentation clarity</label></ui-field-label><ui-rating name="clarity" max="5" default-value="3" aria-labelledby="field-rating-label" aria-describedby="field-rating-hint"><template><ui-rating-item>${starIcon}</ui-rating-item></template></ui-rating><ui-field-description as-child><p id="field-rating-hint">Rate from 1 to 5 stars using pointer or arrow keys.</p></ui-field-description></ui-field>${status('Rated 3 out of 5 stars')}</ag-rating>`,

  combobox: `<ag-combobox><ui-combobox name="timezone" default-value="utc"><ui-combobox-label as-child><label for="field-timezone">Preferred time zone</label></ui-combobox-label><span class="combobox-row"><ui-combobox-input><input id="field-timezone" placeholder="Search time zones…" aria-describedby="field-timezone-hint"></ui-combobox-input><ui-combobox-trigger><button type="button" aria-label="Show time zones"></button></ui-combobox-trigger></span><ui-combobox-content hidden><ui-combobox-empty>No matching time zones.</ui-combobox-empty><ui-combobox-list>${timezoneOptions.map(([value, label]) => `<ui-combobox-item value="${value}" label="${label}">${label}<ui-combobox-item-indicator aria-hidden="true">✓</ui-combobox-item-indicator></ui-combobox-item>`).join('')}</ui-combobox-list></ui-combobox-content></ui-combobox><p id="field-timezone-hint" class="field-hint">Type to filter or open the list to choose a time zone.</p>${status('UTC (Coordinated Universal Time) selected')}</ag-combobox>`,

  otp: `<ag-otp><ui-field><ui-field-label as-child><label>Verification code</label></ui-field-label><ui-otp-input name="code" max-length="6" pattern="digits"><ui-otp-input-group><ui-otp-input-slot></ui-otp-input-slot><ui-otp-input-slot></ui-otp-input-slot><ui-otp-input-slot></ui-otp-input-slot></ui-otp-input-group><ui-otp-input-separator aria-hidden="true">–</ui-otp-input-separator><ui-otp-input-group><ui-otp-input-slot></ui-otp-input-slot><ui-otp-input-slot></ui-otp-input-slot><ui-otp-input-slot></ui-otp-input-slot></ui-otp-input-group></ui-otp-input><ui-field-description as-child><p id="field-otp-hint">Enter or paste a 6-digit numeric verification code.</p></ui-field-description></ui-field>${status('0 of 6 digits entered')}</ag-otp>`,

  accordion: `<ag-accordion><ui-accordion default-value="audio"><ui-accordion-item value="audio"><ui-accordion-header><h3><ui-accordion-trigger><button type="button" aria-expanded="true">Audio feedback policy</button></ui-accordion-trigger></h3></ui-accordion-header><ui-accordion-panel><p>Sound cues start muted and only play after explicit opt-in.</p></ui-accordion-panel></ui-accordion-item><ui-accordion-item value="motion"><ui-accordion-header><h3><ui-accordion-trigger><button type="button" aria-expanded="false">Reduced motion support</button></ui-accordion-trigger></h3></ui-accordion-header><ui-accordion-panel hidden><p>All transitions and feedback pulses disable automatically when reduced motion is preferred.</p></ui-accordion-panel></ui-accordion-item><ui-accordion-item value="contrast"><ui-accordion-header><h3><ui-accordion-trigger><button type="button" aria-expanded="false">Theme contrast target</button></ui-accordion-trigger></h3></ui-accordion-header><ui-accordion-panel hidden><p>All five built-in themes maintain AAA text contrast and clear control boundaries in light and dark modes.</p></ui-accordion-panel></ui-accordion-item></ui-accordion>${status('Audio feedback policy expanded')}</ag-accordion>`,

  tabs: `<ag-tabs><ui-tabs default-value="email"><ui-tabs-list aria-label="Notification channels"><ui-tabs-tab value="email"><button type="button">Email</button></ui-tabs-tab><ui-tabs-tab value="sms"><button type="button">SMS</button></ui-tabs-tab><ui-tabs-tab value="push"><button type="button">Push</button></ui-tabs-tab></ui-tabs-list><ui-tabs-panel value="email"><p>Receive structured daily summaries in your inbox.</p></ui-tabs-panel><ui-tabs-panel value="sms" hidden><p>Receive urgent security alerts by text message.</p></ui-tabs-panel><ui-tabs-panel value="push" hidden><p>Receive real-time desktop notifications while signed in.</p></ui-tabs-panel></ui-tabs>${status('Email tab selected')}</ag-tabs>`,

  dialog: `<ag-dialog><ui-dialog><ui-dialog-trigger><button type="button">Open export summary</button></ui-dialog-trigger><ui-dialog-backdrop hidden></ui-dialog-backdrop><ui-dialog-content hidden><ui-dialog-title>Export accessibility report</ui-dialog-title><ui-dialog-description>Your report includes component specs, WCAG criteria, and contrast measurements in plain JSON.</ui-dialog-description><menu class="dialog-actions"><li><ui-dialog-close><button type="button">Cancel</button></ui-dialog-close></li><li><ui-dialog-close><button type="button" class="primary-button">Done</button></ui-dialog-close></li></menu></ui-dialog-content></ui-dialog>${status('Dialog closed')}</ag-dialog>`,
};

export function renderDemoMarkup(slug: string, basePath = './'): string {
  const raw = demoMarkupBySlug[slug] ?? '';
  if (slug === 'slider') {
    const href = basePath === '../' ? './compact/' : './components/slider/compact/';
    return `${raw}<p><a class="test-page-link" href="${href}">Try the compact vertical slider variant →</a></p>`;
  }
  if (slug === 'link' && basePath === '../') {
    return raw
      .replace('href="#slider"', 'href="../slider/"')
      .replace('Jump to Slider example', 'Open Slider test page');
  }
  return raw;
}
