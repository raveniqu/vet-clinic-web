import type {
	AcquisitionChannelDto,
	OwnerAddressInputDto,
	OwnerGenderDto,
	OwnerPrefixDto,
	OwnerTypeDto,
} from "#/shared/schemas/owners.schema";

export type QueueEntryType = "APPOINTMENT" | "WALK_IN";

export type RegistrationCompleteness = "COMPLETE" | "EMERGENCY_MINIMAL";

export type PetStatus =
	| "ACTIVE"
	| "INACTIVE"
	| "LOST"
	| "TRANSFERRED"
	| "DECEASED";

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

export type PetTemperament =
	| "DOCILE"
	| "NERVOUS"
	| "AGGRESSIVE"
	| "NEEDS_MUZZLE";

export type PetSex = "MALE" | "FEMALE" | "UNKNOWN";

export type PetReproductiveStatus = "NEUTERED" | "INTACT" | "UNKNOWN";

export type AllergyAssessmentStatus =
	| "HAS_ALLERGIES"
	| "NO_KNOWN_ALLERGIES"
	| "UNASSESSED";

export type ConditionAssessmentStatus =
	| "HAS_CONDITIONS"
	| "NO_KNOWN_CONDITIONS"
	| "UNASSESSED";

export type EncounterStatus =
	| "IN_PROGRESS"
	| "WAITING_RESULTS"
	| "READY_FOR_DISCHARGE"
	| "CLOSED"
	| "CANCELLED";

export interface AppointmentServiceSnapshot {
	serviceCatalogId: number;
	serviceCodeSnapshot: string;
	serviceNameSnapshot: string;
	durationMinutes: number;
}

export interface QueuePetDemographics {
	sex: PetSex;
	reproductiveStatus: PetReproductiveStatus;
	ageLabel: string;
	dateOfBirth?: string | null;
	birthDateIsEstimated?: boolean;
	color: string | null;
	initialWeightKg?: number | null;
	temperament: PetTemperament;
	microchipNumber: string | null;
}

export interface QueueClinicalSafetySummary {
	allergyAssessmentStatus: AllergyAssessmentStatus;
	allergies: readonly string[];
	conditionAssessmentStatus: ConditionAssessmentStatus;
	chronicConditions: readonly string[];
	criticalAlerts: readonly string[];
}

export interface QueueAppointmentContext {
	appointmentId: number;
	appointmentNumber: string;
	appointmentType: AppointmentType;
	scheduledStartAt: string;
	scheduledEndAt: string;
	bookingChannel: BookingChannel;
	internalNotes: string | null;
	services: readonly AppointmentServiceSnapshot[];
}

export interface QueueLinkedEncounter {
	encounterNumber: string;
	encounterStatus: EncounterStatus;
	startedAt: string;
	closedAt: string | null;
}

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

export interface QueueOwnerRecord {
	ownerId: number;
	ownerCode: string;
	ownerType: OwnerTypeDto;
	prefix: OwnerPrefixDto;
	firstName: string;
	lastName: string | null;
	displayName: string;
	phoneNumber: string;
	taxId: string | null;
	dateOfBirth: string | null;
	gender: OwnerGenderDto | null;
	lineId: string | null;
	email: string | null;
	acquisitionChannel: AcquisitionChannelDto;
	residentialAddress: OwnerAddressInputDto | null;
	consents: {
		privacyPolicy: boolean;
		appointment: boolean;
	};
	registrationCompleteness: RegistrationCompleteness;
}

export interface QueuePetRecord {
	petId: number;
	petCode: string;
	ownerId: number;
	petName: string;
	speciesName: string;
	speciesGroup: PetSpeciesGroup;
	breedName: string;
	status: PetStatus;
	demographics: QueuePetDemographics;
	clinicalSafety: QueueClinicalSafetySummary;
	registrationCompleteness: RegistrationCompleteness;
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
	appointmentDetails: QueueAppointmentContext | null;
	ownerId: number;
	ownerCode: string;
	ownerName: string;
	ownerContact: string;
	petId: number;
	petCode: string;
	petName: string;
	speciesName: string;
	speciesGroup: PetSpeciesGroup;
	breedName: string;
	petDemographics: QueuePetDemographics;
	clinicalSafety: QueueClinicalSafetySummary;
	registrationCompleteness: RegistrationCompleteness;
	veterinarianId: number | null;
	priorityLevel: QueuePriorityLevel;
	visitReason: string;
	queueStatus: QueueStatus;
	arrivedAt: string;
	calledAt: string | null;
	serviceStartedAt: string | null;
	completedAt: string | null;
	notes: string | null;
	cancellationReason: string | null;
	linkedEncounter: QueueLinkedEncounter | null;
	createdAt: string;
	createdByName: string;
	updatedAt: string;
	updatedByName: string | null;
}

export interface TodayAppointmentItem {
	appointmentId: number;
	appointmentNumber: string;
	appointmentType: AppointmentType;
	scheduledStartAt: string;
	scheduledEndAt: string;
	ownerId: number;
	ownerCode: string;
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
	services: readonly AppointmentServiceSnapshot[];
	linkedQueueEntryId: number | null;
}

export type NewQueueOwnerDraft = Omit<
	QueueOwnerRecord,
	"ownerId" | "ownerCode"
>;

export type NewQueuePetDraft = Omit<
	QueuePetRecord,
	"petId" | "petCode" | "ownerId"
>;

export type WalkInFormInput =
	| {
			kind: "EXISTING_PET";
			petId: number;
			priorityLevel: QueuePriorityLevel;
			callImmediately: boolean;
			visitReason: string;
			veterinarianId: number | null;
			notes: string;
	  }
	| {
			kind: "NEW_PET_EXISTING_OWNER";
			ownerId: number;
			pet: NewQueuePetDraft;
			priorityLevel: QueuePriorityLevel;
			callImmediately: boolean;
			visitReason: string;
			veterinarianId: number | null;
			notes: string;
	  }
	| {
			kind: "NEW_OWNER_AND_PET";
			owner: NewQueueOwnerDraft;
			pet: NewQueuePetDraft;
			priorityLevel: QueuePriorityLevel;
			callImmediately: boolean;
			visitReason: string;
			veterinarianId: number | null;
			notes: string;
	  };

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
