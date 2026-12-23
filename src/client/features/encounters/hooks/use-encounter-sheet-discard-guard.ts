import { useCallback, useState } from "react";

export interface UseEncounterSheetDiscardGuardParams {
	readonly isDirty: boolean;
	readonly isSubmitting: boolean;
	readonly onClose: () => void;
}

export function useEncounterSheetDiscardGuard(
	params: UseEncounterSheetDiscardGuardParams,
) {
	const { isDirty, isSubmitting, onClose } = params;
	const [isDiscardDialogOpen, setIsDiscardDialogOpen] = useState(false);

	const handleSheetOpenChange = useCallback(
		(nextOpen: boolean) => {
			if (nextOpen) return;
			if (isSubmitting) return;
			if (isDirty) {
				setIsDiscardDialogOpen(true);
				return;
			}
			onClose();
		},
		[isDirty, isSubmitting, onClose],
	);

	const requestClose = useCallback(() => {
		handleSheetOpenChange(false);
	}, [handleSheetOpenChange]);

	const confirmDiscardAndClose = useCallback(() => {
		setIsDiscardDialogOpen(false);
		onClose();
	}, [onClose]);

	return {
		isDiscardDialogOpen,
		setIsDiscardDialogOpen,
		handleSheetOpenChange,
		requestClose,
		confirmDiscardAndClose,
	};
}
