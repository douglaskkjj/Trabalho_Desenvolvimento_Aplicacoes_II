import { DAY_NAMES } from './resources';

const pad = (n) => String(n).padStart(2, '0');
const hhmm = (date) => `${pad(date.getHours())}:${pad(date.getMinutes())}`;

// Confere se a reserva cabe em um horário de funcionamento (disponibilidade) do espaço.
// Cada disponibilidade é semanal: dia da semana (0 = domingo) + horário inicial e final,
// em horário local. A reserva precisa caber inteira em uma delas, no mesmo dia.
// Retorna a mensagem de erro, ou null quando a reserva está dentro do horário.
export function checkBookingSchedule(availabilities, spaceId, start, end) {
  if (end <= start) return 'O término precisa ser depois do início.';

  const doEspaco = availabilities.filter((a) => Number(a.space_id) === Number(spaceId));
  if (doEspaco.length === 0) {
    return `O espaço #${spaceId} não tem horário de funcionamento cadastrado. Cadastre uma disponibilidade para ele antes de reservar.`;
  }

  const mesmoDia = start.toDateString() === end.toDateString();
  const inicio = hhmm(start);
  const fim = hhmm(end);
  const cabe =
    mesmoDia &&
    doEspaco.some(
      (a) => Number(a.day_of_week) === start.getDay() && a.start_time <= inicio && fim <= a.end_time
    );
  if (cabe) return null;

  const horarios = [...doEspaco]
    .sort((a, b) => a.day_of_week - b.day_of_week || a.start_time.localeCompare(b.start_time))
    .map((a) => `${DAY_NAMES[a.day_of_week] ?? a.day_of_week} ${a.start_time}–${a.end_time}`)
    .join('; ');

  return mesmoDia
    ? `Fora do horário de funcionamento do espaço #${spaceId}. Horários: ${horarios}.`
    : `A reserva precisa começar e terminar no mesmo dia, dentro do horário do espaço #${spaceId}. Horários: ${horarios}.`;
}
