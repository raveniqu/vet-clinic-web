import { useCallback } from "react";
import { useClinicServicesDataContext } from "../contexts/clinic-services-data.context";
import { useClinicServicesDialogsActionsContext } from "../contexts/clinic-services-dialogs.context";
import { useClinicServicesSheetContext } from "../contexts/clinic-services-sheet.context";
import { isStandardSystemCategory } from "../helpers/clinic-services.helper";

export function useClinicServicesCategoryMenuActions() {
	const { categoriesById, directServiceCountByCategoryId } =
		useClinicServicesDataContext();
	const { currentView } = useClinicServicesSheetContext();
	const {
		openCreateCategoryDialog,
		openEditCategoryDialog,
		openDeleteCategoryDialog,
	} = useClinicServicesDialogsActionsContext();

	const categoryViewId =
		currentView?.kind === "category-services" ? currentView.categoryId : null;
	const currentCategory =
		categoryViewId !== null
			? (categoriesById.get(categoryViewId) ?? null)
			: null;
	const linkedServiceCount =
		categoryViewId !== null
			? (directServiceCountByCategoryId.get(categoryViewId) ?? 0)
			: 0;

	const canShowCategoryActions =
		currentView?.kind === "category-services" && currentCategory !== null;
	const canAddSubcategory =
		canShowCategoryActions && isStandardSystemCategory(currentCategory);
	const canShowDeleteCategory =
		canShowCategoryActions && currentCategory.isCustom;
	const isDeleteCategoryDisabled = linkedServiceCount > 0;
	const deleteCategoryDisabledReason = isDeleteCategoryDisabled
		? `ไม่สามารถลบได้ เนื่องจากมีรายการบริการผูกอยู่ ${linkedServiceCount} รายการ`
		: undefined;

	const handleStartCategoryEdit = useCallback(() => {
		if (!currentCategory) return;
		openEditCategoryDialog(currentCategory.serviceCategoryId);
	}, [currentCategory, openEditCategoryDialog]);

	const handleAddSubcategory = useCallback(() => {
		if (!currentCategory || !isStandardSystemCategory(currentCategory)) return;
		openCreateCategoryDialog("detail-sheet", currentCategory.serviceCategoryId);
	}, [currentCategory, openCreateCategoryDialog]);

	const handleRequestDeleteCategory = useCallback(() => {
		if (!currentCategory?.isCustom) return;
		openDeleteCategoryDialog(currentCategory.serviceCategoryId);
	}, [currentCategory, openDeleteCategoryDialog]);

	return {
		canShowCategoryActions,
		canAddSubcategory,
		canShowDeleteCategory,
		isDeleteCategoryDisabled,
		deleteCategoryDisabledReason,
		handleStartCategoryEdit,
		handleAddSubcategory,
		handleRequestDeleteCategory,
	};
}
