import { useAppointmentNewBookingContext } from "#/client/features/appointments/contexts/appointment/appointment-new-booking.context";
import { useAppointmentNewSheetContext } from "#/client/features/appointments/contexts/appointment/appointment-new-sheet.context";
import { useSidebar } from "#/client/shared/shadcn/components/ui/sidebar";
import { useIsMobile } from "#/client/shared/shadcn/hooks/use-mobile";

export function useAppointmentNewSheet() {
	const { open: isSidebarOpen } = useSidebar();
	const isMobile = useIsMobile();
	const { open } = useAppointmentNewSheetContext();
	const {
		formId,
		currentStep,
		isFirstStep,
		isLastStep,
		isSubmitting,
		isDiscardDialogOpen,
		setIsDiscardDialogOpen,
		confirmDiscardAndClose,
		handleSheetOpenChange,
		handleTryNextStep,
		handlePrevStep,
		submitBooking,
	} = useAppointmentNewBookingContext();

	const handleCancelClick = () => {
		handleSheetOpenChange(false);
	};

	const handleConfirmSubmit = () => {
		if (currentStep < 3) {
			handleTryNextStep();
			return;
		}
		void submitBooking();
	};

	return {
		isSidebarOpen,
		isMobile,
		open,
		formId,
		currentStep,
		isFirstStep,
		isLastStep,
		isSubmitting,
		isDiscardDialogOpen,
		setIsDiscardDialogOpen,
		confirmDiscardAndClose,
		handleSheetOpenChange,
		handleTryNextStep,
		goToPrevStep: handlePrevStep,
		handleCancelClick,
		handleConfirmSubmit,
	};
}
