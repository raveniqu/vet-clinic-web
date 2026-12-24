import type { EncounterRbacPermissions } from "#/client/features/encounters/helpers/encounter-rbac.helper";
import { formatBahtAmount } from "#/client/features/encounters/helpers/encounter-tab-safety.helper";
import type {
	DiagnosticAttachmentDraftValues,
	DiagnosticOrdersFilter,
	DiagnosticResultRowFormValues,
} from "#/client/features/encounters/models/encounters-diagnostics-forms.model";
import {
	GhostBadge,
	InfoBadge,
	NegativeBadge,
	SuccessBadge,
	WarningBadge,
} from "#/client/shared/components/app-badge";
import type {
	DiagnosticAbnormalFlagDto,
	DiagnosticExecutionModeDto,
	DiagnosticOrderStatusDto,
	DiagnosticTypeDto,
} from "#/shared/schemas/encounters/encounter-enums.schema";
import { diagnosticAttachmentMimeTypeSchema } from "#/shared/schemas/encounters/encounter-enums.schema";
import { ENCOUNTER_DIAGNOSTIC_ATTACHMENT_MAX_BYTES } from "#/shared/schemas/encounters/encounter-inputs.schema";
import type {
	DiagnosticAttachmentItemDto,
	DiagnosticOrderItemDto,
	EncounterListItemDto,
} from "#/shared/schemas/encounters/encounter-responses.schema";

export type EncounterTabDiagnosticsBadgeTone =
	| "success"
	| "warning"
	| "negative"
	| "info"
	| "ghost";

export const DIAGNOSTIC_TONE_BADGE_MAP = {
	success: SuccessBadge,
	warning: WarningBadge,
	negative: NegativeBadge,
	info: InfoBadge,
	ghost: GhostBadge,
} as const;

export interface DiagnosticStatusMeta {
	readonly label: string;
	readonly tone: EncounterTabDiagnosticsBadgeTone;
}

export const DIAGNOSTIC_TYPE_LABELS: Readonly<
	Record<DiagnosticTypeDto, string>
> = {
	HEMATOLOGY: "โลหิตวิทยา",
	BLOOD_CHEMISTRY: "เคมีโลหิต",
	URINALYSIS: "ตรวจปัสสาวะ",
	FECAL: "ตรวจอุจจาระและปรสิต",
	CYTOLOGY_SKIN: "เซลล์วิทยาผิวหนัง",
	TEST_KIT: "ชุดตรวจคัดกรองเร็ว",
	XRAY: "ถ่ายภาพรังสีเอกซเรย์",
	ULTRASOUND: "อัลตราซาวนด์",
	OTHER: "ตรวจเฉพาะทางอื่น ๆ",
};

export const DIAGNOSTIC_EXECUTION_MODE_META: Readonly<
	Record<DiagnosticExecutionModeDto, DiagnosticStatusMeta>
> = {
	IN_HOUSE: {
		label: "ตรวจในคลินิก",
		tone: "info",
	},
	OUTSOURCED: {
		label: "ส่งแล็บภายนอก",
		tone: "warning",
	},
};

export const DIAGNOSTIC_ORDER_STATUS_META: Readonly<
	Record<DiagnosticOrderStatusDto, DiagnosticStatusMeta>
> = {
	ORDERED: {
		label: "สั่งตรวจแล้ว",
		tone: "info",
	},
	SPECIMEN_COLLECTED: {
		label: "เก็บตัวอย่างแล้ว",
		tone: "info",
	},
	IN_PROGRESS: {
		label: "กำลังตรวจวิเคราะห์",
		tone: "warning",
	},
	RESULT_READY: {
		label: "รอสัตวแพทย์ตรวจผล",
		tone: "warning",
	},
	REVIEWED: {
		label: "รับรองผลแล้ว",
		tone: "success",
	},
	CANCELLED: {
		label: "ยกเลิกคำสั่ง",
		tone: "negative",
	},
};

