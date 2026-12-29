import {
	inferApplicableSpeciesGroups,
	inferServiceVisitIntentHint,
} from "#/client/features/appointments/helpers/appointment/appointment-service-classification.helper";
import type { AppCollapsibleArchivedItem } from "#/client/shared/components/app-collapsible-archived-footer";
import { parseIsoDateToUtcNoon } from "#/client/shared/helpers/bangkok-time.helper";
import {
	formatPhoneNumber,
	formatThaiShortDate,
} from "#/client/shared/helpers/formatters";
import type {
	AppointmentFollowUpStatusDto,
	AppointmentFollowUpTypeDto,
	AppointmentTypeDto,
	VaccinePlanStatusDto,
} from "#/shared/schemas/appointments/appointment-enums.schema";
import type {
	RecallFollowUpItemDto,
	RecallVaccinePlanItemDto,
} from "#/shared/schemas/appointments/appointment-responses.schema";
import type { CoreSpeciesGroupDto } from "#/shared/schemas/core/core-enums.schema";
import type {
	ServiceCatalogItemDto,
	ServiceCategoryDto,
} from "#/shared/schemas/core/core-responses.schema";
import type { PetPreventiveCategoryDto } from "#/shared/schemas/pets/pet-enums.schema";
import type {
	AppointmentNewSheetPrefill,
	AppointmentSelectedPatientState,
} from "../../models/appointment/appointment.model";
import type {
	AppointmentRecallCloseTarget,
	AppointmentRecallContactTarget,
	AppointmentRecallCounts,
	AppointmentRecallFollowUpTypeFilter,
	AppointmentRecallItemView,
	AppointmentRecallStatusMeta,
	AppointmentRecallUrgencyBucket,
	AppointmentRecallUrgencyGroup,
	AppointmentRecallVaccineCategoryFilter,
} from "../../models/appointment/appointment-recall.model";
import { getPetStatusBookingMeta } from "./appointment-display.helper";

const MS_PER_DAY = 86_400_000;
const DUE_SOON_WINDOW_DAYS = 7;

export const FOLLOW_UP_TYPE_LABEL: Record<AppointmentFollowUpTypeDto, string> =
	{
		RECHECK: "นัดตรวจติดตาม",
		SUTURE_REMOVAL: "ตัดไหม",
		LAB_RECHECK: "ติดตามผลแล็บ",
		VACCINE_NEXT: "วัคซีนเข็มถัดไป",
		PHONE_CHECK: "โทรติดตามอาการ",
	};

export const FOLLOW_UP_STATUS_META: Record<
	AppointmentFollowUpStatusDto,
	AppointmentRecallStatusMeta
> = {
	PENDING: { label: "รอดำเนินการ", tone: "warning" },
	SCHEDULED: { label: "ลงนัดแล้ว", tone: "info" },
	COMPLETED: { label: "เสร็จสิ้นแล้ว", tone: "success" },
	CANCELLED: { label: "ปิดรายการแล้ว", tone: "ghost" },
};

export const PREVENTIVE_CATEGORY_LABEL: Record<
	PetPreventiveCategoryDto,
	string
> = {
	VACCINE: "วัคซีน",
	PARASITE_CONTROL: "ป้องกันเห็บหมัด/ไร",
	DEWORMING: "ถ่ายพยาธิ",
};

export const VACCINE_PLAN_STATUS_META: Record<
	VaccinePlanStatusDto,
	AppointmentRecallStatusMeta
> = {
	PLANNED: { label: "ตามกำหนดล่วงหน้า", tone: "info" },
	DUE: { label: "ครบกำหนด", tone: "warning" },
	OVERDUE: { label: "เกินกำหนด", tone: "negative" },
	COMPLETED: { label: "รับบริการแล้ว", tone: "success" },
	SKIPPED: { label: "ข้ามรอบนี้", tone: "ghost" },
	CANCELLED: { label: "ยกเลิกแผนแล้ว", tone: "ghost" },
};

const URGENCY_BUCKET_ORDER: Record<AppointmentRecallUrgencyBucket, number> = {
	OVERDUE: 0,
	DUE_SOON: 1,
	UPCOMING: 2,
};

