import {
	formatThaiLongDate,
	formatThaiShortDate,
} from "#/client/shared/helpers/formatters";
import type {
	PetAdministrationRouteDto,
	PetPreventiveCategoryDto,
	PetVaccinationSourceDto,
	PetVaccineVerificationStatusDto,
} from "#/shared/schemas/pets/pet-enums.schema";
import type {
	PetVaccineHistoryDto,
	PetVaccinePlanDto,
} from "#/shared/schemas/pets/pet-responses.schema";

export type PreventiveCategoryFilter = "ALL" | PetPreventiveCategoryDto;
export type HistorySourceFilter = "ALL" | PetVaccinationSourceDto;

export interface CategoryFilterOption {
	value: PreventiveCategoryFilter;
	label: string;
	count: number;
}

export interface SourceFilterOption {
	value: HistorySourceFilter;
	label: string;
}

export const HISTORY_PAGE_SIZE = 6;

const PLAN_STATUS_PRIORITY: Record<PetVaccinePlanDto["planStatus"], number> = {
	OVERDUE: 0,
	DUE: 1,
	PLANNED: 2,
	COMPLETED: 3,
	SKIPPED: 4,
	CANCELLED: 5,
};

export const HISTORY_SOURCE_OPTIONS: readonly SourceFilterOption[] = [
	{ value: "ALL", label: "ทุกแหล่งที่มา" },
	{ value: "IN_CLINIC", label: "ฉีด/ให้ในคลินิก" },
	{ value: "EXTERNAL_CLINIC", label: "ยืนยันจากสมุดคลินิกอื่น" },
	{ value: "OWNER_REPORTED", label: "เจ้าของแจ้ง (รอยืนยัน)" },
];

const THAI_TIME_FORMATTER = new Intl.DateTimeFormat("th-TH", {
	hour: "2-digit",
	minute: "2-digit",
	hour12: false,
});

function parseIsoCalendarDate(isoDate: string): Date | null {
	const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate.trim());
	if (!match) return null;
	const year = Number(match[1]);
	const month = Number(match[2]);
	const day = Number(match[3]);
	return new Date(year, month - 1, day);
}

function getDayDifference(targetIso: string, referenceIso: string): number {
	const target = parseIsoCalendarDate(targetIso);
	const reference = parseIsoCalendarDate(referenceIso);
	if (!target || !reference) return 0;
	const msPerDay = 1000 * 60 * 60 * 24;
	return Math.round((target.getTime() - reference.getTime()) / msPerDay);
}

export function formatCategoryLabel(
	category: PetPreventiveCategoryDto,
): string {
	switch (category) {
		case "VACCINE":
			return "วัคซีน";
		case "DEWORMING":
			return "ถ่ายพยาธิ";
		case "PARASITE_CONTROL":
			return "เห็บหมัด/หนอนหัวใจ";
	}
}

export function formatSourceLabel(source: PetVaccinationSourceDto): string {
	switch (source) {
		case "IN_CLINIC":
			return "ในคลินิก";
		case "EXTERNAL_CLINIC":
			return "คลินิกอื่น";
		case "OWNER_REPORTED":
			return "เจ้าของแจ้ง";
	}
}

export function formatVerificationLabel(
	status: PetVaccineVerificationStatusDto,
): string {
	switch (status) {
		case "VERIFIED_IN_CLINIC":
			return "ยืนยันจากการรับบริการในคลินิก";
		case "DOCUMENT_VERIFIED":
			return "ยืนยันจากสมุด/ใบรับรอง";
		case "UNVERIFIED_OWNER_REPORT":
			return "คำบอกเล่าเจ้าของ (รอยืนยัน)";
	}
}

export function formatRouteLabel(
	route: PetAdministrationRouteDto | null,
): string {
	switch (route) {
		case "SUBCUTANEOUS":
			return "ฉีดใต้ผิวหนัง (SC)";
		case "INTRAMUSCULAR":
			return "ฉีดเข้ากล้ามเนื้อ (IM)";
		case "ORAL":
			return "รับประทาน (Oral)";
		case "TOPICAL":
			return "หยอดผิวหนัง (Topical)";
		case "INTRANASAL":
			return "หยอดจมูก (Intranasal)";
		default:
			return "—";
	}
}

export function formatPlanUrgencyLabel(
	plan: PetVaccinePlanDto,
	referenceDate: string,
): string {
	if (plan.planStatus === "COMPLETED") return "ฉีดครบตามแผนแล้ว";
	if (plan.planStatus === "SKIPPED") return "ข้ามรอบนี้";
	if (plan.planStatus === "CANCELLED") return "ยกเลิกแผน";

	const diffDays = getDayDifference(plan.plannedDueDate, referenceDate);

	if (plan.planStatus === "OVERDUE" || diffDays < 0) {
		const overdueDays = Math.abs(diffDays);
		return overdueDays > 0 ? `เลยกำหนด ${overdueDays} วัน` : "เลยกำหนดแล้ว";
	}

	if (diffDays === 0) return "ครบกำหนดวันนี้";
	if (plan.planStatus === "DUE") return `ครบกำหนดใน ${diffDays} วัน`;

	return "วางแผนไว้ล่วงหน้า";
}

