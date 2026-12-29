import { getTodayBangkokIsoDate } from "#/shared/helpers/bangkok-date.helper";
import type { ClinicClosureDto } from "#/shared/schemas/core/core-responses.schema";

function addDaysToIsoDate(isoDate: string, deltaDays: number): string {
	const [year, month, day] = isoDate.split("-").map(Number);
	const utc = new Date(Date.UTC(year, month - 1, day + deltaDays));
	const y = String(utc.getUTCFullYear()).padStart(4, "0");
	const m = String(utc.getUTCMonth() + 1).padStart(2, "0");
	const d = String(utc.getUTCDate()).padStart(2, "0");
	return `${y}-${m}-${d}`;
}

export function buildSeedCoreClinicClosures(
	todayIso = getTodayBangkokIsoDate(),
): readonly ClinicClosureDto[] {
	const closureDate = addDaysToIsoDate(todayIso, 5);
	return [
		{
			closureId: 1,
			closureType: "MAINTENANCE",
			closureName: "ปิดคลินิกฆ่าเชื้อใหญ่และบำรุงรักษาเครื่องเอกซเรย์",
			closureReason: "ปิดทำการทั้งวันเพื่อตรวจสอบเครื่องเอกซเรย์ประจำไตรมาส",
			startAt: `${closureDate}T00:00:00+07:00`,
			endAt: `${closureDate}T23:59:00+07:00`,
			isRecurring: false,
			recurrenceRule: null,
			status: "SCHEDULED",
		},
		{
			closureId: 2,
			closureType: "PUBLIC_HOLIDAY",
			closureName: "วันหยุดเทศกาลสงกรานต์",
			closureReason: "ปิดให้บริการประจำปีช่วงเทศกาลสงกรานต์ (13–15 เมษายน)",
			startAt: "2026-04-13T00:00:00+07:00",
			endAt: "2026-04-15T23:59:00+07:00",
			isRecurring: true,
			recurrenceRule: {
				freq: "YEARLY",
				interval: 1,
				bymonth: [4],
				bymonthday: [13, 14, 15],
				until: null,
			},
			status: "SCHEDULED",
		},
	];
}