const URGENCY_GROUP_META: Record<
	AppointmentRecallUrgencyBucket,
	{ heading: string; tone: "negative" | "warning" | "info" }
> = {
	OVERDUE: {
		heading: "เกินกำหนด (ควรติดต่อด่วน)",
		tone: "negative",
	},
	DUE_SOON: {
		heading: "ครบกำหนดวันนี้ – 7 วันข้างหน้า",
		tone: "warning",
	},
	UPCOMING: {
		heading: "กำหนดล่วงหน้า (มากกว่า 7 วัน)",
		tone: "info",
	},
};

export function diffCalendarDays(targetIso: string, todayIso: string): number {
	const targetMs = parseIsoDateToUtcNoon(targetIso).getTime();
	const todayMs = parseIsoDateToUtcNoon(todayIso).getTime();
	return Math.round((targetMs - todayMs) / MS_PER_DAY);
}

export function computeRecallUrgency(
	dueDateIso: string,
	todayIso: string,
): { bucket: AppointmentRecallUrgencyBucket; urgencyLabel: string } {
	const daysDiff = diffCalendarDays(dueDateIso, todayIso);
	if (daysDiff < 0) {
		return {
			bucket: "OVERDUE",
			urgencyLabel: `เกินกำหนด ${Math.abs(daysDiff)} วัน`,
		};
	}
	if (daysDiff === 0) {
		return {
			bucket: "DUE_SOON",
			urgencyLabel: "ครบกำหนดวันนี้",
		};
	}
	if (daysDiff === 1) {
		return {
			bucket: "DUE_SOON",
			urgencyLabel: "ครบกำหนดพรุ่งนี้",
		};
	}
	if (daysDiff <= DUE_SOON_WINDOW_DAYS) {
		return {
			bucket: "DUE_SOON",
			urgencyLabel: `อีก ${daysDiff} วัน`,
		};
	}
	return {
		bucket: "UPCOMING",
		urgencyLabel: `อีก ${daysDiff} วัน`,
	};
}

function normalizePhoneState(rawOwnerPhone: string): {
	rawPhone: string;
	formattedPhone: string;
	hasValidPhone: boolean;
} {
	const rawPhone = rawOwnerPhone.trim();
	const digits = rawPhone.replace(/\D/g, "");
	return {
		rawPhone,
		formattedPhone: digits.length > 0 ? formatPhoneNumber(rawPhone) : "-",
		hasValidPhone: digits.length >= 9,
	};
}

function buildFollowUpStatusMeta(
	item: RecallFollowUpItemDto,
	urgencyBucket: AppointmentRecallUrgencyBucket,
): AppointmentRecallStatusMeta {
	if (item.linkedAppointmentId !== null && item.status === "PENDING") {
		return FOLLOW_UP_STATUS_META.SCHEDULED;
	}
	if (item.status === "PENDING" && urgencyBucket === "OVERDUE") {
		return { label: "เกินกำหนดติดต่อ", tone: "negative" };
	}
	return FOLLOW_UP_STATUS_META[item.status];
}

function buildVaccineStatusMeta(
	item: RecallVaccinePlanItemDto,
	urgencyBucket: AppointmentRecallUrgencyBucket,
): AppointmentRecallStatusMeta {
	if (item.linkedAppointmentId !== null) {
		if (
			item.planStatus === "COMPLETED" ||
			item.planStatus === "SKIPPED" ||
			item.planStatus === "CANCELLED"
		) {
			return VACCINE_PLAN_STATUS_META[item.planStatus];
		}
		return { label: "ลงนัดแล้ว", tone: "info" };
	}
	if (item.planStatus === "PLANNED" && urgencyBucket === "DUE_SOON") {
		return VACCINE_PLAN_STATUS_META.DUE;
	}
	if (
		(item.planStatus === "PLANNED" || item.planStatus === "DUE") &&
		urgencyBucket === "OVERDUE"
	) {
		return VACCINE_PLAN_STATUS_META.OVERDUE;
	}
	return VACCINE_PLAN_STATUS_META[item.planStatus];
}

