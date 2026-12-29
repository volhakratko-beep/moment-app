// Phone notifications, only in the installed Android app.
import { Capacitor } from '@capacitor/core';
import { LocalNotifications } from '@capacitor/local-notifications';
import { upcomingReminders } from './logic.js';

export const remindersSupported = Capacitor.isNativePlatform();
export async function allowReminders() {
  try { return (await LocalNotifications.requestPermissions()).display === 'granted'; } catch { return false; }
}
// one at a time, so a quick second call cannot mix with the first
let queue = Promise.resolve();
export const syncReminders = (time, log, now) => remindersSupported ? queue = queue.then(() => apply(time, log, now)).catch(e => console.warn('Reminders:', e)) : undefined;
async function apply(time, log, now) {
  const { notifications:old } = await LocalNotifications.getPending();
  if (old.length) await LocalNotifications.cancel({ notifications:old.map(({ id }) => ({ id })) });
  const days = upcomingReminders(time, log, now);
  if (!days.length || (await LocalNotifications.checkPermissions()).display !== 'granted') return;
  // No health words: this text can show on a locked screen
  await LocalNotifications.schedule({ notifications:days.map((at, i) => ({ id:i + 1, title:'Moment', body:'Got 30 seconds for a quick check-in?', schedule:{ at, allowWhileIdle:true }, isExactNotification:false })) });
}