export const DIAGNOSTIC_ABNORMAL_FLAG_META: Readonly<
	Record<DiagnosticAbnormalFlagDto, DiagnosticStatusMeta>
> = {
	NORMAL: {
		label: "ปกติ",
		tone: "success",
	},
	LOW: {
		label: "ต่ำกว่าปกติ",
		tone: "warning",
	},
	HIGH: {
		label: "สูงกว่าปกติ",
		tone: "warning",
	},
	ABNORMAL: {
		label: "ผิดปกติ",
		tone: "warning",
	},
	CRITICAL: {
		label: "ค่าวิกฤตเร่งด่วน",
		tone: "negative",
	},
};

export interface DiagnosticFilterOption {
	readonly value: DiagnosticOrdersFilter;
	readonly label: string;
}

export const DIAGNOSTIC_FILTER_OPTIONS: readonly DiagnosticFilterOption[] = [
	{ value: "ALL", label: "ทั้งหมด" },
	{ value: "IN_PROGRESS_FLOW", label: "รอผลและกำลังตรวจ" },
	{ value: "RESULT_READY", label: "รอสัตวแพทย์ตรวจผล" },
	{ value: "REVIEWED", label: "รับรองผลแล้ว" },
	{ value: "CANCELLED", label: "ยกเลิกแล้ว" },
];

export interface DiagnosticParameterPreset {
	readonly parameterName: string;
	readonly unit: string;
	readonly referenceRange: string;
}

const DIAGNOSTIC_PRESETS_BY_TYPE: Readonly<
	Record<DiagnosticTypeDto, readonly DiagnosticParameterPreset[]>
> = {
	HEMATOLOGY: [
		{ parameterName: "WBC", unit: "10^9/L", referenceRange: "5.5 - 16.9" },
		{ parameterName: "RBC", unit: "10^12/L", referenceRange: "5.5 - 8.5" },
		{ parameterName: "HGB", unit: "g/dL", referenceRange: "12.0 - 18.0" },
		{ parameterName: "HCT", unit: "%", referenceRange: "37.0 - 55.0" },
		{ parameterName: "PLT", unit: "K/uL", referenceRange: "175 - 500" },
	],
	BLOOD_CHEMISTRY: [
		{ parameterName: "BUN", unit: "mg/dL", referenceRange: "16 - 36" },
		{ parameterName: "Creatinine", unit: "mg/dL", referenceRange: "0.8 - 2.4" },
		{ parameterName: "ALT", unit: "U/L", referenceRange: "12 - 115" },
		{ parameterName: "ALP", unit: "U/L", referenceRange: "23 - 212" },
		{
			parameterName: "Total Protein",
			unit: "g/dL",
			referenceRange: "5.2 - 8.2",
		},
	],
	URINALYSIS: [
		{
			parameterName: "ความถ่วงจำเพาะ (USG)",
			unit: "",
			referenceRange: "1.015 - 1.045",
		},
		{ parameterName: "pH ปัสสาวะ", unit: "", referenceRange: "5.5 - 7.5" },
		{ parameterName: "Protein", unit: "", referenceRange: "ไม่พบ (Negative)" },
		{ parameterName: "Glucose", unit: "", referenceRange: "ไม่พบ (Negative)" },
	],
	FECAL: [
		{ parameterName: "ไข่พยาธิในอุจจาระ", unit: "", referenceRange: "ไม่พบ" },
		{ parameterName: "เชื้อโปรโตซัว", unit: "", referenceRange: "ไม่พบ" },
		{ parameterName: "เม็ดเลือดแดงแฝง", unit: "", referenceRange: "ไม่พบ" },
	],
	CYTOLOGY_SKIN: [
		{
			parameterName: "เชื้อแบคทีเรีย (Cocci/Rods)",
			unit: "/OIF",
			referenceRange: "ไม่พบหรือพบน้อยมาก",
		},
		{
			parameterName: "เชื้อยีสต์ (Malassezia)",
			unit: "/OIF",
			referenceRange: "ไม่พบ",
		},
		{ parameterName: "ไรขี้เรื้อนและปรสิต", unit: "", referenceRange: "ไม่พบ" },
	],
	TEST_KIT: [
		{
			parameterName: "ผลคัดกรองแอนติเจน/แอนติบอดี",
			unit: "",
			referenceRange: "ลบ (Negative)",
		},
	],
	XRAY: [],
	ULTRASOUND: [],
	OTHER: [
		{
			parameterName: "สรุปผลการเพาะเชื้อ / การตรวจ",
			unit: "",
			referenceRange: "ไม่พบเชื้อก่อโรค",
		},
	],
};