export function isFollowUpArchived(item: RecallFollowUpItemDto): boolean {
	return (
		item.status === "SCHEDULED" ||
		item.status === "COMPLETED" ||
		item.status === "CANCELLED" ||
		item.linkedAppointmentId !== null
	);
}

export function isVaccinePlanArchived(item: RecallVaccinePlanItemDto): boolean {
	return (
		item.planStatus === "COMPLETED" ||
		item.planStatus === "SKIPPED" ||
		item.planStatus === "CANCELLED" ||
		item.linkedAppointmentId !== null
	);
}

export function mapFollowUpToRecallItem(
	raw: RecallFollowUpItemDto,
	todayIso: string,
	getVetShortName: (veterinarianId: number | null) => string,
): AppointmentRecallItemView {
	const urgency = computeRecallUrgency(raw.recommendedDate, todayIso);
	const phone = normalizePhoneState(raw.ownerPhone);
	const petStatusMeta = getPetStatusBookingMeta(raw.petStatus);
	const archived = isFollowUpArchived(raw);
	const isUnavailable = !petStatusMeta.canBook;
	const canAct = !archived && !isUnavailable;

	return {
		key: `FU-${raw.followUpId}`,
		kind: "FOLLOW_UP",
		source: { kind: "FOLLOW_UP", raw },
		petId: raw.petId,
		petName: raw.petName,
		petCode: raw.petCode,
		speciesName: raw.speciesName,
		speciesGroup: raw.speciesGroup,
		breedName: raw.breedName,
		petStatus: raw.petStatus,
		ownerId: raw.ownerId,
		ownerName: raw.ownerName,
		rawPhone: phone.rawPhone,
		formattedPhone: phone.formattedPhone,
		hasValidPhone: phone.hasValidPhone,
		hasPdpaConsent: raw.ownerAppointmentConsent,
		dueDateIso: raw.recommendedDate,
		dueDateLabel: formatThaiShortDate(raw.recommendedDate, raw.recommendedDate),
		validWindowLabel: null,
		urgencyBucket: urgency.bucket,
		urgencyLabel: urgency.urgencyLabel,
		categoryLabel: FOLLOW_UP_TYPE_LABEL[raw.followUpType],
		title: raw.reason,
		subtitle: null,
		vetShortName:
			raw.veterinarianId !== null ? getVetShortName(raw.veterinarianId) : null,
		encounterNumber: raw.encounterNumber,
		statusMeta: buildFollowUpStatusMeta(raw, urgency.bucket),
		contactLogNotes: raw.contactLogNotes,
		skipOrCancelReason: null,
		linkedAppointmentId: raw.linkedAppointmentId,
		linkedAppointmentNumber: raw.linkedAppointmentNumber,
		isPhoneCheckPrimary: raw.followUpType === "PHONE_CHECK",
		isDeceasedOrUnavailable: isUnavailable,
		petUnavailableLabel: isUnavailable ? petStatusMeta.label : null,
		canRecordContact: canAct,
		canCompletePhoneCheck: canAct && raw.followUpType === "PHONE_CHECK",
		canBookAppointment: canAct,
		canCloseOrSkip: !archived,
		closeActionLabel: !archived ? "ปิดเคส / ยกเลิก" : null,
		followUpType: raw.followUpType,
		followUpStatus: raw.status,
		preventiveCategory: null,
		vaccinePlanStatus: null,
	};
}

function buildValidWindowLabel(
	earliestValidDate: string | null,
	latestValidDate: string | null,
): string | null {
	if (!earliestValidDate && !latestValidDate) {
		return null;
	}
	if (earliestValidDate && latestValidDate) {
		return `ช่วงรับได้ ${formatThaiShortDate(earliestValidDate, earliestValidDate)} – ${formatThaiShortDate(latestValidDate, latestValidDate)}`;
	}
	if (earliestValidDate) {
		return `รับได้ตั้งแต่ ${formatThaiShortDate(earliestValidDate, earliestValidDate)}`;
	}
	return latestValidDate
		? `รับได้ไม่เกิน ${formatThaiShortDate(latestValidDate, latestValidDate)}`
		: null;
}

