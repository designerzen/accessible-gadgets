import { audio } from '../audio';
import { defineFeedback } from './feedback';
import { decorativeIconCss, ICON_ARROW_UP_RIGHT } from './styles';

const LINK_STYLES = `@layer ag-components {
  ag-link a {
    font-size: 0.875rem;
    color: var(--ag-accent, LinkText);
    text-underline-offset: 4px;
    display: inline-flex;
    gap: 10px;
    align-items: center;
    align-self: flex-start;
    min-width: 44px;
    min-height: max(44px, var(--ag-target-size, 44px));
  }
  ag-link a::after {
    ${decorativeIconCss(ICON_ARROW_UP_RIGHT)}
  }
}`;

defineFeedback('ag-link', host => {
  host.listen(host, 'click', event => {
    const link = (event.target as Element).closest('a');
    if (!link) return;
    host.report('Opening link');
    void audio.play('select');
  });
}, LINK_STYLES);
