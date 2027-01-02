import { useClinicServicesSheetContext } from "../contexts/clinic-services-sheet.context";

export function useClinicServicesDetailDiscardDialog() {
	const {
		isDiscardDialogOpen,
		confirmDiscardDetail,
		handleDiscardDialogOpenChange,
	} = useClinicServicesSheetContext();

	return {
		isOpen: isDiscardDialogOpen,
		isPending: false,
		onOpenChange: handleDiscardDialogOpenChange,
		onConfirm: confirmDiscardDetail,
	};
}
