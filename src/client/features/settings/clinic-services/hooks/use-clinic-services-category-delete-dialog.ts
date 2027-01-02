import { useCallback, useEffect, useState } from "react";
import { useDeleteServiceCategoryMutation } from "#/client/caches/core/mutates/delete-service-category.mutate";
import { getUserFriendlyErrorMessage } from "#/client/shared/helpers/rpc-error";
import { useClinicServicesDataContext } from "../contexts/clinic-services-data.context";
import {
	useClinicServicesDialogsActionsContext,
	useClinicServicesDialogsStateContext,
} from "../contexts/clinic-services-dialogs.context";
import { useClinicServicesSheetContext } from "../contexts/clinic-services-sheet.context";

export function useClinicServicesCategoryDeleteDialog() {
	const { categoriesById, directServiceCountByCategoryId } =
		useClinicServicesDataContext();
	const { deleteTargetCategoryId } = useClinicServicesDialogsStateContext();
	const { closeDeleteCategoryDialog, closeCategoryDialogIfMatches } =
		useClinicServicesDialogsActionsContext();
	const { removeDeletedCategoryFromStack } = useClinicServicesSheetContext();
	const deleteMutation = useDeleteServiceCategoryMutation();
	const [errorMessage, setErrorMessage] = useState<string | null>(null);

	const targetCategory =
		deleteTargetCategoryId !== null
			? (categoriesById.get(deleteTargetCategoryId) ?? null)
			: null;

	const linkedServiceCount =
		deleteTargetCategoryId !== null
			? (directServiceCountByCategoryId.get(deleteTargetCategoryId) ?? 0)
			: 0;

	useEffect(() => {
		if (deleteTargetCategoryId === null) {
			setErrorMessage(null);
		}
	}, [deleteTargetCategoryId]);

	const isOpen = deleteTargetCategoryId !== null && targetCategory !== null;
	const isPending = deleteMutation.isPending;

	const onOpenChange = useCallback(
		(nextOpen: boolean) => {
			if (isPending && !nextOpen) return;
			if (!nextOpen) {
				setErrorMessage(null);
				closeDeleteCategoryDialog();
			}
		},
		[closeDeleteCategoryDialog, isPending],
	);

	const onConfirmDelete = useCallback(async () => {
		if (!targetCategory?.isCustom || linkedServiceCount > 0) {
			return;
		}

		setErrorMessage(null);
		try {
			await deleteMutation.mutateAsync({
				serviceCategoryId: targetCategory.serviceCategoryId,
			});
			closeCategoryDialogIfMatches(targetCategory.serviceCategoryId);
			removeDeletedCategoryFromStack(targetCategory.serviceCategoryId);
		} catch (error) {
			setErrorMessage(getUserFriendlyErrorMessage(error));
		}
	}, [
		closeCategoryDialogIfMatches,
		deleteMutation,
		linkedServiceCount,
		removeDeletedCategoryFromStack,
		targetCategory,
	]);

	return {
		isOpen,
		categoryName: targetCategory?.categoryName ?? "",
		linkedServiceCount,
		isPending,
		errorMessage,
		onOpenChange,
		onConfirmDelete,
	};
}