export function mapVaccinePlanToRecallItem(
	raw: RecallVaccinePlanItemDto,
	todayIso: string,
): AppointmentRecallItemView {
	const urgency = computeRecallUrgency(raw.plannedDueDate, todayIso);
	const phone = normalizePhoneState(raw.ownerPhone);
	const petStatusMeta = getPetStatusBookingMeta(raw.petStatus);
	const archived = isVaccinePlanArchived(raw);
	const isUnavailable = !petStatusMeta.canBook;
	const canAct = !archived && !isUnavailable;
	const title = raw.doseSequence
		? `${raw.itemName} (${raw.doseSequence})`
		: raw.itemName;

	return {
		key: `VP-${raw.vaccinationPlanId}`,
		kind: "VACCINE_PLAN",
		source: { kind: "VACCINE_PLAN", raw },
		petId: raw.petId,
		petName: raw.petName,
		petCode: raw.petCode,
		speciesName: raw.speciesName,
		speciesGroup: raw.speciesGroup,
		breedName: raw.breedName,
		petStatus: raw.petStatus,
		ownerId: raw.ownerId,
		ownerName: raw.ownerName,
		rawPhone: phone.rawPhone,
		formattedPhone: phone.formattedPhone,
		hasValidPhone: phone.hasValidPhone,
		hasPdpaConsent: raw.ownerAppointmentConsent,
		dueDateIso: raw.plannedDueDate,
		dueDateLabel: formatThaiShortDate(raw.plannedDueDate, raw.plannedDueDate),
		validWindowLabel: buildValidWindowLabel(
			raw.earliestValidDate,
			raw.latestValidDate,
		),
		urgencyBucket: urgency.bucket,
		urgencyLabel: urgency.urgencyLabel,
		categoryLabel: PREVENTIVE_CATEGORY_LABEL[raw.category],
		title,
		subtitle: `ป้องกัน: ${raw.targetDiseases}`,
		vetShortName: null,
		encounterNumber: null,
		statusMeta: buildVaccineStatusMeta(raw, urgency.bucket),
		contactLogNotes: raw.contactLogNotes,
		skipOrCancelReason: raw.skipOrCancelReason,
		linkedAppointmentId: raw.linkedAppointmentId,
		linkedAppointmentNumber: raw.linkedAppointmentNumber,
		isPhoneCheckPrimary: false,
		isDeceasedOrUnavailable: isUnavailable,
		petUnavailableLabel: isUnavailable ? petStatusMeta.label : null,
		canRecordContact: canAct,
		canCompletePhoneCheck: false,
		canBookAppointment: canAct,
		canCloseOrSkip: !archived,
		closeActionLabel: !archived ? "ข้ามรอบนี้" : null,
		followUpType: null,
		followUpStatus: null,
		preventiveCategory: raw.category,
		vaccinePlanStatus: raw.planStatus,
	};
}

export function sortRecallItems(
	items: readonly AppointmentRecallItemView[],
): AppointmentRecallItemView[] {
	return [...items].sort((a, b) => {
		const dateCmp = a.dueDateIso.localeCompare(b.dueDateIso);
		if (dateCmp !== 0) return dateCmp;
		const bucketCmp =
			URGENCY_BUCKET_ORDER[a.urgencyBucket] -
			URGENCY_BUCKET_ORDER[b.urgencyBucket];
		if (bucketCmp !== 0) return bucketCmp;
		return a.petName.localeCompare(b.petName, "th");
	});
}

export function matchesRecallSearch(
	item: AppointmentRecallItemView,
	normalizedQuery: string,
): boolean {
	if (!normalizedQuery) return true;
	const haystack = [
		item.petName,
		item.petCode,
		item.speciesName,
		item.breedName,
		item.ownerName,
		item.rawPhone,
		item.formattedPhone,
		item.categoryLabel,
		item.title,
		item.subtitle ?? "",
		item.encounterNumber ?? "",
		item.linkedAppointmentNumber ?? "",
		item.contactLogNotes ?? "",
	]
		.join(" ")
		.toLowerCase();
	return haystack.includes(normalizedQuery);
}

