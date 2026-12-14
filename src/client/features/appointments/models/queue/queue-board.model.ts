import type { CoreSpeciesGroupDto } from "#/shared/schemas/core/core-enums.schema";
import type { QueueStatusDto } from "#/shared/schemas/queues/queue-enums.schema";
import type { WalkInPetSnapshotInput } from "#/shared/schemas/queues/queue-inputs.schema";
import type { QueueVetSummaryDto } from "#/shared/schemas/queues/queue-responses.schema";

export type QueueLaneId = "WAITING" | "IN_SERVICE" | "ON_HOLD" | "COMPLETED";
export type QueueDetailMode = "VIEW" | "EDIT";
export type QueueDetailDiscardAction = "EXIT_EDIT" | "CLOSE_SHEET" | null;
export type QueueTodayAppointmentTab =
	| "PENDING_CHECK_IN"
	| "CHECKED_IN"
	| "OTHER";

export interface QueueLaneMeta {
	readonly id: QueueLaneId;
	readonly title: string;
	readonly description: string;
	readonly statuses: readonly QueueStatusDto[];
}

export const QUEUE_LANES: readonly QueueLaneMeta[] = [
	{
		id: "WAITING",
		title: "รอเรียกคิว",
		description: "จัดลำดับตามความเร่งด่วนและเวลาที่มาถึง",
		statuses: ["WAITING"],
	},
	{
		id: "IN_SERVICE",
		title: "กำลังตรวจ",
		description: "อยู่ระหว่างตรวจรักษาในห้องตรวจ OPD",
		statuses: ["IN_SERVICE"],
	},
	{
		id: "ON_HOLD",
		title: "รอผลตรวจ",
		description: "พักรอผลตรวจหรือวินิจฉัยชั่วคราว",
		statuses: ["ON_HOLD"],
	},
	{
		id: "COMPLETED",
		title: "เสร็จสิ้น / ยกเลิก",
		description: "เคสที่ตรวจรักษาเสร็จสิ้นหรือยกเลิกคิวประจำวัน",
		statuses: ["COMPLETED", "CANCELLED"],
	},
] as const;

export interface VetWorkloadView extends QueueVetSummaryDto {
	readonly inServiceCount: number;
	readonly waitingCount: number;
	readonly workloadSummary: string;
}

export interface WalkInSelectedPetState {
	readonly petSource: "REGISTRY" | "EMERGENCY_MOCK";
	readonly petSnapshot: WalkInPetSnapshotInput;
}

export type WalkInIntakeLockReason =
	| "NO_PET"
	| "UNAVAILABLE"
	| "IN_QUEUE"
	| "HAS_APPOINTMENT"
	| null;

export interface QueueTimelineStepView {
	readonly key: "arrived" | "service" | "completed";
	readonly label: string;
	readonly timeLabel: string;
	readonly iso: string | null;
	readonly isCompleted: boolean;
	readonly isActive: boolean;
}

export interface QueueTimelineView {
	readonly queueDateLabel: string;
	readonly waitMetricTitle: string;
	readonly waitLabel: string;
	readonly examDurationLabel: string | null;
	readonly totalVisitLabel: string | null;
	readonly steps: readonly QueueTimelineStepView[];
}

export interface QueueQuickSearchHit {
	readonly id: string;
	readonly kind: "QUEUE" | "APPOINTMENT";
	readonly targetId: number;
	readonly codeLabel: string;
	readonly titleLabel: string;
	readonly subtitleLabel: string;
	readonly metaLabel: string;
	readonly speciesGroup: CoreSpeciesGroupDto;
	readonly statusLabel: string;
	readonly statusTone: "info" | "warning" | "success" | "negative" | "ghost";
	readonly badgeHint: string | null;
}
