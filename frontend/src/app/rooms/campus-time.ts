const timeZone = "Asia/Almaty";
const calendar = new Intl.DateTimeFormat("sv-SE", {
  timeZone, year: "numeric", month: "2-digit", day: "2-digit",
});
const clock = new Intl.DateTimeFormat("ru-RU", {
  timeZone, hour: "2-digit", minute: "2-digit", hourCycle: "h23",
});
const dateAndTime = new Intl.DateTimeFormat("ru-RU", {
  timeZone, day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23",
});

export function campusToday() {
  return calendar.format(new Date());
}

export function campusDate(date: string, options: Intl.DateTimeFormatOptions) {
  return new Intl.DateTimeFormat("ru-RU", { ...options, timeZone: "UTC" })
    .format(new Date(`${date}T12:00:00Z`));
}

export function campusInterval(startsAt: string, endsAt: string) {
  const start = new Date(startsAt);
  const end = new Date(endsAt);
  const formatter = calendar.format(start) === calendar.format(end) ? clock : dateAndTime;
  return `${formatter.format(start)}–${formatter.format(end)}`;
}

export function campusBookingDate(startsAt: string) {
  return calendar.format(new Date(startsAt));
}