export function filterFollowUpRecallItems(
	items: readonly AppointmentRecallItemView[],
	params: {
		readonly searchQuery: string;
		readonly typeFilter: AppointmentRecallFollowUpTypeFilter;
		readonly pdpaPhoneOnly: boolean;
	},
): AppointmentRecallItemView[] {
	const normalizedQuery = params.searchQuery.trim().toLowerCase();
	return items.filter((item) => {
		if (params.typeFilter !== "ALL") {
			if (params.typeFilter === "PHONE_CHECK") {
				if (item.followUpType !== "PHONE_CHECK") return false;
			} else if (item.followUpType === "PHONE_CHECK") {
				return false;
			}
		}
		if (params.pdpaPhoneOnly && item.hasPdpaConsent) {
			return false;
		}
		return matchesRecallSearch(item, normalizedQuery);
	});
}

export function filterVaccineRecallItems(
	items: readonly AppointmentRecallItemView[],
	params: {
		readonly searchQuery: string;
		readonly categoryFilter: AppointmentRecallVaccineCategoryFilter;
		readonly pdpaPhoneOnly: boolean;
	},
): AppointmentRecallItemView[] {
	const normalizedQuery = params.searchQuery.trim().toLowerCase();
	return items.filter((item) => {
		if (
			params.categoryFilter !== "ALL" &&
			item.preventiveCategory !== params.categoryFilter
		) {
			return false;
		}
		if (params.pdpaPhoneOnly && item.hasPdpaConsent) {
			return false;
		}
		return matchesRecallSearch(item, normalizedQuery);
	});
}

export function groupRecallItemsByUrgency(
	items: readonly AppointmentRecallItemView[],
): AppointmentRecallUrgencyGroup[] {
	const buckets: Record<
		AppointmentRecallUrgencyBucket,
		AppointmentRecallItemView[]
	> = {
		OVERDUE: [],
		DUE_SOON: [],
		UPCOMING: [],
	};

	for (const item of sortRecallItems(items)) {
		buckets[item.urgencyBucket].push(item);
	}

	const orderedBuckets: readonly AppointmentRecallUrgencyBucket[] = [
		"OVERDUE",
		"DUE_SOON",
		"UPCOMING",
	];

	return orderedBuckets
		.filter((bucket) => buckets[bucket].length > 0)
		.map((bucket) => ({
			bucket,
			heading: URGENCY_GROUP_META[bucket].heading,
			tone: URGENCY_BUCKET_TONE[bucket],
			items: buckets[bucket],
		}));
}

const URGENCY_BUCKET_TONE: Record<
	AppointmentRecallUrgencyBucket,
	"negative" | "warning" | "info"
> = {
	OVERDUE: "negative",
	DUE_SOON: "warning",
	UPCOMING: "info",
};

export function computeRecallCounts(params: {
	readonly activeFollowUps: readonly AppointmentRecallItemView[];
	readonly activeVaccinePlans: readonly AppointmentRecallItemView[];
	readonly activeTabItems: readonly AppointmentRecallItemView[];
}): AppointmentRecallCounts {
	let overdueFollowUps = 0;
	let dueSoonFollowUps = 0;
	for (const item of params.activeFollowUps) {
		if (item.urgencyBucket === "OVERDUE") overdueFollowUps += 1;
		else if (item.urgencyBucket === "DUE_SOON") dueSoonFollowUps += 1;
	}

	let overdueVaccinePlans = 0;
	let dueSoonVaccinePlans = 0;
	for (const item of params.activeVaccinePlans) {
		if (item.urgencyBucket === "OVERDUE") overdueVaccinePlans += 1;
		else if (item.urgencyBucket === "DUE_SOON") dueSoonVaccinePlans += 1;
	}

	const pdpaPhoneOnlyInActiveTab = params.activeTabItems.filter(
		(item) => !item.hasPdpaConsent,
	).length;

	return {
		pendingFollowUps: params.activeFollowUps.length,
		overdueFollowUps,
		dueSoonFollowUps,
		pendingVaccinePlans: params.activeVaccinePlans.length,
		overdueVaccinePlans,
		dueSoonVaccinePlans,
		totalActionable:
			params.activeFollowUps.length + params.activeVaccinePlans.length,
		totalOverdue: overdueFollowUps + overdueVaccinePlans,
		pdpaPhoneOnlyInActiveTab,
	};
}