export function formatAppointmentSlotLabel(isoDateTime: string): string {
	const parsed = new Date(isoDateTime);
	if (Number.isNaN(parsed.getTime())) return formatThaiShortDate(isoDateTime);
	const shortDate = formatThaiShortDate(parsed);
	const time = THAI_TIME_FORMATTER.format(parsed);
	return `${shortDate} ${time} น.`;
}

export function formatShortThaiDate(isoDate: string | null): string {
	return formatThaiShortDate(isoDate, "—");
}

export function formatLongThaiDate(isoDate: string | null): string {
	return formatThaiLongDate(isoDate, "—");
}

export function buildCategoryOptions(
	plans: readonly PetVaccinePlanDto[],
	history: readonly PetVaccineHistoryDto[],
): readonly CategoryFilterOption[] {
	const countByCategory = (cat: PetPreventiveCategoryDto) =>
		plans.filter((plan) => plan.category === cat).length +
		history.filter((record) => record.category === cat).length;

	return [
		{ value: "ALL", label: "ทั้งหมด", count: plans.length + history.length },
		{ value: "VACCINE", label: "วัคซีน", count: countByCategory("VACCINE") },
		{
			value: "DEWORMING",
			label: "ถ่ายพยาธิ",
			count: countByCategory("DEWORMING"),
		},
		{
			value: "PARASITE_CONTROL",
			label: "เห็บหมัด/หนอนหัวใจ",
			count: countByCategory("PARASITE_CONTROL"),
		},
	];
}

export function partitionVaccinePlans(
	plans: readonly PetVaccinePlanDto[],
	activeCategory: PreventiveCategoryFilter,
) {
	const scopedPlans =
		activeCategory === "ALL"
			? plans
			: plans.filter((plan) => plan.category === activeCategory);

	const activePlans = scopedPlans
		.filter(
			(plan) =>
				plan.planStatus === "OVERDUE" ||
				plan.planStatus === "DUE" ||
				plan.planStatus === "PLANNED",
		)
		.sort((a, b) => {
			const priorityDiff =
				PLAN_STATUS_PRIORITY[a.planStatus] - PLAN_STATUS_PRIORITY[b.planStatus];
			if (priorityDiff !== 0) return priorityDiff;
			return a.plannedDueDate.localeCompare(b.plannedDueDate);
		});

	const archivedPlans = scopedPlans
		.filter(
			(plan) =>
				plan.planStatus === "COMPLETED" ||
				plan.planStatus === "SKIPPED" ||
				plan.planStatus === "CANCELLED",
		)
		.sort((a, b) => b.plannedDueDate.localeCompare(a.plannedDueDate));

	return {
		activePlans,
		archivedPlans,
		visibleOverdueCount: activePlans.filter(
			(plan) => plan.planStatus === "OVERDUE",
		).length,
		visibleDueCount: activePlans.filter((plan) => plan.planStatus === "DUE")
			.length,
	};
}

export function filterAndSortVaccineHistory(
	history: readonly PetVaccineHistoryDto[],
	filters: {
		activeCategory: PreventiveCategoryFilter;
		sourceFilter: HistorySourceFilter;
		searchQuery: string;
	},
): readonly PetVaccineHistoryDto[] {
	const normalizedQuery = filters.searchQuery.trim().toLowerCase();

	return history
		.filter((record) => {
			if (
				filters.activeCategory !== "ALL" &&
				record.category !== filters.activeCategory
			) {
				return false;
			}
			if (
				filters.sourceFilter !== "ALL" &&
				record.source !== filters.sourceFilter
			) {
				return false;
			}
			if (!normalizedQuery) {
				return true;
			}

			const haystack = [
				record.itemName,
				record.targetDiseases,
				record.lotNumber,
				record.manufacturer,
				record.administeredByName,
				record.externalVetName,
				record.externalClinicName,
				record.encounterCode,
				record.serviceNameSnapshot,
				record.dispensingNumber,
			]
				.filter(Boolean)
				.join(" ")
				.toLowerCase();

			return haystack.includes(normalizedQuery);
		})
		.sort((a, b) => b.administeredDate.localeCompare(a.administeredDate));
}

export function formatDispensedInventorySummary(
	record: Pick<
		PetVaccineHistoryDto,
		"dispensingNumber" | "dispensedQty" | "dispensedUnit"
	>,
): string | null {
	if (!record.dispensingNumber) return null;
	if (record.dispensedQty !== null && record.dispensedUnit) {
		const qtyText = (
			Math.round(record.dispensedQty * 1000) / 1000
		).toLocaleString("th-TH", { maximumFractionDigits: 3 });
		return `เบิกจากคลัง ${record.dispensingNumber} · ตัด ${qtyText} ${record.dispensedUnit}`;
	}
	return `เบิกจากคลัง ${record.dispensingNumber}`;
}
