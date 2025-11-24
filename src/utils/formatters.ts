import { format } from 'date-fns';

export function formatObservationDate(dateInput?: string | number | Date): string {
  if (!dateInput) return 'Sem horário definido';
  return format(new Date(dateInput), "dd/MM 'às' HH:mm");
}
