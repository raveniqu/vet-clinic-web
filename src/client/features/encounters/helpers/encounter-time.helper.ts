import { getTodayBangkokIsoDate } from "#/shared/helpers/bangkok-date.helper";

const BANGKOK_TIME_FORMATTER = new Intl.DateTimeFormat("th-TH", {
	timeZone: "Asia/Bangkok",
	hour: "2-digit",
	minute: "2-digit",
	hour12: false,
});

const BANGKOK_DATE_FORMATTER = new Intl.DateTimeFormat("th-TH", {
	timeZone: "Asia/Bangkok",
	day: "numeric",
	month: "short",
});

const BANGKOK_DATE_ISO_FORMATTER = new Intl.DateTimeFormat("en-CA", {
	timeZone: "Asia/Bangkok",
	year: "numeric",
	month: "2-digit",
	day: "2-digit",
});

function getIsoDateInBangkok(timestampMs: number): string {
	return BANGKOK_DATE_ISO_FORMATTER.format(new Date(timestampMs));
}

export function formatEncounterClockLabel(isoDateTime: string): string {
	const ms = Date.parse(isoDateTime);
	if (Number.isNaN(ms)) return "—";
	return `${BANGKOK_TIME_FORMATTER.format(new Date(ms))} น.`;
}

export function formatEncounterStartedLabel(
	isoDateTime: string,
	referenceTodayIso = getTodayBangkokIsoDate(),
): string {
	const ms = Date.parse(isoDateTime);
	if (Number.isNaN(ms)) return "—";

	const dateIso = getIsoDateInBangkok(ms);
	const clock = `${BANGKOK_TIME_FORMATTER.format(new Date(ms))} น.`;
	if (dateIso === referenceTodayIso) {
		return clock;
	}
	return `${BANGKOK_DATE_FORMATTER.format(new Date(ms))} ${clock}`;
}

export function formatEncounterElapsedLabel(params: {
	startedAt: string;
	closedAt: string | null;
	encounterStatus: string;
	nowMs?: number;
}): string {
	const startedMs = Date.parse(params.startedAt);
	if (Number.isNaN(startedMs)) return "—";

	if (params.encounterStatus === "CANCELLED") {
		return params.closedAt
			? `ยกเลิก ${formatEncounterClockLabel(params.closedAt)}`
			: "ยกเลิกเคส";
	}

	if (params.encounterStatus === "CLOSED") {
		return params.closedAt
			? `ปิดเคส ${formatEncounterClockLabel(params.closedAt)}`
			: "ปิดเคสแล้ว";
	}

	const endMs = params.nowMs ?? Date.now();
	const diffMinutes = Math.max(1, Math.floor((endMs - startedMs) / 60_000));
	if (diffMinutes < 60) {
		return `เปิดมาแล้ว ${diffMinutes} นาที`;
	}
	const hours = Math.floor(diffMinutes / 60);
	const minutes = diffMinutes % 60;
	if (hours >= 24) {
		const days = Math.floor(hours / 24);
		return `เปิดมาแล้ว ${days} วัน`;
	}
	return minutes > 0
		? `เปิดมาแล้ว ${hours} ชม. ${minutes} น.`
		: `เปิดมาแล้ว ${hours} ชม.`;
}
