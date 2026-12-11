import type { AppointmentTypeDto } from "#/shared/schemas/appointments.schema";
import type {
	AllergyAssessmentStatusDto,
	BookingChannelDto,
	ConditionAssessmentStatusDto,
	EncounterStatusDto,
	OwnerRegistrationCompletenessDto,
	QueueEntryTypeDto,
	QueuePriorityLevelDto,
} from "#/shared/schemas/appointments-old.schema";
import type { CoreSpeciesGroupDto } from "#/shared/schemas/core.schema";
import type {
	PetReproductiveStatusDto,
	PetSexDto,
	PetTemperamentDto,
} from "#/shared/schemas/pets.schema";
import type { QueueStatusDto } from "#/shared/schemas/queues.schema";
import type { AppointmentServiceSnapshot } from "./appointment.model";

export type QueueLaneId = "WAITING" | "IN_SERVICE" | "ON_HOLD" | "COMPLETED";
export type QueueDetailMode = "VIEW" | "EDIT";
export type QueueDetailDiscardAction = "EXIT_EDIT" | "CLOSE_SHEET" | null;

export interface QueueLaneMeta {
	id: QueueLaneId;
	title: string;
	description: string;
	statuses: readonly QueueStatusDto[];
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
		description: "พักรอผลตรวจชั่วคราว",
		statuses: ["ON_HOLD"],
	},
	{
		id: "COMPLETED",
		title: "เสร็จสิ้น / ยกเลิก",
		description: "เคสที่ตรวจรักษาเสร็จสิ้นหรือยกเลิกคิวประจำวัน",
		statuses: ["COMPLETED", "CANCELLED"],
	},
] as const;

export interface MockQueueVet {
	veterinarianId: number;
	fullName: string;
	shortName: string;
	specialty: string;
}

export interface QueueAppointmentContext {
	appointmentId: number;
	appointmentNumber: string;
	appointmentType: AppointmentTypeDto;
	scheduledStartAt: string;
	scheduledEndAt: string;
	bookingChannel: BookingChannelDto;
	internalNotes: string | null;
	services: readonly AppointmentServiceSnapshot[];
}

export interface QueuePetDemographics {
	sex: PetSexDto;
	reproductiveStatus: PetReproductiveStatusDto;
	ageLabel: string;
	dateOfBirth?: string | null;
	birthDateIsEstimated?: boolean;
	color: string | null;
	initialWeightKg?: number | null;
	temperament: PetTemperamentDto;
	microchipNumber: string | null;
}

export interface QueueClinicalSafetySummary {
	allergyAssessmentStatus: AllergyAssessmentStatusDto;
	allergies: readonly string[];
	conditionAssessmentStatus: ConditionAssessmentStatusDto;
	chronicConditions: readonly string[];
	criticalAlerts: readonly string[];
}

export interface QueueLinkedEncounter {
	encounterNumber: string;
	encounterStatus: EncounterStatusDto;
	startedAt: string;
	closedAt: string | null;
}

export interface QueueEntryItem {
	queueEntryId: number;
	queueDate: string;
	queueNumber: string;
	sequenceNumber: number;
	entryType: QueueEntryTypeDto;
	appointmentId: number | null;
	appointmentNumber: string | null;
	appointmentType: AppointmentTypeDto | null;
	appointmentDetails: QueueAppointmentContext | null;
	ownerId: number;
	ownerCode: string;
	ownerName: string;
	ownerContact: string;
	petId: number;
	petCode: string;
	petName: string;
	speciesName: string;
	speciesGroup: CoreSpeciesGroupDto;
	breedName: string;
	petDemographics: QueuePetDemographics;
	clinicalSafety: QueueClinicalSafetySummary;
	registrationCompleteness: OwnerRegistrationCompletenessDto;
	veterinarianId: number | null;
	priorityLevel: QueuePriorityLevelDto;
	visitReason: string;
	queueStatus: QueueStatusDto;
	arrivedAt: string;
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
