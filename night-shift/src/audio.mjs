// Sound starts only after the player enables it with a gesture.
export const lobbyMusic = new URL('../assets/audio/lobby-time.mp3', import.meta.url);

export const audioTracks = {
  page: 'page.wav',
  folder: 'folder.wav',
  typewriter: 'typewriter.wav',
  stamp: 'stamp.wav',
  click: 'click.wav',
  reward: 'efficiency.wav',
  commendation: 'commendation.wav',
  intake: 'intake.wav',
  office: 'office.wav',
  conveyor: 'conveyor.wav',
};

const defaultVolume = 0.6;

export function createAudio() {
  let context;
  let master;
  let enabled = false;
  let volume = defaultVolume;
  let requestedBed = null;
  let currentBed;
  let bedRequest = 0;
  let muteRevision = 0;
  let music;
  let musicGain;
  let musicLevel = 0;
  let musicDucked = false;
  let musicFade;
  const buffers = new Map();
  const effects = new Set();

  function load(name) {
    if (!buffers.has(name)) {
      const url = new URL(`../assets/audio/${audioTracks[name]}`, import.meta.url);
      const sound = fetch(url).then(response => {
        if (!response.ok) throw new Error(`Audio file unavailable (${response.status})`);
        return response.arrayBuffer();
      }).then(bytes => context.decodeAudioData(bytes)).catch(error => {
        console.warn(`Sound skipped: ${name}`, error);
        return null;
      });
      buffers.set(name, sound);
    }
    return buffers.get(name);
  }

  function applyMaster() {
    if (!master) return;
    master.gain.setTargetAtTime(enabled ? volume : 0, context.currentTime, 0.012);
  }

  function updateMusic() {
    clearTimeout(musicFade);
    const level = enabled ? musicLevel * (musicDucked ? 0.25 : 1) : 0;
    if (!music) {
      if (!level) return;
      music = new Audio(lobbyMusic.href);
      music.loop = true;
      musicGain = context.createGain();
      musicGain.gain.value = 0;
      context.createMediaElementSource(music).connect(musicGain);
      musicGain.connect(master);
    }
    const now = context.currentTime;
    const ending = enabled && !musicLevel;
    musicGain.gain.setTargetAtTime(level, now, ending ? 0.36 : 0.17);
    if (level) {
      if (music.paused) void music.play().catch(() => {});
    } else {
      musicFade = setTimeout(() => {
        music.pause();
        if (!musicLevel) music.currentTime = 0;
      }, ending ? 1800 : 850);
    }
  }

  function startSound(buffer, level, loop = false, delay = 0) {
    const source = context.createBufferSource();
    const gain = context.createGain();
    source.buffer = buffer;
    source.loop = loop;
    gain.gain.value = level;
    source.connect(gain);
    gain.connect(master);
    source.onended = () => {
      effects.delete(source);
      source.disconnect();
      gain.disconnect();
    };
    source.start(context.currentTime + delay);
    return { source, gain };
  }

  function updateBed() {
    const revision = ++bedRequest;
    const wanted = enabled ? requestedBed : null;
    if (currentBed && currentBed.name === wanted?.name) {
      currentBed.gain.gain.setTargetAtTime(wanted.level, context.currentTime, 0.08);
      return;
    }
    if (currentBed) {
      const now = context.currentTime;
      currentBed.gain.gain.setTargetAtTime(0, now, 0.055);
      currentBed.source.stop(now + 0.25);
      currentBed = undefined;
    }
    if (!wanted) return;
    void load(wanted.name).then(buffer => {
      if (revision !== bedRequest || !buffer) return;
      currentBed = { name: wanted.name, ...startSound(buffer, 0, true) };
      currentBed.gain.gain.setTargetAtTime(wanted.level, context.currentTime, 0.08);
    });
  }

  function play(name, level, delay = 0) {
    if (!enabled) return;
    const revision = muteRevision;
    void load(name).then(buffer => {
      if (buffer && enabled && revision === muteRevision) {
        effects.add(startSound(buffer, level, false, delay).source);
      }
    });
  }

  function setEnabled(value) {
    if (value) {
      const AudioContext = globalThis.AudioContext ?? globalThis.webkitAudioContext;
      if (!AudioContext) return false;
      try {
        if (!context) {
          context = new AudioContext();
          master = context.createGain();
          master.gain.value = 0;
          master.connect(context.destination);
        }
        // Called directly from the enable button, while browser activation is still valid.
        if (context.state !== 'running') void context.resume().catch(() => {});
      } catch {
        return false;
      }
    }
    enabled = value;
    muteRevision += 1;
    applyMaster();
    updateBed();
    updateMusic();
    if (enabled) {
      for (const name of Object.keys(audioTracks)) void load(name);
    } else {
      for (const source of effects) source.stop();
      effects.clear();
    }
    return enabled;
  }

  function setVolume(value) {
    volume = Math.min(1, Math.max(0, value));
    applyMaster();
  }

  function setBed(bed) {
    requestedBed = bed;
    updateBed();
  }

  function setMusicLevel(level) {
    if (musicLevel === level) return;
    musicLevel = level;
    updateMusic();
  }

  function setMusicDucked(ducked) {
    if (musicDucked === ducked) return;
    musicDucked = ducked;
    updateMusic();
  }

  return { setEnabled, setVolume, setBed, setMusicLevel, setMusicDucked, play, get enabled() { return enabled; } };
}

