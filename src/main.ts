import './components/index';
import { hydrateApp, renderApp } from './app';
import './style.css';

const slug = document.body.dataset.component;
if (document.body.querySelector('main')) {
  hydrateApp(document.body, slug);
} else {
  renderApp(document.body, slug);
}
