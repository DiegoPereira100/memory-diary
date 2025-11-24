import { Platform } from 'react-native';
import * as Calendar from 'expo-calendar';

export interface ScheduleObservationInput {
  title: string;
  notes: string;
  startDate: Date | string;
  durationMinutes?: number;
}

const CALENDAR_NAME = 'Diário de Recordações';

async function getDefaultCalendarSource(): Promise<Calendar.Source | undefined> {
  if (Platform.OS === 'ios') {
    const defaultCalendar = await Calendar.getDefaultCalendarAsync();
    return defaultCalendar.source;
  }
  const calendars = await Calendar.getCalendarsAsync(Calendar.EntityTypes.EVENT);
  const primary = calendars.find((cal) => cal.accessLevel === Calendar.CalendarAccessLevel.OWNER);
  return primary?.source ?? calendars[0]?.source;
}

export async function ensureCalendarAvailability(): Promise<Calendar.Calendar> {
  const { status } = await Calendar.requestCalendarPermissionsAsync();
  if (status !== 'granted') {
    throw new Error('Habilite o acesso ao calendário para agendar recordações.');
  }
  const calendars = await Calendar.getCalendarsAsync(Calendar.EntityTypes.EVENT);
  const existing = calendars.find((calendar) => calendar.title === CALENDAR_NAME);
  if (existing) {
    return existing;
  }

  const defaultSource = await getDefaultCalendarSource();
  const newCalendarId = await Calendar.createCalendarAsync({
    title: CALENDAR_NAME,
    color: '#ff5a5f',
    entityType: Calendar.EntityTypes.EVENT,
    sourceId: defaultSource?.id,
    source: defaultSource,
    name: CALENDAR_NAME,
    ownerAccount: 'Diário de Recordações',
    accessLevel: Calendar.CalendarAccessLevel.OWNER,
  });
  const refreshedCalendars = await Calendar.getCalendarsAsync(Calendar.EntityTypes.EVENT);
  const created = refreshedCalendars.find((item) => item.id === newCalendarId);
  if (created) {
    return created;
  }

  return {
    id: newCalendarId,
    title: CALENDAR_NAME,
    color: '#ff5a5f',
    entityType: Calendar.EntityTypes.EVENT,
    accessLevel: Calendar.CalendarAccessLevel.OWNER,
    source: await getDefaultCalendarSource(),
  } as Calendar.Calendar;
}

export async function scheduleObservationEvent({ title, notes, startDate, durationMinutes = 60 }: ScheduleObservationInput): Promise<{ calendarId: string; eventId: string }> {
  const calendar = await ensureCalendarAvailability();
  const start = new Date(startDate);
  const endDate = new Date(start.getTime() + durationMinutes * 60000);
  const eventId = await Calendar.createEventAsync(calendar.id, {
    title,
    notes,
    startDate: start,
    endDate,
    timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
  });
  return { calendarId: calendar.id, eventId };
}
