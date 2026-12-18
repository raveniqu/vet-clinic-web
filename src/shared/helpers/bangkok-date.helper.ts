const BANGKOK_DATE_FORMATTER = new Intl.DateTimeFormat("en-CA", {
	timeZone: "Asia/Bangkok",
	year: "numeric",
	month: "2-digit",
	day: "2-digit",
});

export function getTodayBangkokIsoDate(referenceDate = new Date()): string {
	const parts = BANGKOK_DATE_FORMATTER.formatToParts(referenceDate);
	const year = parts.find((part) => part.type === "year")?.value;
	const month = parts.find((part) => part.type === "month")?.value;
	const day = parts.find((part) => part.type === "day")?.value;
	return `${year}-${month}-${day}`;
}

const BANGKOK_DATETIME_FORMATTER = new Intl.DateTimeFormat("en-CA", {
	timeZone: "Asia/Bangkok",
	year: "numeric",
	month: "2-digit",
	day: "2-digit",
	hour: "2-digit",
	minute: "2-digit",
	second: "2-digit",
	hour12: false,
});

export function getNowBangkokIsoDateTime(referenceDate = new Date()): string {
	const parts = BANGKOK_DATETIME_FORMATTER.formatToParts(referenceDate);
	const getPart = (type: Intl.DateTimeFormatPartTypes) =>
		parts.find((part) => part.type === type)?.value ?? "00";
	const hour = getPart("hour") === "24" ? "00" : getPart("hour");
	return `${getPart("year")}-${getPart("month")}-${getPart("day")}T${hour}:${getPart("minute")}:${getPart("second")}+07:00`;
}

export function getPastDaysBangkokStartIsoDateTime(
	daysAgo: number,
	referenceDate = new Date(),
): string {
	if (!Number.isInteger(daysAgo) || daysAgo < 0) {
		throw new RangeError("daysAgo must be a non-negative integer.");
	}
	const todayIso = getTodayBangkokIsoDate(referenceDate);
	const [year, month, day] = todayIso.split("-").map(Number);
	const targetUtc = new Date(Date.UTC(year, month - 1, day - daysAgo));
	const y = String(targetUtc.getUTCFullYear()).padStart(4, "0");
	const m = String(targetUtc.getUTCMonth() + 1).padStart(2, "0");
	const d = String(targetUtc.getUTCDate()).padStart(2, "0");
	return `${y}-${m}-${d}T00:00:00+07:00`;
}
