// calendar.js — one job: the 14-day season calendar — today, the frost days,
// the rain day, and the day/night clock that ends each day cleanly.
import { CONFIG } from './config.js';

export function makeCalendar() {
  return { day: 1, dayT: 0 };
}

export function advanceDay(cal) {
  cal.day += 1;
  cal.dayT = 0;
  return cal.day;
}

export function dayProgress(cal) {
  return Math.min(1, cal.dayT / CONFIG.dayLengthSec);
}

export function isRainDay(day) {
  return day === CONFIG.rainDay;
}

export function isFogDay(day) {
  return day >= CONFIG.fogFromDay;
}

// The big line the HUD shouts: how many days until the frost arrives.
export function frostLabel(day) {
  const left = CONFIG.frostStartDay - day;
  if (left > 1) return 'FROST IN ' + left + ' DAYS';
  if (left === 1) return 'FROST TOMORROW';
  return 'FROST IS HERE';
}
