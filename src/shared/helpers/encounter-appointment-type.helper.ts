import type {
	AppointmentPriorityLevelDto,
	AppointmentTypeDto,
} from "#/shared/schemas/appointments/appointment-enums.schema";
import type { EncounterTypeDto } from "#/shared/schemas/encounters/encounter-enums.schema";

const APPOINTMENT_TO_ENCOUNTER_TYPE_MAP: Record<
	AppointmentTypeDto,
	EncounterTypeDto
> = {
	CONSULTATION: "GENERAL_CONSULTATION",
	HEALTH_CHECK: "HEALTH_CHECK",
	VACCINATION: "VACCINATION",
	FOLLOW_UP: "FOLLOW_UP",
	MEDICAL_TREATMENT: "GENERAL_CONSULTATION",
	SURGERY: "SURGERY_PROCEDURE",
	DENTAL: "DENTAL",
	LABORATORY: "GENERAL_CONSULTATION",
	DIAGNOSTIC: "GENERAL_CONSULTATION",
	PREVENTIVE_CARE: "VACCINATION",
	WOUND_CARE: "GENERAL_CONSULTATION",
	OTHER: "OTHER",
};

export function resolveDefaultEncounterTypeFromAppointment(params: {
	priorityLevel: AppointmentPriorityLevelDto;
	appointmentType?: AppointmentTypeDto | null;
}): EncounterTypeDto {
	if (params.priorityLevel === "EMERGENCY") {
		return "EMERGENCY";
	}
	if (params.appointmentType) {
		return APPOINTMENT_TO_ENCOUNTER_TYPE_MAP[params.appointmentType];
	}
	return "GENERAL_CONSULTATION";
}
