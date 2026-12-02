export type QueueEntryType = "APPOINTMENT" | "WALK_IN";

export type QueuePriorityLevel = "NORMAL" | "URGENT" | "EMERGENCY";

export type QueueStatus =
	| "WAITING"
	| "CALLED"
	| "IN_SERVICE"
	| "ON_HOLD"
	| "COMPLETED"
	| "SKIPPED"
	| "CANCELLED";

export type AppointmentType =
	| "CONSULTATION"
	| "HEALTH_CHECK"
	| "VACCINATION"
	| "FOLLOW_UP"
	| "MEDICAL_TREATMENT"
	| "SURGERY"
	| "DENTAL"
	| "DIAGNOSTIC"
	| "OTHER";

export type BookingChannel = "COUNTER" | "PHONE" | "LINE_OA" | "OTHER";

export type BookingStatus =
	| "PENDING_CONFIRMATION"
	| "CONFIRMED"
	| "CHECKED_IN"
	| "IN_SERVICE"
	| "COMPLETED"
	| "CANCELLED"
	| "NO_SHOW"
	| "RESCHEDULED";

export type ConfirmationStatus =
	| "PENDING"
	| "CONFIRMED"
	| "DECLINED"
	| "NO_RESPONSE";

export type PetSpeciesGroup =
	| "CANINE"
	| "FELINE"
	| "RABBIT"
	| "HAMSTER"
	| "AVIAN"
	| "SNAKE"
	| "TURTLE"
	| "EXOTIC";

export type QueueLaneId =
	| "WAITING"
	| "CALLED"
	| "IN_SERVICE"
	| "HOLD_OR_SKIPPED"
	| "COMPLETED";

export type QueueQuickFilterKey =
	| "EMERGENCY"
	| "URGENT"
	| "APPOINTMENT"
	| "WALK_IN"
	| "SHOW_CANCELLED";

export type QueueVetFilterValue = "ALL" | "UNASSIGNED" | string;

export interface MockQueueVet {
	veterinarianId: number;
	fullName: string;
	shortName: string;
	specialty: string;
}

export interface MockQueuePetChoice {
	petId: number;
	petCode: string;
	petName: string;
	speciesName: string;
	speciesGroup: PetSpeciesGroup;
	breedName: string;
	ownerId: number;
	ownerName: string;
	ownerContact: string;
}

export interface QueueEntryItem {
	queueEntryId: number;
	queueDate: string;
	queueNumber: string;
	sequenceNumber: number;
	entryType: QueueEntryType;
	appointmentId: number | null;
	appointmentNumber: string | null;
	appointmentType: AppointmentType | null;
	ownerId: number;
	ownerName: string;
	ownerContact: string;
	petId: number | null;
	petCode: string | null;
	petName: string;
	speciesName: string;
	speciesGroup: PetSpeciesGroup;
	breedName: string;
	veterinarianId: number | null;
	priorityLevel: QueuePriorityLevel;
	visitReason: string;
	queueStatus: QueueStatus;
	arrivedAt: string;
	calledAt: string | null;
	serviceStartedAt: string | null;
	completedAt: string | null;
	notes: string | null;
}

export interface TodayAppointmentItem {
	appointmentId: number;
	appointmentNumber: string;
	appointmentType: AppointmentType;
	scheduledStartAt: string;
	scheduledEndAt: string;
	ownerId: number;
	ownerName: string;
	ownerContact: string;
	petId: number;
	petCode: string;
	petName: string;
	speciesName: string;
	speciesGroup: PetSpeciesGroup;
	breedName: string;
	veterinarianId: number | null;
	appointmentReason: string;
	bookingChannel: BookingChannel;
	bookingStatus: BookingStatus;
	confirmationStatus: ConfirmationStatus;
	noShowNotes: string | null;
	internalNotes: string | null;
	linkedQueueEntryId: number | null;
}

export interface WalkInFormInput {
	mode: "EXISTING_PET" | "QUICK_NEW";
	selectedPetId: number | null;
	quickPetName: string;
	quickSpeciesGroup: PetSpeciesGroup;
	quickSpeciesName: string;
	quickBreedName: string;
	quickOwnerName: string;
	quickOwnerContact: string;
	priorityLevel: QueuePriorityLevel;
	visitReason: string;
	veterinarianId: number | null;
	notes: string;
}

export interface QueueLaneMeta {
	id: QueueLaneId;
	title: string;
	description: string;
	statuses: readonly QueueStatus[];
}

export const QUEUE_LANES: readonly QueueLaneMeta[] = [
	{
		id: "WAITING",
		title: "รอเรียกคิว",
		description: "จัดลำดับตามความเร่งด่วนและเวลาที่มาถึง",
		statuses: ["WAITING"],
	},
	{
		id: "CALLED",
		title: "กำลังเรียกคิว",
		description: "เรียกเจ้าของแล้ว รอพาสัตว์เข้าห้องตรวจ",
		statuses: ["CALLED"],
	},
	{
		id: "IN_SERVICE",
		title: "กำลังตรวจ",
		description: "อยู่ระหว่างตรวจรักษาในห้องตรวจ OPD",
		statuses: ["IN_SERVICE"],
	},
	{
		id: "HOLD_OR_SKIPPED",
		title: "พัก / ข้ามคิว",
		description: "พักรอผลตรวจหรือข้ามคิวชั่วคราว",
		statuses: ["ON_HOLD", "SKIPPED"],
	},
	{
		id: "COMPLETED",
		title: "เสร็จสิ้น",
		description: "ตรวจรักษาและจบคิวประจำวันเรียบร้อย",
		statuses: ["COMPLETED", "CANCELLED"],
	},
] as const;