export function soundForAction(audio, action, state, scene, commendationThreshold) {
  const { index, phase, current } = state;

  let bed = null;
  if (phase !== 'welcome' && phase !== 'prologue') {
    if (scene === 'recycling-center') bed = { name: 'conveyor', level: index < 4 ? 0.19 : 0.29 };
    else if (scene === 'inspection-office') bed = { name: 'office', level: index < 4 ? 0.14 : 0.23 };
    else if (scene === 'reception' || scene === 'evaluation-office') bed = { name: 'office', level: 0.11 };
  }
  audio.setBed(bed);
  // Keep one continuous track through the shift and release it when the report opens.
  let musicLevel = 0;
  if (phase === 'briefing' || phase === 'orientation-rules') musicLevel = 0.15;
  else if (phase === 'notice' || phase === 'audit') musicLevel = 0.08;
  else if (phase === 'routing') musicLevel = 0.11;
  else if (['initial', 'investigation', 'review'].includes(phase)) musicLevel = index < 4 ? 0.17 : 0.13;
  audio.setMusicLevel(musicLevel);

  if (action === 'read' || phase === 'audit') {
    audio.play('folder', 0.52);
  } else if (action === 'confirm') {
    audio.play('stamp', 0.52);
    if (current.final === 'recycle') {
      if (index < 10) audio.play('reward', index < 4 ? 0.43 : 0.17, 0.13);
      audio.play('intake', index < 4 ? 0.19 : 0.38, 0.07);
    }
  } else if (phase === 'notice' && state.efficiency >= commendationThreshold) {
    audio.play('commendation', 0.46);
  } else if (action === 'begin' || (action === 'continue' && phase === 'initial' && index < 4)) {
    audio.play('typewriter', 0.34);
  } else if (['start', 'intro-next', 'intro-skip', 'orientation-next'].includes(action)
      || phase === 'notice' || phase === 'report' || phase === 'outcomes') {
    audio.play('page', 0.42);
  } else {
    audio.play('click', 0.30);
  }
}

export function connectAudioControls(controls, audio, t) {
  const toggle = controls.querySelector('#sound-enabled');
  const state = toggle.querySelector('#sound-state');
  const volume = controls.querySelector('#sound-volume');
  const value = controls.querySelector('#sound-percent');

  let stateLabel = 'Off';
  const updateCopy = () => { state.textContent = t(stateLabel); };
  updateCopy();

  toggle.addEventListener('click', () => {
    const requested = !audio.enabled;
    const enabled = audio.setEnabled(requested);
    toggle.setAttribute('aria-checked', String(enabled));
    stateLabel = enabled ? 'On' : requested ? 'Unavailable' : 'Off';
    updateCopy();
    controls.dataset.enabled = String(enabled);
    if (enabled) audio.play('click', 0.32);
  });
  volume.addEventListener('input', () => {
    audio.setVolume(volume.valueAsNumber / 100);
    value.textContent = `${volume.value}%`;
  });
  controls.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || !controls.open) return;
    controls.open = false;
    controls.querySelector('summary').focus();
  });
  controls.hidden = false;
  return updateCopy;
}