export function buildArchivedRecallItems(
	items: readonly AppointmentRecallItemView[],
	onOpenAppointment?: (appointmentId: number) => void,
): AppCollapsibleArchivedItem[] {
	return [...items]
		.sort((a, b) => b.dueDateIso.localeCompare(a.dueDateIso))
		.map((item) => {
			const badges = [item.statusMeta.label];

			if (item.linkedAppointmentNumber) {
				badges.push(item.linkedAppointmentNumber);
			}

			const noteOrReason =
				item.skipOrCancelReason ?? item.contactLogNotes ?? null;
			const descriptionParts = [
				`${item.dueDateLabel} • ${item.ownerName} (${item.formattedPhone})`,
				item.title,
				noteOrReason,
			].filter(Boolean);

			const linkedId = item.linkedAppointmentId;
			return {
				key: item.key,
				title: `${item.petName} (${item.categoryLabel})`,
				badges,
				description: descriptionParts.join(" — "),
				onClick:
					linkedId !== null && onOpenAppointment
						? () => onOpenAppointment(linkedId)
						: undefined,
			};
		});
}

export function buildContactTargetFromRecallItem(
	item: AppointmentRecallItemView,
): AppointmentRecallContactTarget {
	if (item.source.kind === "FOLLOW_UP") {
		return {
			kind: "FOLLOW_UP",
			followUpId: item.source.raw.followUpId,
			followUpType: item.source.raw.followUpType,
			petName: item.petName,
			ownerName: item.ownerName,
			formattedPhone: item.formattedPhone,
			hasPdpaConsent: item.hasPdpaConsent,
			itemSummary: `${item.categoryLabel} — ${item.title}`,
			currentNote: item.contactLogNotes,
			defaultMarkCompleted: item.source.raw.followUpType === "PHONE_CHECK",
		};
	}

	return {
		kind: "VACCINE_PLAN",
		vaccinationPlanId: item.source.raw.vaccinationPlanId,
		category: item.source.raw.category,
		petName: item.petName,
		ownerName: item.ownerName,
		formattedPhone: item.formattedPhone,
		hasPdpaConsent: item.hasPdpaConsent,
		itemSummary: `${item.categoryLabel} — ${item.title}`,
		currentNote: item.contactLogNotes,
	};
}

export function buildCloseTargetFromRecallItem(
	item: AppointmentRecallItemView,
): AppointmentRecallCloseTarget {
	if (item.source.kind === "FOLLOW_UP") {
		return {
			kind: "CANCEL_FOLLOW_UP",
			followUpId: item.source.raw.followUpId,
			petName: item.petName,
			ownerName: item.ownerName,
			itemSummary: `${item.categoryLabel} — ${item.title}`,
		};
	}

	return {
		kind: "SKIP_VACCINE_PLAN",
		vaccinationPlanId: item.source.raw.vaccinationPlanId,
		petName: item.petName,
		ownerName: item.ownerName,
		itemSummary: `${item.categoryLabel} — ${item.title}`,
	};
}

export function getRecallContactPresets(
	target: AppointmentRecallContactTarget | null,
): readonly string[] {
	if (!target) return [];
	if (target.kind === "FOLLOW_UP") {
		if (target.followUpType === "PHONE_CHECK") {
			return [
				"โทรสอบถามแล้ว น้องอาการปกติ ร่าเริง ทานอาหารได้",
				"อาการดีขึ้นตามลำดับ แนะนำสังเกตอาการต่อที่บ้าน",
				"เจ้าของสะดวกพาน้องเข้ามาตรวจซ้ำเพิ่มเติม",
				"โทรไม่รับสาย จะติดต่อซ้ำอีกครั้ง",
			];
		}
		return [
			"โทรแจ้งนัดตรวจติดตามแล้ว เจ้าของรับทราบ",
			"โทรไม่รับสาย ฝากข้อความ/แจ้งรายละเอียดเพิ่มเติมแล้ว",
			"เจ้าของขอตรวจสอบวันว่างก่อนยืนยันเวลานัด",
			"เจ้าของไม่สะดวกมาตรวจตามนัด",
		];
	}
	return [
		"โทรแจ้งครบกำหนดวัคซีน/ป้องกันปรสิตแล้ว เจ้าของรับทราบ",
		"เจ้าของแจ้งขอตรวจสอบวันว่างก่อนนัด",
		"โทรไม่รับสาย จะติดต่อซ้ำอีกครั้ง",
		"เจ้าของพาสัตว์เลี้ยงไปรับบริการที่คลินิกอื่นแล้ว",
	];
}

