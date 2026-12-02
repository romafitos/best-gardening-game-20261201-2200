// calendar.js — one job: the 14-day season calendar — today, the frost days,
// the rain day, and the day/night clock that ends each day cleanly.
// r2: seasons are first-class (Spring 1-4, Summer 5-8, Autumn 9-11, Frost
// 12-14) so the HUD can draw a real season calendar, not just "DAY X/14".
import { SETTINGS } from './config.js';

export function makeCalendar() {
  return { day: 1, dayT: 0 };
}

export function advanceDay(cal) {
  cal.day += 1;
  cal.dayT = 0;
  return cal.day;
}

export function dayProgress(cal) {
  return Math.min(1, cal.dayT / SETTINGS.dayLengthSec);
}

export function isRainDay(day) {
  return day === SETTINGS.rainDay;
}

export function isFogDay(day) {
  return day >= SETTINGS.fogFromDay;
}

// Which season a day belongs to: Spring 1-4, Summer 5-8, Autumn 9-11, Frost 12-14.
export function seasonOf(day) {
  for (const s of SETTINGS.seasons) {
    if (day >= s.from && day <= s.to) return s;
  }
  return SETTINGS.seasons[SETTINGS.seasons.length - 1];
}

export function seasonIndex(day) {
  return SETTINGS.seasons.indexOf(seasonOf(day));
}

// The big line the HUD shouts: how many days until the frost arrives.
export function frostLabel(day) {
  const left = SETTINGS.frostStartDay - day;
  if (left > 1) return 'FROST IN ' + left + ' DAYS';
  if (left === 1) return 'FROST TOMORROW';
  return 'FROST IS HERE';
}
