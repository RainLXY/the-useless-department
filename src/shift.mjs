import { prologuePages } from './onboarding.mjs';

export const startingEfficiency = 100;
export const decisionPoints = { keep: -10, recycle: 10 };
export const memoryCost = -5;

export function hasRecordAccess(entry) {
  return entry.voluntary || entry.audited;
}

export function grade(efficiency) {
  if (efficiency >= 180) return 'Outstanding Employee';
  if (efficiency >= 90) return 'Satisfactory';
  return 'Performance Under Review';
}

export function createShift(cases, elapsed = () => 0) {
  let state;
  let startedAt;
  function reset() {
    startedAt = elapsed();
    state = { phase: 'welcome', introIndex: 0, index: 0, efficiency: startingEfficiency, current: null, log: [], auditId: null };
  }

  function startCase() {
    state.current = {
      caseId: cases[state.index].id,
      initial: null,
      final: null,
      changed: false,
      voluntary: false,
      audited: false,
      before: state.efficiency,
    };
    state.phase = 'initial';
  }

  function nextCase() {
    if (state.log.length === cases.length) {
      state.phase = 'report';
      return;
    }
    state.index += 1;
    startCase();
  }

  function audit() {
    const eligible = state.log.filter(entry => cases.find(item => item.id === entry.caseId).auditEligible);
    const entry = eligible.find(item => item.final === 'recycle') ?? eligible[0];
    if (entry) {
      entry.audited = true;
      state.auditId = entry.caseId;
    }
    state.phase = 'audit';
  }

  // Return true only for a transition accepted in the current phase.
  function act(action, choice) {
    const { phase, current } = state;
    switch (action) {
      case 'start':
        if (phase !== 'welcome') return false;
        startedAt = elapsed();
        state.phase = 'prologue';
        break;
      case 'intro-next':
        if (phase !== 'prologue') return false;
        if (state.introIndex + 1 === prologuePages.length) state.phase = 'briefing';
        else state.introIndex += 1;
        break;
      case 'intro-skip':
        if (phase !== 'prologue') return false;
        state.phase = 'briefing';
        break;
      case 'orientation-next':
        if (phase !== 'briefing') return false;
        state.phase = 'orientation-rules';
        break;
      case 'begin':
        if (phase !== 'orientation-rules') return false;
        startCase();
        break;
      case 'choose':
        if (!Object.hasOwn(decisionPoints, choice)) return false;
        if (phase === 'initial') {
          current.initial = choice;
          current.final = choice;
          state.phase = 'investigation';
        } else if (phase === 'review' && !current.changed && choice !== current.final) {
          current.final = choice;
          current.changed = true;
        } else return false;
        break;
      case 'read':
        if (phase === 'review') return hasRecordAccess(current);
        if (phase !== 'investigation') return false;
        if (!hasRecordAccess(current)) {
          current.voluntary = true;
          state.efficiency += memoryCost;
        }
        state.phase = 'review';
        break;
      case 'skip':
        if (phase !== 'investigation') return false;
        state.phase = 'review';
        break;
      case 'confirm':
        if (phase !== 'review') return false;
        state.efficiency += decisionPoints[current.final];
        current.after = state.efficiency;
        current.committedAtMs = Math.round(elapsed() - startedAt);
        state.log.push(current);
        state.phase = 'routing';
        break;
      case 'continue':
        if (phase === 'routing' && state.log.length === 4) {
          state.phase = 'notice';
        } else if (phase === 'notice') {
          audit();
        } else if (phase === 'routing' || phase === 'audit') {
          nextCase();
        } else return false;
        break;
      case 'outcomes':
        if (phase !== 'report' && phase !== 'collection') return false;
        state.phase = 'outcomes';
        break;
      case 'collection':
        if (phase !== 'outcomes') return false;
        state.phase = 'collection';
        break;
      case 'report':
        if (phase !== 'outcomes') return false;
        state.phase = 'report';
        break;
      case 'restart':
        if (phase !== 'report' && phase !== 'outcomes') return false;
        reset();
        break;
      default:
        return false;
    }
    return true;
  }

  reset();
  return { get state() { return state; }, act };
}

export function totals(log) {
  return {
    processed: log.length,
    preserved: log.filter(entry => entry.final === 'keep').length,
    recycled: log.filter(entry => entry.final === 'recycle').length,
    voluntary: log.filter(entry => entry.voluntary).length,
    audited: log.filter(entry => entry.audited).length,
    unopened: log.filter(entry => !hasRecordAccess(entry)).length,
  };
}

export function sessionExport(state) {
  const counts = totals(state.log);
  return {
    version: 2,
    finalEfficiency: state.efficiency,
    totals: {
      kept: counts.preserved,
      recycled: counts.recycled,
      paidMemoryAccesses: counts.voluntary,
    },
    cases: state.log.map(({ caseId, initial, final, voluntary, audited, before, after, committedAtMs }) => ({
      caseId,
      initial,
      final,
      decisionChanged: initial !== final,
      paidMemoryAccess: voluntary,
      audited,
      before,
      after,
      efficiencyDelta: after - before,
      committedAtMs,
    })),
  };
}
