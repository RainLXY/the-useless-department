import { chineseCases } from './zh-cases.mjs';
import { chineseCopy } from './zh-copy.mjs';

const preferenceKey = 'useless-department-language';

export function readLanguage() {
  try {
    return localStorage.getItem(preferenceKey) === 'zh-Hans' ? 'zh-Hans' : 'en';
  } catch {
    return 'en';
  }
}

export function saveLanguage(language) {
  try {
    localStorage.setItem(preferenceKey, language);
  } catch {
    // Switching still works for this page when storage is disabled.
  }
}

export function translate(language, message, values = {}) {
  const text = language === 'zh-Hans' ? chineseCopy[message] ?? message : message;
  return text.replace(/\{(\w+)\}/g, (token, name) => values[name] ?? token);
}

export function localizeCase(language, item) {
  if (language !== 'zh-Hans') return item;
  const [officialRecord, personalRecord] = chineseCases[item.id];
  return { ...item, name: item.nameZh, officialRecord, personalRecord };
}