export function getRecallClosePresets(
	target: AppointmentRecallCloseTarget | null,
): readonly string[] {
	if (!target) return [];
	if (target.kind === "CANCEL_FOLLOW_UP") {
		return [
			"อาการหายเป็นปกติแล้ว เจ้าของยืนยันไม่ต้องติดตามต่อ",
			"เจ้าของไม่สะดวกเข้ามาตรวจติดตาม ขอปิดรายการ",
			"รายการซ้ำซ้อน / ลงนัดในระบบไว้เรียบร้อยแล้ว",
			"สัตว์เลี้ยงย้ายไปรักษาที่อื่น / สิ้นสุดการติดตาม",
		];
	}
	return [
		"สัตวแพทย์แนะนำให้เว้นช่วงตามสภาพร่างกาย",
		"เจ้าของแจ้งได้รับวัคซีน/ยาจากคลินิกอื่นแล้ว",
		"สัตว์เลี้ยงอยู่ระหว่างป่วย ยังไม่พร้อมรับบริการรอบนี้",
		"เจ้าของขอเลื่อนหรือข้ามรอบนี้ชั่วคราว",
	];
}

export function buildFallbackPatientFromRecall(
	item: AppointmentRecallItemView,
): AppointmentSelectedPatientState {
	return {
		ownerId: item.ownerId,
		petId: item.petId,
		petStatus: item.petStatus,
		patientSnapshot: {
			ownerCode: `OWN-${String(item.ownerId).padStart(4, "0")}`,
			ownerName: item.ownerName,
			ownerPhone: item.rawPhone || "-",
			ownerLineId: null,
			ownerEmail: null,
			ownerAppointmentConsent: item.hasPdpaConsent,
			petCode: item.petCode,
			petName: item.petName,
			speciesName: item.speciesName,
			speciesGroup: item.speciesGroup,
			breedName: item.breedName,
			petAgeLabel: "-",
			petStatus: item.petStatus,
			petTemperament: "DOCILE",
		},
		allergies: [],
		chronicConditions: [],
		criticalAlerts: [],
	};
}

function isServiceApplicableForGroup(
	service: ServiceCatalogItemDto,
	speciesGroup: CoreSpeciesGroupDto,
): boolean {
	if (service.status !== "ACTIVE") return false;
	const groups = inferApplicableSpeciesGroups(service);
	if (!groups || groups.length === 0) return true;
	return groups.includes(speciesGroup);
}

