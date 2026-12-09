export const PROGRESS_KEY = 'lab-minicursos-progress-v1';
export const EMPTY_PROGRESS = { version: 1, completed: {}, answers: {}, drafts: {}, labState: {}, last: {} };

export function sanitizeProgress(value, catalog) {
  if (!value || typeof value !== 'object' || value.version !== 1) throw new Error('Arquivo de progresso incompatível.');
  const result = structuredClone(EMPTY_PROGRESS);
  for (const [courseId, course] of Object.entries(catalog)) {
    const ids = new Set(course.slides.map(slide => slide.id));
    const done = value.completed?.[courseId];
    result.completed[courseId] = Array.isArray(done) ? [...new Set(done.filter(id => ids.has(id)))].slice(0, ids.size) : [];
    const last = value.last?.[courseId];
    if (ids.has(last)) result.last[courseId] = last;
    const answers = value.answers?.[courseId];
    result.answers[courseId] = {};
    if (answers && typeof answers === 'object') {
      for (const slide of course.slides.filter(item => item.kind === 'question')) {
        const answer = answers[slide.questionId];
        if (Number.isInteger(answer) && answer >= 0 && answer < (slide.question?.options?.length ?? 0)) result.answers[courseId][slide.questionId] = answer;
      }
    }
    const drafts = value.drafts?.[courseId];
    result.drafts[courseId] = {};
    if (drafts && typeof drafts === 'object') {
      for (const id of ids) {
        if (typeof drafts[id] === 'string') result.drafts[courseId][id] = drafts[id].slice(0, 12000);
      }
    }
    const labState = value.labState?.[courseId];
    result.labState[courseId] = {};
    if (labState && typeof labState === 'object') {
      for (const id of ids) {
        const item = labState[id];
        if (item && typeof item === 'object' && !Array.isArray(item)) {
          result.labState[courseId][id] = Object.fromEntries(['pressed', 'pot', 'voltage', 'drop', 'resistance', 'capacitance', 'seconds', 'ddr', 'port'].filter(key => key === 'pressed' ? typeof item[key] === 'boolean' : typeof item[key] === 'number' && Number.isFinite(item[key])).map(key => [key, item[key]]));
        }
      }
    }
  }
  return result;
}

export function readProgress(catalog) {
  try {
    const raw = localStorage.getItem(PROGRESS_KEY);
    return raw ? sanitizeProgress(JSON.parse(raw), catalog) : sanitizeProgress(EMPTY_PROGRESS, catalog);
  } catch {
    return sanitizeProgress(EMPTY_PROGRESS, catalog);
  }
}

export function saveProgress(value) {
  localStorage.setItem(PROGRESS_KEY, JSON.stringify(value));
  window.dispatchEvent(new Event('lab-progress-change'));
}

export function progressFor(course, value) {
  const trackable = course.slides.filter(slide => !['cover', 'summary', 'module', 'closing', 'answer'].includes(slide.kind));
  const completed = new Set(value.completed?.[course.id] ?? []);
  const count = trackable.filter(slide => completed.has(slide.id)).length;
  return { count, total: trackable.length, percent: trackable.length ? Math.round(count * 100 / trackable.length) : 0 };
}

export function labProgress(catalog, value, activities = {}) {
  const labKinds = new Set(['practice', 'breadboard', 'serial', 'variables', 'repetition', 'logic', 'timing', 'calibration', 'electronics', 'multimeter', 'resistor', 'capacitor', 'electronics-depth', 'electronics-arduino', 'avr-practice', 'avr-project', 'challenge', 'electronics-project']);
  let total = 0;
  let count = 0;
  for (const course of Object.values(catalog)) {
    const completed = new Set(value.completed?.[course.id] ?? []);
    for (const slide of course.slides) if (labKinds.has(slide.kind) || Object.hasOwn(activities, slide.id)) {
      total++;
      if (completed.has(slide.id)) count++;
    }
  }
  return { count, total };
}