export function isImagingDiagnosticType(type: DiagnosticTypeDto): boolean {
	return type === "XRAY" || type === "ULTRASOUND";
}

export function buildInitialDiagnosticResultRows(params: {
	readonly order: DiagnosticOrderItemDto;
	readonly nextLocalKey: () => string;
}): DiagnosticResultRowFormValues[] {
	const { order, nextLocalKey } = params;
	if (order.results.length > 0) {
		return order.results.map((item) => ({
			localKey: nextLocalKey(),
			parameterName: item.parameterName,
			resultValue: item.resultValue,
			unit: item.unit ?? "",
			referenceRange: item.referenceRange ?? "",
			abnormalFlag: item.abnormalFlag,
			interpretationNotes: item.interpretationNotes ?? "",
			isCustomParameter: item.isCustomParameter,
		}));
	}

	const presets = DIAGNOSTIC_PRESETS_BY_TYPE[order.diagnosticType];
	return presets.map((preset) => ({
		localKey: nextLocalKey(),
		parameterName: preset.parameterName,
		resultValue: "",
		unit: preset.unit,
		referenceRange: preset.referenceRange,
		abnormalFlag: "NORMAL",
		interpretationNotes: "",
		isCustomParameter: false,
	}));
}

export function buildInitialDiagnosticAttachmentDrafts(params: {
	readonly attachments: readonly DiagnosticAttachmentItemDto[];
	readonly nextLocalKey: () => string;
}): DiagnosticAttachmentDraftValues[] {
	return params.attachments.map((att) => ({
		localKey: params.nextLocalKey(),
		attachmentId: att.attachmentId,
		fileName: att.fileName,
		mimeType: att.mimeType,
		fileSizeBytes: att.fileSizeBytes,
		fileUrl: att.fileUrl,
	}));
}

export interface EncounterTabDiagnosticsCapabilities {
	readonly isPetDeceased: boolean;
	readonly isClosed: boolean;
	readonly isCancelled: boolean;
	readonly canManageNewOrders: boolean;
	readonly canToggleQueueHold: boolean;
	readonly canEnterResults: boolean;
	readonly canReviewResults: boolean;
	readonly canCancelOrders: boolean;
	readonly canViewCentralQueue: boolean;
	readonly isVetAssistantMode: boolean;
}

export function resolveEncounterTabDiagnosticsCapabilities(params: {
	readonly encounter: EncounterListItemDto;
	readonly petStatus?: string | null;
	readonly permissions: EncounterRbacPermissions;
}): EncounterTabDiagnosticsCapabilities {
	const isPetDeceased =
		params.encounter.petStatus === "DECEASED" ||
		params.petStatus === "DECEASED";
	const isClosed = params.encounter.encounterStatus === "CLOSED";
	const isCancelled = params.encounter.encounterStatus === "CANCELLED";
	const isStandardOrderWriteLocked = isPetDeceased || isClosed || isCancelled;

	return {
		isPetDeceased,
		isClosed,
		isCancelled,
		canManageNewOrders:
			!isStandardOrderWriteLocked && params.permissions.canOrderDiagnostics,
		canToggleQueueHold:
			!isStandardOrderWriteLocked &&
			params.permissions.canTransitionEncounterStatus &&
			(params.encounter.encounterStatus === "IN_PROGRESS" ||
				params.encounter.encounterStatus === "WAITING_RESULTS"),
		canEnterResults:
			!isCancelled && params.permissions.canEnterDiagnosticResults,
		canReviewResults:
			!isCancelled && params.permissions.canReviewDiagnosticResults,
		canCancelOrders:
			!isStandardOrderWriteLocked &&
			params.permissions.canCancelDiagnosticOrders,
		canViewCentralQueue: params.permissions.canViewEncounterDetail,
		isVetAssistantMode:
			params.permissions.canEnterDiagnosticResults &&
			!params.permissions.canReviewDiagnosticResults,
	};
}

