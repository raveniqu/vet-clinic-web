import { useClinicServicesBrowserContext } from "../contexts/clinic-services-browser.context";

export function useClinicServicesDetailDiscardDialog() {
	const {
		isDiscardDialogOpen,
		confirmDiscardDetail,
		handleDiscardDialogOpenChange,
	} = useClinicServicesBrowserContext();

	return {
		isOpen: isDiscardDialogOpen,
		isPending: false,
		onOpenChange: handleDiscardDialogOpenChange,
		onConfirm: confirmDiscardDetail,
	};
}
