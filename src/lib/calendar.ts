function formatLocalCompactForCal(
  dateKey: string,
  timeStr?: string | null
): string {
  const cleanDate = dateKey.replace(/-/g, "");
  if (!timeStr) return cleanDate;
  const cleanTime = timeStr.replace(/:/g, "").slice(0, 6).padEnd(6, "0");
  return `${cleanDate}T${cleanTime}`;
}

export function buildGoogleCalendarTemplateUrl(params: {
  title: string;
  description?: string | null;
  localDate: string;
  startTime?: string | null;
  endTime?: string | null;
  isAllDay: boolean;
  timezone: string;
}): string {
  let datesParam: string;
  if (params.isAllDay) {
    const startCompact = formatLocalCompactForCal(params.localDate);
    const [y, m, d] = params.localDate.split("-").map(Number);
    const nextDay = new Date(Date.UTC(y, m - 1, d + 1))
      .toISOString()
      .slice(0, 10);
    datesParam = `${startCompact}/${formatLocalCompactForCal(nextDay)}`;
  } else {
    const start = formatLocalCompactForCal(
      params.localDate,
      params.startTime || "09:00:00"
    );
    const end = formatLocalCompactForCal(
      params.localDate,
      params.endTime || "10:00:00"
    );
    datesParam = `${start}/${end}`;
  }

  const qs = new URLSearchParams({
    action: "TEMPLATE",
    text: params.title,
    dates: datesParam,
    ctz: params.timezone || "Asia/Jakarta",
  });
  if (params.description) {
    qs.set("details", params.description);
  }
  return `https://calendar.google.com/calendar/render?${qs.toString()}`;
}

function escapeIcsText(val: string): string {
  return val
    .replace(/\\/g, "\\\\")
    .replace(/\r?\n/g, "\\n")
    .replace(/,/g, "\\,")
    .replace(/;/g, "\\;");
}

export function buildEventIcsContent(params: {
  uid: string;
  title: string;
  description?: string | null;
  localDate: string;
  startTime?: string | null;
  endTime?: string | null;
  isAllDay: boolean;
  timezone: string;
}): string {
  const dtStamp = new Date()
    .toISOString()
    .replace(/[-:]/g, "")
    .replace(/\.\d{3}Z$/, "Z");

  let dtStartLine: string;
  let dtEndLine: string;

  if (params.isAllDay) {
    const startCompact = formatLocalCompactForCal(params.localDate);
    const [y, m, d] = params.localDate.split("-").map(Number);
    const nextDay = new Date(Date.UTC(y, m - 1, d + 1))
      .toISOString()
      .slice(0, 10);
    dtStartLine = `DTSTART;VALUE=DATE:${startCompact}`;
    dtEndLine = `DTEND;VALUE=DATE:${formatLocalCompactForCal(nextDay)}`;
  } else {
    const tz = params.timezone || "Asia/Jakarta";
    const start = formatLocalCompactForCal(
      params.localDate,
      params.startTime || "09:00:00"
    );
    const end = formatLocalCompactForCal(
      params.localDate,
      params.endTime || "10:00:00"
    );
    dtStartLine = `DTSTART;TZID=${tz}:${start}`;
    dtEndLine = `DTEND;TZID=${tz}:${end}`;
  }

  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Kindy//Calendar//ID",
    "BEGIN:VEVENT",
    `UID:${params.uid}@kindy.web`,
    `DTSTAMP:${dtStamp}`,
    dtStartLine,
    dtEndLine,
    `SUMMARY:${escapeIcsText(params.title)}`,
    ...(params.description
      ? [`DESCRIPTION:${escapeIcsText(params.description)}`]
      : []),
    "END:VEVENT",
    "END:VCALENDAR",
  ];

  return lines.join("\r\n");
}
