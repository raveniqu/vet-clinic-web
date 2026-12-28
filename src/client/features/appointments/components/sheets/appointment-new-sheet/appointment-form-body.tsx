import { useAppointmentNewSheet } from "#/client/features/appointments/hooks/appointment/use-appointment-new-sheet";
import { AppointmentNewSheetStep1 } from "./appointment-new-sheet-step-1";
import { AppointmentNewSheetStep2 } from "./appointment-new-sheet-step-2";
import { AppointmentNewSheetStep3 } from "./appointment-new-sheet-step-3";

export function AppointmentFormBody() {
	const { currentStep } = useAppointmentNewSheet();
	return (
		<>
			{currentStep === 1 ? <AppointmentNewSheetStep1 /> : null}
			{currentStep === 2 ? <AppointmentNewSheetStep2 /> : null}
			{currentStep === 3 ? <AppointmentNewSheetStep3 /> : null}
		</>
	);
}
