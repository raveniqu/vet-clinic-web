import { SEED_OWNER_EMPLOYEE } from "#/client/caches/employees/mocks/employees.mock-seed";
import { buildBangkokIsoDateTime } from "#/client/shared/helpers/bangkok-time.helper";
import { getTodayBangkokIsoDate } from "#/shared/helpers/bangkok-date.helper";
import type { CostEstimateRecordDto } from "#/shared/schemas/estimates/estimate-responses.schema";

function addDaysToIsoDate(isoDate: string, deltaDays: number): string {
	const [year, month, day] = isoDate.split("-").map(Number);
	const utc = new Date(Date.UTC(year, month - 1, day + deltaDays));
	const y = String(utc.getUTCFullYear()).padStart(4, "0");
	const m = String(utc.getUTCMonth() + 1).padStart(2, "0");
	const d = String(utc.getUTCDate()).padStart(2, "0");
	return `${y}-${m}-${d}`;
}

export function createInitialCostEstimatesSeed(
	todayIso = getTodayBangkokIsoDate(),
): readonly CostEstimateRecordDto[] {
	const yesterdayIso = addDaysToIsoDate(todayIso, -1);
	const validUntilNextWeek = addDaysToIsoDate(todayIso, 7);
	const actorId = SEED_OWNER_EMPLOYEE.employeeId;
	const actorName = SEED_OWNER_EMPLOYEE.fullName;

	return [
		{
			costEstimateId: 1,
			estimateNumber: "EST-202612-OP0005",
			encounterId: 5,
			encounterNumber: "ENC-202612-OP0005",
			ownerId: 9050,
			ownerName: "นางสาวนภัสสร กุลธวัช",
			petId: 9150,
			petName: "โมจิ",
			estimatedMinTotal: 2650,
			estimatedMaxTotal: 3200,
			validUntil: validUntilNextWeek,
			estimateStatus: "PRESENTED",
			notes:
				"ประเมินค่าผ่าตัดทำหมันแมวเพศเมีย ตรวจเลือดก่อนวางยาสลบ และยาแก้ปวด/ปฏิชีวนะเบื้องต้น",
			createdAt: buildBangkokIsoDateTime(todayIso, 9 * 60 + 42),
			updatedAt: buildBangkokIsoDateTime(todayIso, 9 * 60 + 45),
			createdBy: actorId,
			createdByName: actorName,
			updatedBy: actorId,
			updatedByName: actorName,
			items: [
				{
					estimateItemId: 1,
					costEstimateId: 1,
					itemSourceType: "SERVICE",
					serviceCatalogId: 16,
					productId: null,
					itemNameSnapshot: "ผ่าตัดทำหมันแมว (Ovariohysterectomy / Castration)",
					quantity: 1,
					unitPriceMin: 1800,
					unitPriceMax: 2100,
					createdAt: buildBangkokIsoDateTime(todayIso, 9 * 60 + 42),
				},
				{
					estimateItemId: 2,
					costEstimateId: 1,
					itemSourceType: "SERVICE",
					serviceCatalogId: 20,
					productId: null,
					itemNameSnapshot: "ตรวจเลือดและค่าตับไตก่อนวางยาสลบ",
					quantity: 1,
					unitPriceMin: 850,
					unitPriceMax: 1100,
					createdAt: buildBangkokIsoDateTime(todayIso, 9 * 60 + 42),
				},
			],
		},
		{
			costEstimateId: 2,
			estimateNumber: "EST-202612-DT0006",
			encounterId: 6,
			encounterNumber: "ENC-202612-OP0006",
			ownerId: 9051,
			ownerName: "นายธีรภัทร พงษ์พิทักษ์",
			petId: 9151,
			petName: "สมชาย",
			estimatedMinTotal: 2200,
			estimatedMaxTotal: 4600,
			validUntil: validUntilNextWeek,
			estimateStatus: "PRESENTED",
			notes: "ค่าขูดหินปูนและขัดฟันสุนัข เผื่องบประมาณกรณีต้องถอนฟันกรามที่โยก 1–2 ซี่",
			createdAt: buildBangkokIsoDateTime(todayIso, 9 * 60 + 28),
			updatedAt: buildBangkokIsoDateTime(todayIso, 9 * 60 + 30),
			createdBy: actorId,
			createdByName: actorName,
			updatedBy: actorId,
			updatedByName: actorName,
			items: [
				{
					estimateItemId: 3,
					costEstimateId: 2,
					itemSourceType: "SERVICE",
					serviceCatalogId: 10,
					productId: null,
					itemNameSnapshot: "ขูดหินปูนและขัดฟันสุนัข (Ultrasonic Scaling)",
					quantity: 1,
					unitPriceMin: 2200,
					unitPriceMax: 2200,
					createdAt: buildBangkokIsoDateTime(todayIso, 9 * 60 + 28),
				},
				{
					estimateItemId: 4,
					costEstimateId: 2,
					itemSourceType: "SERVICE",
					serviceCatalogId: 18,
					productId: null,
					itemNameSnapshot: "ถอนฟัน (ต่อซี่ — กรณีพบรากฟันอักเสบ)",
					quantity: 2,
					unitPriceMin: 0,
					unitPriceMax: 1200,
					createdAt: buildBangkokIsoDateTime(todayIso, 9 * 60 + 28),
				},
			],
		},
		{
			costEstimateId: 3,
			estimateNumber: "EST-202612-SR0007",
			encounterId: 7,
			encounterNumber: "ENC-202612-OP0007",
			ownerId: 9052,
			ownerName: "นางรุ่งนภา เจริญสุข",
			petId: 9152,
			petName: "คอปเตอร์",
			estimatedMinTotal: 2500,
			estimatedMaxTotal: 2700,
			validUntil: todayIso,
			estimateStatus: "ACCEPTED",
			notes: "เปิดระบายฝี เย็บตกแต่งแผล และล้างทำความสะอาดแผลสะโพกซ้าย",
			createdAt: buildBangkokIsoDateTime(todayIso, 8 * 60 + 58),
			updatedAt: buildBangkokIsoDateTime(todayIso, 9 * 60),
			createdBy: actorId,
			createdByName: actorName,
			updatedBy: actorId,
			updatedByName: actorName,
			items: [
				{
					estimateItemId: 5,
					costEstimateId: 3,
					itemSourceType: "SERVICE",
					serviceCatalogId: 17,
					productId: null,
					itemNameSnapshot: "ผ่าตัดเล็ก เย็บแผล / เปิดระบายฝี",
					quantity: 1,
					unitPriceMin: 2500,
					unitPriceMax: 2500,
					createdAt: buildBangkokIsoDateTime(todayIso, 8 * 60 + 58),
				},
				{
					estimateItemId: 6,
					costEstimateId: 3,
					itemSourceType: "SERVICE",
					serviceCatalogId: 22,
					productId: null,
					itemNameSnapshot: "ล้างแผลและทำแผลต่อเนื่อง",
					quantity: 1,
					unitPriceMin: 0,
					unitPriceMax: 200,
					createdAt: buildBangkokIsoDateTime(todayIso, 8 * 60 + 58),
				},
			],
		},
		{
			costEstimateId: 4,
			estimateNumber: "EST-202612-SR0020",
			encounterId: 20,
			encounterNumber: "ENC-202612-HS0020",
			ownerId: 9065,
			ownerName: "นายชัยวัฒน์ ประเสริฐ",
			petId: 9165,
			petName: "สิงโต",
			estimatedMinTotal: 2800,
			estimatedMaxTotal: 3200,
			validUntil: yesterdayIso,
			estimateStatus: "ACCEPTED",
			notes: "ทำหมันสุนัขเพศผู้และยาบรรเทาปวดหลังผ่าตัด",
			createdAt: buildBangkokIsoDateTime(yesterdayIso, 13 * 60 + 50),
			updatedAt: buildBangkokIsoDateTime(yesterdayIso, 13 * 60 + 55),
			createdBy: actorId,
			createdByName: actorName,
			updatedBy: actorId,
			updatedByName: actorName,
			items: [
				{
					estimateItemId: 7,
					costEstimateId: 4,
					itemSourceType: "SERVICE",
					serviceCatalogId: 9,
					productId: null,
					itemNameSnapshot: "ผ่าตัดทำหมันสุนัข",
					quantity: 1,
					unitPriceMin: 2800,
					unitPriceMax: 3200,
					createdAt: buildBangkokIsoDateTime(yesterdayIso, 13 * 60 + 50),
				},
			],
		},
	];
}
