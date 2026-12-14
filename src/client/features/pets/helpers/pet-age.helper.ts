export function formatLocalIsoDate(date: Date): string {
	const year = date.getFullYear();
	const month = String(date.getMonth() + 1).padStart(2, "0");
	const day = String(date.getDate()).padStart(2, "0");
	return `${year}-${month}-${day}`;
}

export function parseIsoCalendarDate(isoDate: string): Date | undefined {
	const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate.trim());
	if (!match) return undefined;

	const year = Number(match[1]);
	const month = Number(match[2]);
	const day = Number(match[3]);
	const parsed = new Date(year, month - 1, day);

	if (
		parsed.getFullYear() !== year ||
		parsed.getMonth() !== month - 1 ||
		parsed.getDate() !== day
	) {
		return undefined;
	}

	return parsed;
}

export function calculateEstimatedDob(years: number, months: number): string {
	const now = new Date();
	let targetYear = now.getFullYear() - years;
	let targetMonth = now.getMonth() - months;

	while (targetMonth < 0) {
		targetYear -= 1;
		targetMonth += 12;
	}

	const yStr = String(targetYear);
	const mStr = String(targetMonth + 1).padStart(2, "0");
	return `${yStr}-${mStr}-01`;
}

export function extractAgeYearsMonths(isoDate: string): {
	years: number;
	months: number;
} {
	const parsed = parseIsoCalendarDate(isoDate);
	if (!parsed) return { years: 0, months: 0 };

	const now = new Date();
	let years = now.getFullYear() - parsed.getFullYear();
	let months = now.getMonth() - parsed.getMonth();

	if (now.getDate() < parsed.getDate()) {
		months -= 1;
	}
	if (months < 0) {
		years -= 1;
		months += 12;
	}
	if (years < 0) return { years: 0, months: 0 };

	return {
		years: Math.min(50, years),
		months: Math.max(0, Math.min(11, months)),
	};
}