function findMatchingRecallService(
	item: AppointmentRecallItemView,
	services: readonly ServiceCatalogItemDto[],
	_categories: readonly ServiceCategoryDto[],
): ServiceCatalogItemDto | null {
	const pool = services.filter((service) =>
		isServiceApplicableForGroup(service, item.speciesGroup),
	);
	const fallbackPool =
		pool.length > 0
			? pool
			: services.filter((service) => service.status === "ACTIVE");

	if (fallbackPool.length === 0) return null;

	const findByCategory = (codes: readonly string[]) =>
		fallbackPool.find(
			(service) =>
				service.categoryCode !== null && codes.includes(service.categoryCode),
		);

	if (item.source.kind === "FOLLOW_UP") {
		switch (item.source.raw.followUpType) {
			case "VACCINE_NEXT":
				return (
					findByCategory(["VACCINATION"]) ??
					findByCategory(["CONSULTATION"]) ??
					fallbackPool[0] ??
					null
				);
			case "LAB_RECHECK":
				return (
					findByCategory(["LABORATORY", "DIAGNOSTIC"]) ??
					findByCategory(["CONSULTATION"]) ??
					fallbackPool[0] ??
					null
				);
			case "SUTURE_REMOVAL":
				return (
					fallbackPool.find((s) =>
						s.serviceName.toLowerCase().includes("ตัดไหม"),
					) ??
					findByCategory(["WOUND_CARE", "SURGERY"]) ??
					findByCategory(["CONSULTATION"]) ??
					fallbackPool[0] ??
					null
				);
			case "RECHECK":
			case "PHONE_CHECK":
				return (
					fallbackPool.find(
						(s) => inferServiceVisitIntentHint(s) === "FOLLOW_UP",
					) ??
					findByCategory(["CONSULTATION"]) ??
					fallbackPool[0] ??
					null
				);
		}
	}

	if (item.preventiveCategory === "VACCINE") {
		const vaccinationServices = fallbackPool.filter(
			(service) => service.categoryCode === "VACCINATION",
		);
		const normalizedName = item.title.toLowerCase();
		if (
			normalizedName.includes("พิษสุนัขบ้า") ||
			normalizedName.includes("rabies")
		) {
			const rabiesMatch = vaccinationServices.find((service) =>
				service.serviceName.toLowerCase().match(/rabies|พิษสุนัขบ้า/),
			);
			if (rabiesMatch) return rabiesMatch;
		}
		return (
			vaccinationServices[0] ??
			findByCategory(["PREVENTIVE_CARE"]) ??
			findByCategory(["CONSULTATION"]) ??
			fallbackPool[0] ??
			null
		);
	}

	return (
		findByCategory(["PREVENTIVE_CARE"]) ??
		findByCategory(["VACCINATION"]) ??
		findByCategory(["CONSULTATION"]) ??
		fallbackPool[0] ??
		null
	);
}

function resolveRecallBookingAppointmentType(
	item: AppointmentRecallItemView,
	matchedService: ServiceCatalogItemDto | null,
): AppointmentTypeDto {
	if (item.source.kind === "FOLLOW_UP") {
		return item.source.raw.followUpType === "VACCINE_NEXT"
			? "VACCINATION"
			: "FOLLOW_UP";
	}
	if (item.preventiveCategory === "VACCINE") {
		return "VACCINATION";
	}
	if (matchedService) {
		return matchedService.categoryCode === "VACCINATION"
			? "VACCINATION"
			: "PREVENTIVE_CARE";
	}
	return "PREVENTIVE_CARE";
}

export function buildBookingPrefillFromRecallItem(params: {
	readonly item: AppointmentRecallItemView;
	readonly todayIso: string;
	readonly services: readonly ServiceCatalogItemDto[];
	readonly categories: readonly ServiceCategoryDto[];
}): AppointmentNewSheetPrefill {
	const { item, todayIso, services, categories } = params;
	const matchedService = findMatchingRecallService(item, services, categories);
	const isOverdue = item.dueDateIso.localeCompare(todayIso) < 0;
	const appointmentDate = isOverdue ? todayIso : item.dueDateIso;
	const appointmentType = resolveRecallBookingAppointmentType(
		item,
		matchedService,
	);
	const appointmentReason =
		item.source.kind === "FOLLOW_UP"
			? `[${item.categoryLabel}] ${item.source.raw.reason}`
			: item.title;

	return {
		appointmentDate,
		durationMinutes: matchedService?.defaultDurationMinutes ?? 30,
		veterinarianId:
			item.source.kind === "FOLLOW_UP" ? item.source.raw.veterinarianId : null,
		appointmentType,
		bookingChannel: "PHONE",
		ownerId: item.ownerId,
		petId: item.petId,
		fallbackPatient: buildFallbackPatientFromRecall(item),
		selectedServiceIds: matchedService ? [matchedService.serviceCatalogId] : [],
		appointmentReason,
		linkedFollowUpId:
			item.source.kind === "FOLLOW_UP" ? item.source.raw.followUpId : null,
		linkedVaccinePlanId:
			item.source.kind === "VACCINE_PLAN"
				? item.source.raw.vaccinationPlanId
				: null,
	};
}
