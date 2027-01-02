import { useCallback, useEffect, useMemo, useState } from "react";
import { useDeleteServiceCategoryMutation } from "#/client/caches/core/mutates/delete-service-category.mutate";
import { getUserFriendlyErrorMessage } from "#/client/shared/helpers/rpc-error";
import { useClinicServicesBrowserContext } from "../contexts/clinic-services-browser.context";

export function useClinicServicesCategoryDeleteDialog() {
	const {
		categories,
		catalogs,
		deleteTargetCategoryId,
		closeDeleteCategoryDialog,
		completeCategoryDelete,
	} = useClinicServicesBrowserContext();
	const deleteMutation = useDeleteServiceCategoryMutation();
	const [errorMessage, setErrorMessage] = useState<string | null>(null);

	const targetCategory = useMemo(
		() =>
			deleteTargetCategoryId !== null
				? (categories.find(
						(cat) => cat.serviceCategoryId === deleteTargetCategoryId,
					) ?? null)
				: null,
		[categories, deleteTargetCategoryId],
	);

	const linkedServiceCount = useMemo(() => {
		if (deleteTargetCategoryId === null) return 0;
		return catalogs.filter(
			(srv) => srv.serviceCategoryId === deleteTargetCategoryId,
		).length;
	}, [catalogs, deleteTargetCategoryId]);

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
			completeCategoryDelete(targetCategory.serviceCategoryId);
		} catch (error) {
			setErrorMessage(getUserFriendlyErrorMessage(error));
		}
	}, [
		completeCategoryDelete,
		deleteMutation,
		linkedServiceCount,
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
