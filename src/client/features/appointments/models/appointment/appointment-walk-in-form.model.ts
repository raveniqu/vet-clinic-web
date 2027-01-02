import { AlertTriangle, Clock, Siren } from "lucide-react";
import { z } from "zod";
import type { AppFormToggleGroupOption } from "#/client/shared/components/app-form";
import type { SelectedPatientSnapshotState } from "#/client/shared/helpers/patient-snapshot-mapper.helper";
import type { AppointmentPriorityLevelDto } from "#/shared/schemas/appointments/appointment-enums.schema";
import { appointmentPriorityLevelSchema } from "#/shared/schemas/appointments/appointment-enums.schema";
import { appointmentVisitReasonSchema } from "#/shared/schemas/appointments/appointment-inputs.schema";

export type AppointmentTodayTab = "WAITING" | "IN_SERVICE_OR_DONE" | "OTHER";

export type WalkInIntakeLockReason =
	| "NO_PET"
	| "UNAVAILABLE"
	| "IN_SERVICE"
	| "HAS_APPOINTMENT"
	| null;

export type WalkInSelectedPetState = SelectedPatientSnapshotState;

export const APPOINTMENT_PRIORITY_OPTIONS: readonly AppFormToggleGroupOption<AppointmentPriorityLevelDto>[] =
	[
		{
			value: "NORMAL",
			label: "ปกติ",
			icon: Clock,
			tone: "primary",
		},
		{
			value: "URGENT",
			label: "เร่งด่วน",
			icon: AlertTriangle,
			tone: "warning",
		},
		{
			value: "EMERGENCY",
			label: "ฉุกเฉิน",
			icon: Siren,
			tone: "destructive",
		},
	];

const walkInNotesSchema = z
	.string()
	.trim()
	.max(500, "หมายเหตุต้องไม่เกิน 500 ตัวอักษร");

export const walkInIntakeFormSchema = z.object({
	priorityLevel: appointmentPriorityLevelSchema,
	visitReason: appointmentVisitReasonSchema,
	notes: walkInNotesSchema,
});
export type WalkInIntakeFormValues = z.infer<typeof walkInIntakeFormSchema>;

export const INITIAL_WALK_IN_INTAKE_VALUES: WalkInIntakeFormValues = {
	priorityLevel: "NORMAL",
	visitReason: "",
	notes: "",
};

export const VISIT_REASON_PRESETS: readonly string[] = [
	"ตรวจทั่วไป",
	"ฉีดวัคซีน",
	"ติดตามอาการ",
	"ฉีดยาต่อเนื่อง",
	"อาการฉุกเฉิน",
];