export function canAdvanceOrderProgress(params: {
	readonly orderStatus: DiagnosticOrderStatusDto;
	readonly capabilities: EncounterTabDiagnosticsCapabilities;
}): boolean {
	if (!params.capabilities.canEnterResults) return false;
	return (
		params.orderStatus === "ORDERED" ||
		params.orderStatus === "SPECIMEN_COLLECTED"
	);
}

export function canEditDiagnosticOrderResults(params: {
	readonly orderStatus: DiagnosticOrderStatusDto;
	readonly capabilities: EncounterTabDiagnosticsCapabilities;
}): boolean {
	if (!params.capabilities.canEnterResults) return false;
	return (
		params.orderStatus !== "REVIEWED" && params.orderStatus !== "CANCELLED"
	);
}

export function canReviewDiagnosticOrder(params: {
	readonly orderStatus: DiagnosticOrderStatusDto;
	readonly capabilities: EncounterTabDiagnosticsCapabilities;
}): boolean {
	if (!params.capabilities.canReviewResults) return false;
	return (
		params.orderStatus !== "REVIEWED" && params.orderStatus !== "CANCELLED"
	);
}

export function canCancelDiagnosticOrder(params: {
	readonly orderStatus: DiagnosticOrderStatusDto;
	readonly capabilities: EncounterTabDiagnosticsCapabilities;
}): boolean {
	if (!params.capabilities.canCancelOrders) return false;
	return (
		params.orderStatus !== "REVIEWED" && params.orderStatus !== "CANCELLED"
	);
}

export interface DiagnosticTabSummaryMetrics {
	readonly totalActiveOrders: number;
	readonly inHouseCount: number;
	readonly outsourcedCount: number;
	readonly pendingCount: number;
	readonly resultReadyCount: number;
	readonly criticalOrderCount: number;
	readonly estimatedTotalBaht: number;
	readonly pendingInHouseCount: number;
	readonly pendingOutsourcedCount: number;
	readonly hasCriticalUnreviewed: boolean;
	readonly allReviewed: boolean;
}

export function computeDiagnosticTabSummaryMetrics(
	orders: readonly DiagnosticOrderItemDto[],
): DiagnosticTabSummaryMetrics {
	const activeOrders = orders.filter(
		(order) => order.orderStatus !== "CANCELLED",
	);
	const inHouseCount = activeOrders.filter(
		(order) => order.executionMode === "IN_HOUSE",
	).length;
	const outsourcedCount = activeOrders.filter(
		(order) => order.executionMode === "OUTSOURCED",
	).length;
	const unreviewedOrders = activeOrders.filter(
		(order) => order.orderStatus !== "REVIEWED",
	);
	const resultReadyCount = unreviewedOrders.filter(
		(order) => order.orderStatus === "RESULT_READY",
	).length;
	const criticalOrderCount = unreviewedOrders.filter((order) =>
		order.results.some((result) => result.abnormalFlag === "CRITICAL"),
	).length;
	const pendingInHouseCount = unreviewedOrders.filter(
		(order) => order.executionMode === "IN_HOUSE",
	).length;
	const pendingOutsourcedCount = unreviewedOrders.filter(
		(order) => order.executionMode === "OUTSOURCED",
	).length;
	const estimatedTotalBaht =
		Math.round(
			activeOrders.reduce((sum, order) => sum + order.unitPrice, 0) * 100,
		) / 100;

	return {
		totalActiveOrders: activeOrders.length,
		inHouseCount,
		outsourcedCount,
		pendingCount: unreviewedOrders.length,
		resultReadyCount,
		criticalOrderCount,
		estimatedTotalBaht,
		pendingInHouseCount,
		pendingOutsourcedCount,
		hasCriticalUnreviewed: criticalOrderCount > 0,
		allReviewed:
			activeOrders.length > 0 &&
			unreviewedOrders.length === 0 &&
			activeOrders.every((order) => order.orderStatus === "REVIEWED"),
	};
}

