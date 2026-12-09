import { createShift, sessionExport } from './shift.mjs?v=phase05';
import { commendationThreshold, createView } from './view.mjs?v=bilingual';
import { connectAudioControls, createAudio, soundForAction } from './audio.mjs?v=bilingual';

import { readLanguage, saveLanguage, translate } from './language.mjs';

const pageTitle = document.title;
const staticCopy = [...document.querySelectorAll('[data-copy], [data-copy-label]')].map(element => ({
  element,
  label: element.hasAttribute('data-copy-label'),
  message: element.hasAttribute('data-copy-label') ? element.getAttribute('aria-label') : element.textContent,
}));
let language = readLanguage();
const t = message => translate(language, message);

function updateLanguage() {
  document.documentElement.lang = language;
  document.title = t(pageTitle);
  for (const { element, label, message } of staticCopy) {
    if (label) element.setAttribute('aria-label', t(message));
    else element.textContent = t(message);
  }
}
updateLanguage();

async function readData(file) {
  const response = await fetch(new URL(`../data/${file}.json`, import.meta.url), { cache: 'no-cache' });
  if (!response.ok) throw new Error(`Could not load ${file} (${response.status})`);
  return response.json();
}

function downloadLog(state) {
  const json = JSON.stringify(sessionExport(state), null, 2);
  const url = URL.createObjectURL(new Blob([json], { type: 'application/json' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = 'useless-department-playtest.json';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function connectParallax(room) {
  const motion = matchMedia('(pointer: fine) and (prefers-reduced-motion: no-preference)');
  room.addEventListener('pointermove', event => {
    if (!motion.matches || event.pointerType !== 'mouse') return;
    const bounds = room.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width - .5;
    const y = (event.clientY - bounds.top) / bounds.height - .5;
    room.style.setProperty('--view-x', `${x * 7}px`);
    room.style.setProperty('--view-y', `${y * 5}px`);
  });
  room.addEventListener('pointerleave', () => {
    room.style.removeProperty('--view-x');
    room.style.removeProperty('--view-y');
  });
}

async function start() {
  const [cases, art, characters] = await Promise.all([
    readData('objects'), readData('scenes'), readData('character_manifest'),
  ]);
  const shift = createShift(cases, () => performance.now());
  const view = createView(cases, art, characters, language);
  const audio = createAudio();
  const game = document.querySelector('#game');
  const room = document.querySelector('#room');
  const audioControls = document.querySelector('#audio-settings');
  connectParallax(room);
  const updateAudioCopy = connectAudioControls(audioControls, audio, t);
  const languageControl = document.querySelector('#language');
  languageControl.value = language;
  languageControl.hidden = false;
  languageControl.addEventListener('change', () => {
    language = languageControl.value;
    saveLanguage(language);
    updateLanguage();
    updateAudioCopy();
    view.setLanguage(language, shift.state);
  });
  let returnFocus;

  view.render(shift.state, false);
  game.querySelector('[data-action="help"]').hidden = false;
  view.dialog.addEventListener('close', () => {
    // The replaced case controls may leave nothing for the native dialog to restore.
    if (!view.dialog.open) {
      audio.setMusicDucked(false);
      if (document.activeElement === document.body) returnFocus?.focus({ preventScroll: true });
    }
  });

  game.addEventListener('click', event => {
    if (audioControls.open && !audioControls.contains(event.target)) audioControls.open = false;
    const control = event.target.closest('button[data-action]');
    if (!control && !view.dialog.open && event.target.closest('.prologue-copy')) view.revealIntro();
    if (!control || event.detail > 1) return;
    const { action, choice } = control.dataset;
    if (action === 'reveal-intro' && !view.dialog.open) {
      view.revealIntro();
      return;
    }

    if (action === 'help' && !view.dialog.open) {
      returnFocus = control;
      control.focus({ preventScroll: true });
      audio.play('page', 0.30);
      view.showHelp();
      return;
    }
    if (action === 'export' && shift.state.phase === 'report' && !view.dialog.open) {
      returnFocus = control;
      control.focus({ preventScroll: true });
      view.showExport();
      return;
    }
    if (action === 'download' && shift.state.phase === 'report' && view.dialog.open && view.dialog.contains(control)) {
      downloadLog(shift.state);
      view.dialog.close();
      return;
    }
    const before = shift.state.efficiency;
    if (view.dialog.open || !shift.act(action, choice)) return;

    const change = shift.state.efficiency - before;
    view.render(shift.state, action !== 'read', action === 'restart' ? 0 : change);
    soundForAction(audio, action, shift.state, room.dataset.scene, commendationThreshold);
    if (action === 'read') {
      audio.setMusicDucked(true);
      returnFocus = game.querySelector('#dossier button[data-action="read"]');
      returnFocus?.focus({ preventScroll: true });
      view.showRecord(shift.state.index, change);
    }
  });
}

start().catch(error => {
  console.error(error);
  const message = document.querySelector('#dossier .paper');
  message.textContent = t('Shift files could not be loaded. Reload the game at its web address to try again.');
});
