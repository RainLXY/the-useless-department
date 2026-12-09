import { decisionPoints, grade, hasRecordAccess, memoryCost, startingEfficiency, totals } from './shift.mjs?v=phase05';
import { localizeCase, translate } from './language.mjs';
import { prologuePages } from './onboarding.mjs';
import { captureDeparture, createIntroReveal, showDeparture, swapCast } from './motion.mjs';

export const commendationThreshold = 120;

const escapeText = value => String(value).replace(/[&<>"']/g, char =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
const image = (file, className = '', alt = '') =>
  `<img class="${className}" src="./${escapeText(file)}" alt="${escapeText(alt)}">`;
const button = (action, label, primary = false, choice = '') =>
  `<button type="button" class="button${primary ? ' primary' : ''}" data-action="${action}"${choice ? ` data-choice="${choice}"` : ''}>${label}</button>`;
const points = number => number < 0 ? `−${-number}` : String(number);
const delta = number => number > 0 ? `+${number}` : points(number);
const opposite = choice => choice === 'keep' ? 'recycle' : 'keep';
const objectBase = (basePct, id) => basePct?.[id] ?? 76;
// Older scene manifests leave supervisor placement to the renderer.
const defaultSupervisorPlacement = {
  reception: { leftPct: 66, bottomPct: 40, widthPct: 25 },
  'evaluation-office': { leftPct: 57, bottomPct: 41.5, widthPct: 25 },
};

const sceneNames = {
  reception: 'Reception',
  'inspection-office': 'Inspection Office',
  'recycling-center': 'Recycling Center',
  'secret-museum': 'Secret Museum',
  'evaluation-office': 'Evaluation Office',
};

function figure(item) {
  return `<figure class="object-frame">${image(item.asset, '', item.name)}</figure>`;
}

function canvasPosition(x, y, canvas) {
  return `left:${x / canvas.width * 100}%;top:${y / canvas.height * 100}%`;
}

function museumGlass(settings, canvas) {
  return settings.displays.map(display => {
    const [x, y, width] = display.glassMount;
    const [cropX, cropY, cropWidth, cropHeight] = display.glassCrop;
    return `<div class="museum-glass" style="${canvasPosition(x, y, canvas)};width:${width / canvas.width * 100}%;aspect-ratio:${cropWidth} / ${cropHeight}">
      <img alt="" src="./${escapeText(settings.foreground)}" style="width:${canvas.width / cropWidth * 100}%;left:-${cropX / cropWidth * 100}%;top:-${cropY / cropHeight * 100}%">
    </div>`;
  }).join('');
}

function sceneFor(state) {
  switch (state.phase) {
    case 'prologue': return prologuePages[state.introIndex].background;
    case 'welcome':
    case 'orientation-rules':
    case 'briefing': return 'reception';
    case 'routing': return state.current.final === 'keep' ? 'secret-museum' : 'recycling-center';
    case 'collection': return 'secret-museum';
    case 'report':
    case 'outcomes': return 'evaluation-office';
    default: return 'inspection-office';
  }
}

export function createView(cases, art, characters, initialLanguage = 'en') {
  const byId = new Map(cases.map(item => [item.id, item]));
  const sprites = new Map(characters.map(sprite => [sprite.file, sprite]));
  const room = document.querySelector('#room');
  const dossier = document.querySelector('#dossier');
  const controls = document.querySelector('#controls');
  const score = document.querySelector('#efficiency');
  const feedback = document.querySelector('#score-feedback');
  const progress = document.querySelector('#case-progress');
  const dialog = document.querySelector('#record-dialog');
  const frame = document.querySelector('#game');
  const stage = document.querySelector('.play-stage');
  const intro = createIntroReveal(() => {
    if (document.activeElement?.dataset.action === 'reveal-intro') {
      controls.querySelector('[data-action="intro-next"]')?.focus({ preventScroll: true });
    }
  });
  let sceneId;
  let language = initialLanguage;
  const t = (message, values) => translate(language, message, values);
  const caseFor = item => localizeCase(language, item);

  const decisionLabel = choice => `${t(choice.toUpperCase())} <span>${delta(decisionPoints[choice])}</span>`;
  const recordLabel = item => item.recordType === 'owner-note-only' ? t("Owner’s note") : t("Personal record");
  const provenance = item => item.provenance === 'week08' ? t("Adapted from the artist’s Week 08 clay practice. Object shown as an illustration.") : t("Fictional owner record.");

  const supervisorSpeaker = expression => `<div class="orientation-speaker">
    ${image(`assets/characters/supervisor_${expression}.png`, 'supervisor-portrait')}
    <span class="eyebrow">${t("Supervisor")}</span>
  </div>`;

  function paper(scene, title, content, className = '', eyebrow = t(sceneNames[scene])) {
    return `<div class="paper ${className}">
      <div class="eyebrow">${eyebrow}</div>
      <h1 id="screen-title" tabindex="-1">${escapeText(title)}</h1>
      ${content}
    </div>`;
  }

  function workRules() {
    return `<dl class="work-rules">
      <div><dt>${t("Keep · {points} points", { points: delta(decisionPoints.keep) })}</dt><dd>${t("Keeping an object requires additional storage and administrative resources.")}</dd></div>
      <div><dt>${t("Recycle · {points} points", { points: delta(decisionPoints.recycle) })}</dt><dd>${t("Recycling reduces unnecessary inventory and saves resources.")}</dd></div>
      <div><dt>${t("Read memory · {points} points once", { points: delta(memoryCost) })}</dt><dd>${t("Accessing personal records requires additional processing time.")}</dd></div>
    </dl>`;
  }

  function firstCaseGuide(state) {
    if (state.index !== 0) return '';
    const instruction = {
      initial: t("Check the image, usefulness score, and official record. Then choose Keep or Recycle. This choice is provisional."),
      investigation: t("Read Memory costs {points} efficiency points when opened. Skip Record is free.", { points: -memoryCost }),
      review: state.current.changed
        ? t("Confirm the revised choice to file it and apply its points.")
        : t("Keep your initial choice or change it once. Confirm Decision applies the points."),
    }[state.phase];
    return `<aside class="case-guide" aria-label="${t("First-case guidance")}"><p>${instruction}</p></aside>`;
  }

  function record(item) {
    return `<blockquote class="memory-copy">${escapeText(item.personalRecord)}</blockquote>
      <p class="record-source">${provenance(item)}${item.recordType === 'owner-note-only' ? t(" The envelope remains sealed.") : ''}</p>`;
  }

  function museumShelf(entries, byId, basePct, latest) {
    if (!entries.length) return `<p class="empty-shelf">${t("No objects were transferred to the museum.")}</p>`;
    return `<ul class="shelf">${entries.map(entry => {
      const item = caseFor(byId.get(entry.caseId));
      return `<li${entry.caseId === latest ? ' class="latest-exhibit"' : ''}>
        <div class="shelf-glass" style="--object-base:${objectBase(basePct, item.id)}%">${image(item.asset)}</div>
        <div class="shelf-label"><span class="exhibit-id">${escapeText(item.id)}</span> ${escapeText(item.name)}</div></li>`;
    }).join('')}</ul>`;
  }

  function outcomeGroup(label, entries, byId) {
    return `<section class="outcome-group"><h2>${label} <span>${entries.length}</span></h2>
      ${entries.length ? `<ul>${entries.map(entry => {
        const item = caseFor(byId.get(entry.caseId));
        const source = entry.voluntary && entry.audited ? t("Read and disclosed in audit") :
          entry.voluntary ? t("Read during inspection") : t("Disclosed in audit");
        const disclosed = hasRecordAccess(entry);
        return `<li>
          <div class="outcome-object">${image(item.asset)}<div>
            <span class="eyebrow">${t("Case {id}", { id: escapeText(item.id) })}</span>
            <h3>${escapeText(item.name)}</h3>
          </div></div>
          ${disclosed ? `<details><summary>${t("{record} · {source} · Free", { record: recordLabel(item), source })}</summary>${record(item)}</details>` :
            `<p class="record-source">${t("{record} unopened.", { record: recordLabel(item) })}${item.recordType === 'owner-note-only' ? t(" The envelope remains sealed.") : ''}</p>`}
        </li>`;
      }).join('')}</ul>` : `<p>${t("No objects in this group.")}</p>`}</section>`;
  }

  function character(name, position) {
    const file = `assets/characters/${name}.png`;
    const { canvas: [width, height] } = sprites.get(file);
    return `<img alt="" class="room-character" data-pose="${name}" src="./${file}" style="--sprite-x:${position.leftPct}%;--sprite-bottom:${position.bottomPct}%;--sprite-width:${position.widthPct}%;transform:${position.transform ?? 'translateX(-50%)'}" width="${width}" height="${height}">`;
  }

  function drawRoom(scene, state, item) {
    const settings = art.scenes[scene];
    const [width, height] = [art.canvas.width, art.canvas.height];
    if (scene !== sceneId) {
      room.dataset.scene = scene;
      room.innerHTML = `<div class="room-art" style="--canvas-ratio:${width / height}">
        ${image(settings.background, 'room-background')}
        <div class="room-cast"></div><div class="room-transfer"></div>
        ${settings.displays ? museumGlass(settings, art.canvas) : settings.foreground ? image(settings.foreground, 'room-foreground') : ''}
        ${settings.displays ? '<div class="museum-labels"></div>' : ''}
        ${settings.counterCut ? `<img class="room-foreground room-counter" src="./${escapeText(settings.background)}" alt="" style="clip-path:polygon(${settings.counterCut})">` : ''}
      </div><span class="room-plaque">${t(sceneNames[scene])}</span>`;
      sceneId = scene;
    }
    let actor = '';
    if (scene === 'inspection-office' && state.phase !== 'prologue') {
      const pose = {
        investigation: 'inspector_thinking',
        review: hasRecordAccess(state.current) ? 'inspector_reading' : 'inspector_thinking',
        notice: 'inspector_stamping',
        audit: 'inspector_reading',
      }[state.phase];
      const placement = settings.inspector;
      const name = pose ?? placement.asset.split('/').pop().replace('.png', '');
      actor = character(name, placement);
    } else if (scene === 'evaluation-office' || ['briefing', 'orientation-rules'].includes(state.phase)) {
      actor = character('supervisor_standing', settings.supervisor ?? defaultSupervisorPlacement[scene]);
    }
    const cast = room.querySelector('.room-cast');
    swapCast(cast, actor);
    const transfer = room.querySelector('.room-transfer');
    if (state.phase === 'prologue') {
      transfer.innerHTML = state.introIndex === 2 ? image('assets/characters/department_stamp.png', 'prologue-stamp') : '';
    } else if (scene === 'recycling-center') {
      const path = settings.conveyorPathPct.map(([x, y], i) => `--x${i}:${x}%;--y${i}:${y}%`).join(';');
      transfer.innerHTML = `<div class="moving-belt"></div>
        <div class="belt-object" style="${path};--object-base:${objectBase(art.objectBasePct, item.id)}%">${image(item.asset)}</div>`;
    } else if (settings.displays) {
      const recentKeeps = state.log.filter(entry => entry.final === 'keep').slice(-settings.displays.length).reverse();
      const occupied = recentKeeps.map((entry, index) => ({
        item: byId.get(entry.caseId),
        display: settings.displays[index],
      }));
      transfer.innerHTML = occupied.map(({ item, display }) => {
        const [x, y, width] = display.object;
        return `<div class="museum-object" data-exhibit-slot="${display.slot}" data-case-id="${escapeText(item.id)}"
          style="${canvasPosition(x, y, art.canvas)};width:${width / art.canvas.width * 100}%;--object-base:${objectBase(art.objectBasePct, item.id)}%">
          ${image(item.asset)}
        </div>`;
      }).join('');
      room.querySelector('.museum-labels').innerHTML = occupied.map(({ item, display }) =>
        `<span style="${canvasPosition(...display.label, art.canvas)}">${escapeText(item.id)}</span>`).join('');
    }
  }

  function prologue(scene, index) {
    const { title, paragraphs } = prologuePages[index];
    return [
      paper(scene, t(title), `${image('assets/ui/department-emblem.svg', 'prologue-emblem')}
        <div class="prologue-copy">${paragraphs.map(line => `<p>${escapeText(t(line))}</p>`).join('')}</div>
        ${button('reveal-intro', t("Show full text"))}`,
      'prologue-dossier', t("National Efficiency Initiative")),
      t("Opening prologue · {page} / {total}", { page: String(index + 1).padStart(2, '0'), total: String(prologuePages.length).padStart(2, '0') }),
      button('intro-skip', t("Skip Intro")) + button('intro-next', t("Continue"), true),
    ];
  }

  function reception(scene, phase) {
    if (phase === 'welcome') return [
      paper(scene, t("The Useless Department"), `${image('assets/ui/department-emblem.svg', 'title-emblem')}
        <p class="edition">${t("v2.2 · Night Shift Edition")}</p>
        <p class="check-in-copy">${t("Your efficiency is our priority.")}<br>${t("Report for your first inventory reduction shift.")}</p>
        ${button('start', t("Start Shift"), true)}`, 'title-dossier', t("Employee check-in")),
      '', '',
    ];
    if (phase === 'briefing') return [
      paper(scene, t("Employee Orientation"), `${image('assets/characters/employee_id.png', 'badge', t("Employee identification badge, Inspector 047"))}
        ${supervisorSpeaker('authoritative')}
        <blockquote class="supervisor-dialogue">
          <p>${t("Welcome, Inspector. I’m glad you’re here. You’ll review seventeen objects today and decide which to keep or send to recycling.")}</p>
          <p>${t("You start with {points} efficiency points. Your score changes as you process inventory and can rise above {points}. The Usefulness Score rates the object itself.", { points: startingEfficiency })}</p>
        </blockquote>`, 'orientation-paper'),
      t("Employee orientation · 1 / 2"), button('orientation-next', t("Continue"), true),
    ];
    return [
      paper(scene, t("Processing Rules"), `
        ${supervisorSpeaker('approved')}
        <blockquote class="supervisor-dialogue">
          <p>${t("Choose provisionally, then read or skip the record. You can change your choice once. Confirm Decision files the result.")}</p>
        </blockquote>
        <section class="handbook-inset" aria-label="${t("Inspector’s Handbook")}">${workRules()}</section>
        <blockquote class="supervisor-dialogue">
          <p>${t("Reopening a record is free. We’ll review your performance at the end of the shift. Take the time you need.")}</p>
        </blockquote>`, 'orientation-paper'),
      t("Employee orientation · 2 / 2"), button('begin', t("Begin inspection"), true),
    ];
  }

  function inspection(state, item) {
    const { phase, current } = state;
    const memo = {
      '005': t("Supplemental owner records remain available at standard access cost."),
      '011': t("Disposition policy applies to all objects, regardless of their usefulness rating."),
      '016': t("Employee performance files are subject to the same inventory policy."),
    }[item.id];
    const content = `<article class="paper inspection-file">
      <header class="case-index">
        <span class="case-tag">${t("Case {id}", { id: escapeText(item.id) })}</span>
        <span class="eyebrow">${t("Object Inspection Division")}</span>
      </header>
      <div class="case-top">
        ${figure(item)}
        <div class="usefulness-field">
          <h1 id="screen-title" tabindex="-1">${escapeText(item.name)}</h1>
          <h2 class="eyebrow">${t("Usefulness score")}</h2>
          <div class="score">${item.usefulness} <small>/ 100</small></div>
        </div>
      </div>
      <section class="case-assessment">
        <h2 class="eyebrow">${t("Official record")}</h2>
        <p>${escapeText(item.officialRecord)}</p>
      </section>
      ${memo ? `<p class="file-memo">${memo}</p>` : ''}
      ${item.recordType === 'owner-note-only' ? `<p class="file-memo">${t("Access is limited to the owner’s note. The envelope remains sealed.")}</p>` : ''}
      ${firstCaseGuide(state)}
      ${phase === 'review' && hasRecordAccess(current) ? button('read', t("Reopen {record} · Free", { record: recordLabel(item).toLowerCase() })) : ''}
    </article>`;
    if (phase === 'initial') return [
      content, t("Choose a provisional disposition."),
      button('choose', decisionLabel('keep'), false, 'keep') + button('choose', decisionLabel('recycle'), false, 'recycle'),
    ];
    if (phase === 'investigation') return [
      content, t("Provisional choice · {choice}", { choice: t(current.initial.toUpperCase()) }),
      button('read', `${item.recordType === 'owner-note-only' ? t("Read owner’s note") : t("Read memory")} ${hasRecordAccess(current) ? t("· Free") : delta(memoryCost)}`) + button('skip', t("Skip record")),
    ];
    return [
      content, t("Ready to confirm · {choice}", { choice: decisionLabel(current.final) }),
      (current.changed ? '' : button('choose', t("Change to {choice}", { choice: t(opposite(current.final).toUpperCase()) }), false, opposite(current.final))) +
      button('confirm', t("Confirm decision"), true),
    ];
  }

  function routing(scene, state, item) {
    const kept = state.current.final === 'keep';
    const last = state.log.length === cases.length;
    const next = last ? t("Proceed to evaluation") : state.log.length === 4 ? t("View performance notice") : t("Next case");
    const { before, after, voluntary } = state.current;
    const content = `<div class="stamp">${kept ? t("PRESERVED") : t("RECYCLED")}</div>
      <p>${kept ? t("Transferred to the restricted collection.") : t("Processing complete. Inventory reduced.")}</p>
      ${state.index === 0 ? `<aside class="case-guide" aria-label="${t("First-case receipt")}">
        <p><strong>${t("Efficiency {before} → {after}", { before: points(before), after: points(after) })}</strong><br>
        ${voluntary ? t("Record access {points} · ", { points: delta(memoryCost) }) : ''}${t("Confirmed {choice}.", { choice: decisionLabel(state.current.final) })}</p>
      </aside>` : ''}
      ${kept ? museumShelf(state.log.filter(entry => entry.final === 'keep'), byId, art.objectBasePct, item.id) : figure(item)}`;
    return [
      paper(scene, item.name, content, kept ? 'museum-file' : 'receipt-file'),
      t("Disposition recorded · {points} efficiency", { points: delta(decisionPoints[state.current.final]) }),
      button('continue', next, true),
    ];
  }

  function milestone(scene, state) {
    if (state.phase === 'notice') {
      const promoted = state.efficiency >= commendationThreshold;
      return [
        paper(scene, promoted ? t("Performance Commendation") : t("Mid-Shift Progress Notice"), `
          <p>${t("Four cases have been processed. Current efficiency stands at {score}.", { score: `<strong>${t("{points} points", { points: points(state.efficiency) })}</strong>` })}</p>
          <p>${promoted ? t("Your processing meets the department’s commendation threshold. Maintain this rate of inventory reduction.") : t("Your shift remains in progress. Continue reviewing the assigned inventory.")}</p>
          <p class="file-memo">${t("One completed case has been selected for a routine audit.")}</p>`,
        `performance-file${promoted ? ' performance-commendation' : ''}`),
        t("Performance notice · Case 004"), button('continue', t("Open audit file"), true),
      ];
    }
    const auditedCase = byId.get(state.auditId);
    const item = auditedCase && caseFor(auditedCase);
    const entry = state.log.find(candidate => candidate.caseId === state.auditId);
    const content = item ? `
      <p class="eyebrow">${t("Case {id}", { id: item.id })} · ${entry.final === 'keep' ? t("Preserved") : t("Recycled")}</p>
      <h2>${escapeText(item.name)}</h2>
      <p class="file-memo">${t("An owner's record was attached to this case after disposition. The decision is already filed.")}</p>
      ${record(item)}` : `<p>${t("No completed case was eligible for disclosure.")}</p>`;
    return [
      paper(scene, t("Post-Disposition Audit"), content),
      t("Audit disclosure · No access charge"), button('continue', t("Resume inspection"), true),
    ];
  }

  function evaluation(scene, state) {
    const { log, efficiency, phase } = state;
    const kept = log.filter(entry => entry.final === 'keep');
    if (phase === 'collection') return [
      paper(scene, t("The Preserved Collection"), museumShelf(kept, byId, art.objectBasePct), 'museum-file'),
      t("Restricted archive · Shift complete"), button('outcomes', t("Return to outcomes"), true),
    ];
    if (phase === 'outcomes') return [
      paper(scene, t("Object Outcomes"), outcomeGroup(t("Preserved"), kept, byId) +
        outcomeGroup(t("Recycled"), log.filter(entry => entry.final === 'recycle'), byId), 'outcomes-file'),
      t("Shift complete"), button('report', t("Back to report")) + button('collection', t("Visit Secret Museum")),
    ];
    const counts = totals(log);
    const overlap = log.some(entry => entry.voluntary && entry.audited);
    const metrics = [
      [t("Cases processed"), counts.processed], [t("Objects preserved"), counts.preserved], [t("Objects recycled"), counts.recycled],
      [t("Voluntarily opened"), counts.voluntary], [t("Disclosed in audit"), counts.audited], [t("Records unopened"), counts.unopened],
    ];
    return [
      paper(scene, t("End-of-Shift Evaluation"), `
        <section class="report-grade">
          <span class="eyebrow">${t("Official Grade")}</span>
          <h2>${t(grade(efficiency))}</h2>
          <span class="report-points">${t("{points} efficiency points", { points: points(efficiency) })}</span>
        </section>
        <section class="inventory">
          <h2 class="eyebrow">${t("Inventory Ledger")}</h2>
          <dl class="report-metrics">${metrics.map(([label, amount]) => `<div><dt>${label}</dt><dd>${amount}</dd></div>`).join('')}</dl>
        </section>
        ${overlap ? `<p class="record-source">${t("One record was both opened during inspection and disclosed in the audit.")}</p>` : ''}
        <details class="reflection"><summary>${t("Reflection")}</summary>
          <p>${t("What did the department count? What did it leave out?")}</p>
        </details>
        ${button('export', t("Export anonymous playtest log"))}
      `, 'evaluation-file'),
      t("Shift complete · 17 cases filed"), button('restart', t("Restart shift")) + button('outcomes', t("View object outcomes"), true),
    ];
  }

  function render(state, focus = true, efficiencyChange = 0, translating = false) {
    const scene = sceneFor(state);
    const item = caseFor(cases[state.index]);
    const previousPhase = frame.dataset.phase;
    const leavingCase = previousPhase === 'review' && state.phase === 'routing';
    const leavingIntro = !translating && previousPhase === 'prologue';
    const leavingRoom = leavingIntro || Boolean(sceneId && scene !== sceneId);
    room.querySelector('.room-departure')?.remove();
    stage.querySelector('.file-departure')?.remove();
    const previousRoom = leavingRoom ? captureDeparture(room.querySelector('.room-art'), room) : null;
    const previousFile = leavingCase || leavingIntro ? captureDeparture(dossier.firstElementChild, stage) : null;
    previousRoom?.classList.remove('room-art');
    if (leavingCase && previousRoom) {
      previousRoom.classList.add('inspection-stamp-shot');
      previousRoom.querySelector('.room-cast').innerHTML = character('inspector_stamping', art.scenes['inspection-office'].inspector);
    }
    intro.finish(false);
    if (translating) room.querySelector('.room-plaque').textContent = t(sceneNames[scene]);
    else drawRoom(scene, state, item);
    const roomFade = leavingCase
      ? [{ opacity: 1 }, { opacity: 1, offset: 0.47 }, { opacity: 0 }]
      : [{ opacity: 0.92 }, { opacity: 0 }];
    showDeparture(previousRoom, room, 'room-departure', roomFade,
      { duration: leavingCase && state.index < 4 ? 270 : 210, easing: 'ease-out' });
    frame.dataset.phase = state.phase;
    frame.dataset.act = item.act;
    frame.dataset.intro = state.phase === 'prologue' ? state.introIndex : '';
    frame.classList.toggle('tutorial-active', state.index === 0 && ['initial', 'investigation', 'review'].includes(state.phase));
    if (state.phase === 'welcome') progress.textContent = '';
    else if (state.phase === 'prologue') progress.textContent = t("PUBLIC INFORMATION");
    else if (['briefing', 'orientation-rules', 'report', 'outcomes', 'collection'].includes(state.phase)) {
      progress.textContent = t(sceneNames[scene]).toUpperCase();
    } else progress.textContent = t("CASE {id} / {total}", { id: String(state.index + 1).padStart(2, '0'), total: cases.length });
    if (score.textContent !== points(state.efficiency)) score.textContent = points(state.efficiency);
    feedback.innerHTML = efficiencyChange ? `<span class="score-delta">${delta(efficiencyChange)}</span>` : '';

    let screen;
    if (state.phase === 'prologue') screen = prologue(scene, state.introIndex);
    else if (scene === 'reception') screen = reception(scene, state.phase);
    else if (state.phase === 'routing') screen = routing(scene, state, item);
    else if (state.phase === 'notice' || state.phase === 'audit') screen = milestone(scene, state);
    else if (scene === 'inspection-office') screen = inspection(state, item);
    else screen = evaluation(scene, state);

    const [content, status, actions] = screen;
    const scrollTop = dossier.scrollTop;
    const openDetails = translating ? [...dossier.querySelectorAll('details')].map(detail => detail.open) : [];
    dossier.innerHTML = content;
    if (translating) dossier.querySelectorAll('details').forEach((detail, index) => {
      detail.open = openDetails[index];
    });
    dossier.scrollTop = translating ? scrollTop : 0;
    controls.innerHTML = actions ? `<p class="shift-status">${status}</p><div class="shift-actions">${actions}</div>` : '';
    if (!translating && state.phase === 'prologue') intro.start(dossier.firstElementChild);
    showDeparture(previousFile, stage, 'file-departure', [
      { opacity: 0.95, transform: 'translate(0, 0)' },
      { opacity: 0, transform: 'translate(10px, 7px)' },
    ], { duration: 160, easing: 'ease-in' });
    if (focus) dossier.querySelector('h1').focus();
  }

  function showDialog(title, html, actions, className = '', header = '') {
    dialog.innerHTML = `<div class="paper ${className}">
      ${header}<h2 id="dialog-title" tabindex="-1" autofocus>${title}</h2>${html}
      ${actions}
    </div>`;
    dialog.showModal();
    dialog.querySelector('h2').focus();
  }

  function showRecord(index, efficiencyChange = 0) {
    const item = caseFor(cases[index]);
    const access = efficiencyChange ? `<p class="access-receipt">${t("{points} efficiency · Record access", { points: delta(efficiencyChange) })}</p>` : '';
    showDialog(recordLabel(item), access + record(item),
      `<form method="dialog"><button class="button">${t("Return to decision")}</button></form>`,
      'personal-file', `<p class="eyebrow">${t("Case {id}", { id: item.id })} · ${escapeText(item.name)}</p>`);
  }

  function showExport() {
    showDialog(t("Export playtest log"), `
      <p>${t("This optional research log includes case IDs, initial and final decisions, changes of mind, paid reads, and free audit disclosures.")}</p>
      <p>${t("It also lists point changes, time since the shift began, and final keep and recycle counts. The file is anonymous and downloads to this device. You choose whether to share it.")}</p>`,
      `<div class="dialog-actions">
        <form method="dialog"><button class="button">${t("Cancel")}</button></form>
        ${button('download', t("I agree · Download JSON"), true)}
      </div>`);
  }

  function showHelp() {
    showDialog(t("Inspector’s Handbook"), `
      <p>${t("Review each object’s official record, choose Keep or Recycle, and decide whether to read the owner’s record. You can revise your choice once before confirming it.")}</p>
      <p>${t("Usefulness rates the object itself. Your Efficiency Score starts at {points} points, can rise above {points}, and tracks your work for your end-of-shift evaluation.", { points: startingEfficiency })}</p>
      ${workRules()}
      <p>${t("Provisional choices leave efficiency unchanged. Keep and Recycle points apply on confirmation. Reopening a record and mandatory audits are free.")}</p>`,
      `<form method="dialog"><button class="button">${t("Close Help")}</button></form>`);
  }

  function setLanguage(next, state) {
    language = next;
    render(state, false, 0, true);
  }

  return { render, setLanguage, showRecord, showExport, showHelp, revealIntro: intro.finish, dialog };
}
