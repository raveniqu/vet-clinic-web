import { ClipboardPenLine, IdCard, ListChecks } from "lucide-react";
import { useAppointmentNewBookingContext } from "#/client/features/appointments/contexts/appointment/appointment-new-booking.context";
import type { AppStepConfig } from "#/client/shared/components/app-step-indicator";
import { AppStepIndicator } from "#/client/shared/components/app-step-indicator";
import type { WizardStepNumber } from "#/client/shared/hooks/use-multi-step-form";

const APPOINTMENT_NEW_STEPS: readonly AppStepConfig<WizardStepNumber>[] = [
	{
		step: 1,
		label: "สัตว์เลี้ยงและเวลานัด",
		shortLabel: "ข้อมูล & เวลา",
		description: "เลือกเจ้าของ สัตว์ และช่องเวลา",
		icon: IdCard,
	},
	{
		step: 2,
		label: "ประเภทและบริการ",
		shortLabel: "บริการ",
		description: "กำหนดประเภทและรายการบริการ",
		icon: ListChecks,
	},
	{
		step: 3,
		label: "ช่องทางและเหตุผล",
		shortLabel: "เหตุผล",
		description: "ยืนยันช่องทางและบันทึกนัด",
		icon: ClipboardPenLine,
	},
];

export function AppointmentNewSheetStepsTrack() {
	const { currentStep, handleStepSelect } = useAppointmentNewBookingContext();

	return (
		<AppStepIndicator
			ariaLabel="ขั้นตอนการสร้างนัดหมายใหม่"
			steps={APPOINTMENT_NEW_STEPS}
			currentStep={currentStep}
			isEdit={false}
			onGoToStep={handleStepSelect}
		/>
	);
}
