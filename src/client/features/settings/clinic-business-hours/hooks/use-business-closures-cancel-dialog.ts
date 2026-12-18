import { useCallback } from "react";
import { useUpdateClinicClosureStatusMutation } from "#/client/caches/core/mutates/update-clinic-closure-status.mutate";
import { useClinicBusinessHoursContext } from "../contexts/clinic-business-hours.context";

export function useBusinessClosuresCancelDialog() {
	const {
		pendingCancelClosure,
		clearPendingCancelClosure,
		editingClosureId,
		stopEditingClosure,
	} = useClinicBusinessHoursContext();
	const updateStatusMutation = useUpdateClinicClosureStatusMutation();

	const handleOpenChange = useCallback(
		(nextOpen: boolean) => {
			if (!nextOpen && !updateStatusMutation.isPending) {
				clearPendingCancelClosure();
			}
		},
		[clearPendingCancelClosure, updateStatusMutation.isPending],
	);

	const handleConfirm = useCallback(async () => {
		if (!pendingCancelClosure) return;
		await updateStatusMutation.mutateAsync({
			closureId: pendingCancelClosure.closureId,
			status: "CANCELLED",
		});
		if (editingClosureId === pendingCancelClosure.closureId) {
			stopEditingClosure();
		}
		clearPendingCancelClosure();
	}, [
		clearPendingCancelClosure,
		editingClosureId,
		pendingCancelClosure,
		stopEditingClosure,
		updateStatusMutation,
	]);

	return {
		isOpen: pendingCancelClosure !== null,
		closureName: pendingCancelClosure?.closureName ?? "",
		isPending: updateStatusMutation.isPending,
		onOpenChange: handleOpenChange,
		onConfirm: handleConfirm,
	};
}
