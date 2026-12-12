import { renderAccessibilityBreakdown, type ComponentSlug } from './accessibility-notes';
import { renderDemoMarkup } from './collection-markup';
import { componentPages, escapeHtml, renderComponentDocs } from './pages';
import { colorModes, themes, type ColorMode, type ThemeId } from './theme';

export function renderWidgetCard(slug: string, isStandalone: boolean, basePath: string): string {
  const page = componentPages.find(entry => entry.slug === slug);
  if (!page) return '';
  const demoMarkup = renderDemoMarkup(slug, basePath);
  const sliderClass = slug === 'slider' ? ' slider-card' : '';

  if (isStandalone) {
    return `<article class="widget-card${sliderClass}" id="${page.card}"${slug === 'slider' ? ' tabindex="-1"' : ''}>${demoMarkup}</article>`;
  }

  return `<article class="widget-card${sliderClass}" id="${page.card}" aria-labelledby="card-title-${page.slug}"${slug === 'slider' ? ' tabindex="-1"' : ''}>
    <header class="card-header">
      <h3 id="card-title-${page.slug}">${escapeHtml(page.title)}</h3>
      <code class="component-tag">${escapeHtml(page.tag)}</code>
    </header>
    <dl class="card-guidance">
      <dt>Use for</dt><dd>${escapeHtml(page.guidance.use)}</dd>
      <dt>Example</dt><dd>${escapeHtml(page.guidance.example)}</dd>
      <dt>Instead</dt><dd>${escapeHtml(page.guidance.instead)}</dd>
    </dl>
    ${demoMarkup}
    <details class="card-code">
      <summary>${escapeHtml(page.title)} code example</summary>
      <pre class="code-block"><code>${escapeHtml(page.code)}</code></pre>
    </details>
    <footer class="card-footer">
      <a class="test-page-link" href="${basePath}components/${page.slug}/">Open ${escapeHtml(page.title)} test page</a>
    </footer>
  </article>`;
}

