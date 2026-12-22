import { getTodayBangkokIsoDate } from "#/shared/helpers/bangkok-date.helper";
import type { PetWeightItemDto } from "#/shared/schemas/pets/pet-responses.schema";

function addDaysToIsoDate(isoDate: string, deltaDays: number): string {
	const [year, month, day] = isoDate.split("-").map(Number);
	const utc = new Date(Date.UTC(year, month - 1, day + deltaDays));
	const y = String(utc.getUTCFullYear()).padStart(4, "0");
	const m = String(utc.getUTCMonth() + 1).padStart(2, "0");
	const d = String(utc.getUTCDate()).padStart(2, "0");
	return `${y}-${m}-${d}`;
}

function buildBangkokIsoDateTime(
	isoDate: string,
	minutesOfDay: number,
): string {
	const hours = Math.floor(minutesOfDay / 60);
	const minutes = minutesOfDay % 60;
	const hh = String(hours).padStart(2, "0");
	const mm = String(minutes).padStart(2, "0");
	return `${isoDate}T${hh}:${mm}:00+07:00`;
}

export function createInitialSyntheticPetWeightsSeed(
	todayIso = getTodayBangkokIsoDate(),
): Record<number, readonly PetWeightItemDto[]> {
	const d30 = addDaysToIsoDate(todayIso, -30);
	const d14 = addDaysToIsoDate(todayIso, -14);
	const d7 = addDaysToIsoDate(todayIso, -7);
	const yesterday = addDaysToIsoDate(todayIso, -1);

	let seq = 9001;
	const makeItem = (
		weightKg: number,
		isoDate: string,
		minutesOfDay: number,
	): PetWeightItemDto => {
		const timestamp = buildBangkokIsoDateTime(isoDate, minutesOfDay);
		return {
			weightId: seq++,
			weightKg,
			measuredAt: timestamp,
			createdAt: timestamp,
		};
	};

	const map: Record<number, PetWeightItemDto[]> = {
		9141: [
			makeItem(4.4, todayIso, 9 * 60 + 48),
			makeItem(4.5, d14, 14 * 60 + 15),
			makeItem(4.6, d30, 10 * 60 + 30),
		],
		9105: [
			makeItem(14.5, todayIso, 9 * 60 + 32),
			makeItem(14.2, d30, 11 * 60 + 20),
		],
		9106: [
			makeItem(4.9, todayIso, 9 * 60 + 5),
			makeItem(5.15, d14, 15 * 60 + 10),
			makeItem(5.3, d30, 9 * 60 + 45),
		],
		9107: [
			makeItem(0.12, todayIso, 8 * 60 + 20),
			makeItem(0.115, d30, 16 * 60 + 0),
		],
		9150: [
			makeItem(3.4, todayIso, 9 * 60 + 40),
			makeItem(3.25, d30, 13 * 60 + 10),
		],
		9151: [
			// ยังไม่ชั่งวันนี้ เพื่อให้เห็นสถานะ "ยังไม่ได้ชั่งวันนี้" ในเคสตัวอย่าง #6
			makeItem(11.2, d14, 10 * 60 + 15),
			makeItem(10.9, d30, 11 * 60 + 0),
		],
		9152: [makeItem(8.6, yesterday, 15 * 60 + 30)],
		9153: [makeItem(3.9, todayIso, 8 * 60 + 45), makeItem(3.8, d30, 14 * 60)],
	};

	const fallbackWeights: Readonly<Record<number, number>> = {
		9154: 6.5,
		9155: 4.8,
		9156: 7.2,
		9157: 5.4,
		9158: 9.1,
		9159: 4.2,
		9160: 6.8,
		9161: 12.4,
		9162: 5.6,
		9163: 7.9,
		9164: 3.7,
		9165: 6.2,
		9166: 8.1,
	};

	for (const [petIdStr, weightKg] of Object.entries(fallbackWeights)) {
		map[Number(petIdStr)] = [makeItem(weightKg, d7, 10 * 60)];
	}

	return map;
}
