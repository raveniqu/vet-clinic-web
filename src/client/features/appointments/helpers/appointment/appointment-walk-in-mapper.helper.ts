import type { EmergencyWalkInSubmitPayload } from "#/client/features/emergency-registrations/contexts/emergency-registration.context";
import type {
	AppointmentPriorityLevelDto,
	AppointmentTypeDto,
} from "#/shared/schemas/appointments/appointment-enums.schema";
import type {
	CreateEmergencyWalkInAppointmentInput,
	CreateWalkInAppointmentInput,
} from "#/shared/schemas/appointments/appointment-inputs.schema";
import type {
	WalkInIntakeFormValues,
	WalkInSelectedPetState,
} from "../../models/appointment/appointment-walk-in-form.model";

export function getPriorityImpactDescription(
	priority: AppointmentPriorityLevelDto,
): string {
	switch (priority) {
		case "EMERGENCY":
			return "เปิดเคสฉุกเฉินด่วนและส่งเข้าห้องตรวจทันที (ปักหมุดบนสุดของรายการห้องตรวจ)";
		case "URGENT":
			return "เคสเร่งด่วน แสดงป้ายแจ้งเตือนให้สัตวแพทย์ประเมินก่อนเคสปกติ";
		case "NORMAL":
			return "เปิดเคส Walk-in ทั่วไปและสร้างเวชระเบียนพร้อมเข้าตรวจทันที";
	}
}

function inferWalkInAppointmentType(
	visitReason: string,
	priorityLevel: AppointmentPriorityLevelDto,
): AppointmentTypeDto {
	if (priorityLevel === "EMERGENCY") return "CONSULTATION";
	if (visitReason.includes("วัคซีน")) return "VACCINATION";
	if (visitReason.includes("ติดตาม")) return "FOLLOW_UP";
	if (visitReason.includes("ฉีดยา")) return "MEDICAL_TREATMENT";
	return "CONSULTATION";
}

export function mapWalkInFormToInput(
	selectedPet: WalkInSelectedPetState,
	values: WalkInIntakeFormValues,
): CreateWalkInAppointmentInput {
	const visitReason = values.visitReason.trim();
	const trimmedNotes = values.notes.trim();
	return {
		petSource: selectedPet.petSource,
		petSnapshot: selectedPet.petSnapshot,
		appointmentType: inferWalkInAppointmentType(
			visitReason,
			values.priorityLevel,
		),
		priorityLevel: values.priorityLevel,
		visitReason,
		notes: trimmedNotes.length > 0 ? trimmedNotes : null,
	};
}

export function mapEmergencyRegistrationToAppointmentInput(
	payload: EmergencyWalkInSubmitPayload,
): CreateEmergencyWalkInAppointmentInput {
	return {
		ownerId: payload.ownerId,
		petId: payload.petId,
		ownerCode: payload.ownerCode,
		petCode: payload.petCode,
		ownerName: payload.ownerName,
		phoneNumber: payload.phoneNumber,
		petName: payload.petName,
		speciesName: payload.speciesName,
		speciesGroup: payload.speciesGroup,
		verbalPrivacyAccepted: true,
		visitReason: payload.visitReason,
		notes: payload.notes,
	};
}
