'use strict';
const menu = document.querySelector('.menu-toggle');
const navigation = document.querySelector('#navigation');
const mobile = window.matchMedia('(max-width: 900px)');
function setMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  navigation.classList.toggle('is-collapsed', !open);
}
menu.hidden = false;
setMenu(!mobile.matches);
mobile.addEventListener('change', () => setMenu(!mobile.matches));
menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') !== 'true'));
navigation.addEventListener('click', event => {
  if (mobile.matches && event.target.closest('a')) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && mobile.matches && menu.getAttribute('aria-expanded') === 'true') {
    setMenu(false);
    menu.focus();
  }
});
const copyButton = document.querySelector('#copy-summary');
const status = document.querySelector('#copy-status');
copyButton.hidden = false;
copyButton.addEventListener('click', async () => {
  const summary = document.querySelector('#share-text');
  try {
    await navigator.clipboard.writeText(summary.textContent);
    status.textContent = 'Le résumé a été copié.';
  } catch {
    const range = document.createRange();
    range.selectNodeContents(summary);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    status.textContent = 'Le résumé est sélectionné. Copiez-le avec le menu de votre appareil.';
  }
});

// Les essais restent locaux ; seules les valeurs acceptées sont mémorisées.
(() => {
  if (new URLSearchParams(location.search).get('reglages') !== '1') return;
  const key = 'falaise-chambois-image-label-moderne-v1';
  const initial = { zoom: 91, radius: 10, y: 0 };
  const limits = { zoom: [70, 150], radius: [0, 35], y: [-25, 25] };
  function valid(value) {
    return value && Object.keys(limits).every(k => typeof value[k] === 'number' && Number.isFinite(value[k]) && value[k] >= limits[k][0] && value[k] <= limits[k][1]);
  }
  let accepted = { ...initial };
  try { const saved = JSON.parse(localStorage.getItem(key)); if (valid(saved)) accepted = saved; } catch {}
  const image = document.querySelector('.image-stage img');
  function apply(value) {
    image.style.setProperty('--label-zoom', value.zoom / 100);
    image.style.setProperty('--label-y', value.y + '%');
    image.style.borderRadius = `${value.radius}% / ${value.radius * 2 / 3}%`;
  }
  apply(accepted);
  const form = document.querySelector('#image-settings');
  const message = document.querySelector('#image-settings-status');
  const inputs = Object.fromEntries(Object.keys(limits).map(k => [k, document.querySelector('#label-' + k)]));
  const values = () => Object.fromEntries(Object.entries(inputs).map(([k, input]) => [k, Number(input.value)]));
  function render(value) {
    for (const k of Object.keys(inputs)) {
      inputs[k].value = value[k];
      document.querySelector('#' + k + '-value').value = value[k] + ' %';
    }
    apply(value);
  }
  form.hidden = false;
  render(accepted);
  const css = document.querySelector('#image-css');
  const copy = document.querySelector('#copy-image-css');
  function clearExport() {
    css.hidden = copy.hidden = document.querySelector('#image-css-label').hidden = true;
  }
  document.querySelector('#close-image-settings').addEventListener('click', () => {
    form.hidden = true;
    for (const property of ['--label-zoom', '--label-y', 'border-radius']) image.style.removeProperty(property);
    const url = new URL(location.href); url.searchParams.delete('reglages'); history.replaceState(null, '', url);
  });
  copy.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(css.value); message.textContent = 'CSS copié. Collez-le dans le chat pour l’intégrer au site.'; }
    catch { css.focus(); css.select(); message.textContent = 'Copiez le CSS sélectionné et collez-le dans le chat.'; }
  });
  form.addEventListener('input', () => { render(values()); clearExport(); message.textContent = 'Aperçu temporaire.'; });
  document.querySelector('#cancel-image-settings').addEventListener('click', () => { render(accepted); clearExport(); message.textContent = 'Retour aux derniers réglages acceptés.'; });
  form.addEventListener('submit', event => {
    event.preventDefault();
    const next = values();
    if (!valid(next)) return;
    accepted = next;
    try { localStorage.setItem(key, JSON.stringify(next)); } catch {}
    css.value = `.image-stage img {\n  --label-zoom: ${next.zoom / 100};\n  --label-y: ${next.y}%;\n  border-radius: ${next.radius}% / ${Number((next.radius * 2 / 3).toFixed(3))}%;\n}`;
    css.hidden = copy.hidden = document.querySelector('#image-css-label').hidden = false;
    message.textContent = 'Réglages acceptés pour cet aperçu. Copiez le CSS dans le chat pour les appliquer au site.';

  });
})();