export function filterDiagnosticOrders(
	orders: readonly DiagnosticOrderItemDto[],
	filter: DiagnosticOrdersFilter,
): readonly DiagnosticOrderItemDto[] {
	switch (filter) {
		case "ALL":
			return orders;
		case "IN_PROGRESS_FLOW":
			return orders.filter(
				(order) =>
					order.orderStatus === "ORDERED" ||
					order.orderStatus === "SPECIMEN_COLLECTED" ||
					order.orderStatus === "IN_PROGRESS",
			);
		case "RESULT_READY":
			return orders.filter((order) => order.orderStatus === "RESULT_READY");
		case "REVIEWED":
			return orders.filter((order) => order.orderStatus === "REVIEWED");
		case "CANCELLED":
			return orders.filter((order) => order.orderStatus === "CANCELLED");
	}
}

export function formatDiagnosticAmountLabel(amount: number): string {
	return formatBahtAmount(amount);
}

export function formatAttachmentFileSizeLabel(bytes: number): string {
	if (bytes < 1024) {
		return `${bytes} ไบต์`;
	}
	if (bytes < 1024 * 1024) {
		return `${(bytes / 1024).toFixed(1)} กิโลไบต์`;
	}
	return `${(bytes / (1024 * 1024)).toFixed(2)} เมกะไบต์`;
}

export async function readLocalDiagnosticAttachmentFile(params: {
	readonly file: File;
	readonly localKey: string;
}): Promise<DiagnosticAttachmentDraftValues> {
	const mimeParse = diagnosticAttachmentMimeTypeSchema.safeParse(
		params.file.type,
	);
	if (!mimeParse.success) {
		throw new Error(
			"รองรับเฉพาะไฟล์ประเภท PDF, JPEG และ PNG เท่านั้น กรุณาเลือกไฟล์ใหม่",
		);
	}
	if (params.file.size <= 0) {
		throw new Error("ไม่สามารถแนบไฟล์ที่มีขนาด 0 ไบต์ได้");
	}
	if (params.file.size > ENCOUNTER_DIAGNOSTIC_ATTACHMENT_MAX_BYTES) {
		throw new Error("ขนาดไฟล์แนบแต่ละไฟล์ต้องไม่เกิน 10 เมกะไบต์");
	}

	const dataUrl = await new Promise<string>((resolve, reject) => {
		const reader = new FileReader();
		reader.onload = () => {
			if (typeof reader.result === "string") {
				resolve(reader.result);
				return;
			}
			reject(new Error("ไม่สามารถอ่านเนื้อหาไฟล์แนบได้"));
		};
		reader.onerror = () => {
			reject(new Error("เกิดข้อผิดพลาดระหว่างอ่านไฟล์จากเครื่อง"));
		};
		reader.readAsDataURL(params.file);
	});

	return {
		localKey: params.localKey,
		attachmentId: null,
		fileName: params.file.name,
		mimeType: mimeParse.data,
		fileSizeBytes: params.file.size,
		fileUrl: dataUrl,
	};
}