export function renderPageChrome(
  slug?: string,
  options?: { themeId?: ThemeId; colorMode?: ColorMode },
): string {
  const index = slug ? componentPages.findIndex(page => page.slug === slug) : -1;
  const componentPage = index >= 0 ? componentPages[index] : undefined;
  const home = componentPage ? '../../' : './';
  const activeTheme = options?.themeId ?? 'monochrome';
  const activeMode = options?.colorMode ?? 'system';

  const themeOptions = themes
    .map(entry => `<option value="${entry.id}"${entry.id === activeTheme ? ' selected' : ''}>${escapeHtml(entry.label)}</option>`)
    .join('');

  const modeButtons = colorModes
    .map(mode => `<button type="button" data-color-mode="${mode.id}" aria-pressed="${String(mode.id === activeMode)}">${escapeHtml(mode.label)}</button>`)
    .join('');

  const introMarkup = componentPage
    ? `<header class="intro">
        <a class="back-link" href="${home}">← All components</a>
        <h1 id="page-title">${escapeHtml(componentPage.title)}</h1>
        <code class="component-tag">${escapeHtml(componentPage.tag)}</code>
        <p class="page-description">${escapeHtml(componentPage.description)}</p>
      </header>`
    : `<header class="intro">
        <p class="eyebrow">Web Components · UI SDK · Web Audio</p>
        <h1 id="page-title">Accessible Gadgets</h1>
        <p class="page-description">Explore ${componentPages.length} interactive controls. Compare when to use each, try an example, and choose the right gadget for your data.</p>
      </header>`;

  const directoryMarkup = !componentPage
    ? `<nav class="component-directory" aria-labelledby="directory-title">
        <h2 id="directory-title">Component test pages</h2>
        <p>Open any control in its own page with API specs, copyable code, manual checks, and accessibility notes.</p>
        <ul class="directory-list" role="list">
          ${componentPages.map(page => `<li><a href="./components/${page.slug}/"><span>${escapeHtml(page.title)}</span><code aria-hidden="true">${escapeHtml(page.tag)}</code></a></li>`).join('')}
        </ul>
      </nav>`
    : '';

  const collectionHeadingMarkup = componentPage
    ? `<header class="section-heading">
        <h2 id="components-title">Live example</h2>
        <button id="reset-example" type="button">Reset example</button>
      </header>`
    : `<header class="section-heading">
        <h2 id="components-title">Components</h2>
        <p class="collection-count">${componentPages.length} components</p>
      </header>`;

  const playgroundContent = componentPage
    ? renderWidgetCard(componentPage.slug, true, '../')
    : `<ul class="widget-grid" role="list">
        ${componentPages.map(page => `<li${page.slug === 'slider' ? ' class="slider-item"' : ''}>${renderWidgetCard(page.slug, false, './')}</li>`).join('')}
      </ul>`;

  const componentExtrasMarkup = componentPage
    ? `${renderComponentDocs(componentPage)}
      <section class="test-checklist" aria-labelledby="checklist-title">
        <h2 id="checklist-title">Things to check</h2>
        <ul>${componentPage.checks.map(item => `<li>${escapeHtml(item)}</li>`).join('')}</ul>
      </section>
      ${renderAccessibilityBreakdown(componentPage.slug as ComponentSlug)}
      <nav class="page-navigation" aria-label="Component pages">
        <ul class="page-nav-list" role="list">
          ${index > 0 ? `<li class="nav-prev"><a rel="prev" href="../${componentPages[index - 1].slug}/">← ${escapeHtml(componentPages[index - 1].title)}</a></li>` : ''}
          <li class="nav-index"><a href="${home}">Component index</a></li>
          ${index < componentPages.length - 1 ? `<li class="nav-next"><a rel="next" href="../${componentPages[index + 1].slug}/">${escapeHtml(componentPages[index + 1].title)} →</a></li>` : ''}
        </ul>
      </nav>`
    : '';

  return `
    <header class="site-header">
      <a class="wordmark" href="${home}"><span class="brand-mark" aria-hidden="true">ag</span>accessible gadgets</a>
      <a class="source-link" href="https://github.com/designerzen/button-synth">button-synth engine</a>
    </header>
    <main>
      ${introMarkup}
      <form class="preferences-bar" aria-label="Appearance and sound preferences">
        <fieldset class="theme-fieldset">
          <legend class="sr-only">Color theme</legend>
          <label for="theme-select">Color theme</label>
          <select id="theme-select">${themeOptions}</select>
        </fieldset>
        <fieldset class="mode-fieldset">
          <legend>Color mode</legend>
          ${modeButtons}
        </fieldset>
        <fieldset class="sound-fieldset">
          <legend class="sr-only">Sound preferences</legend>
          <label for="cue-volume">Cue volume</label>
          <output for="cue-volume" class="volume-readout" aria-live="off">35%</output>
          <input id="cue-volume" type="range" min="0" max="1" step="0.05" value="0.35" aria-valuetext="35%">
          <button id="sound-toggle" type="button" class="sound-button" aria-pressed="false">Sound cues <span aria-hidden="true">Off</span></button>
        </fieldset>
        <p id="theme-status" class="sr-only" role="status" aria-atomic="true"></p>
        <p id="audio-status" class="sr-only" role="status" aria-atomic="true"></p>
      </form>
      <section id="playground" class="playground" aria-labelledby="components-title" tabindex="-1">
        ${directoryMarkup}
        ${collectionHeadingMarkup}
        ${playgroundContent}
      </section>
      ${componentExtrasMarkup}
    </main>
    <footer class="site-footer">
      <p>Accessible Gadgets</p>
      <p>Web Components · UI SDK · Web Audio</p>
    </footer>
  `;
}

export function renderPageBodyWithSkipLink(
  slug?: string,
  options?: { themeId?: ThemeId; colorMode?: ColorMode },
): string {
  const skipLabel = slug ? 'Skip to component' : 'Skip to components';
  return `<a class="skip-link" href="#playground">${skipLabel}</a>\n${renderPageChrome(slug, options)}`;
}
