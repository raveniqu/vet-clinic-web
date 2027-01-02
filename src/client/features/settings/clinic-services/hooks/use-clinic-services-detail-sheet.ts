import { useCallback, useMemo } from "react";
import type { ServiceCatalogStatusDto } from "#/shared/schemas/core/core-enums.schema";
import { useClinicServicesBrowserContext } from "../contexts/clinic-services-browser.context";
import {
	formatDurationSummary,
	formatThbCurrency,
	isStandardSystemCategory,
} from "../helpers/clinic-services.helper";
import { resolveEffectiveActivePrice } from "../helpers/clinic-services-price.helper";

export interface ClinicServicesSheetHeaderMeta {
	readonly title: string;
	readonly description: string;
	readonly kindBadgeLabel: string | null;
	readonly isStandardRoot: boolean;
	readonly serviceStatus: ServiceCatalogStatusDto | null;
	readonly activePriceText: string | null;
	readonly durationSummaryText: string | null;
}

export function useClinicServicesDetailSheet() {
	const {
		sheetOpen,
		currentView,
		categories,
		catalogs,
		prices,
		isDetailFormEditing,
		setIsDetailFormEditing,
		openCreateCategorySheet,
		openDeleteCategoryDialog,
		handleSheetOpenChange,
	} = useClinicServicesBrowserContext();

	const categoryViewId =
		currentView?.kind === "category-services" ? currentView.categoryId : null;

	const currentCategory = useMemo(
		() =>
			categoryViewId !== null
				? (categories.find((cat) => cat.serviceCategoryId === categoryViewId) ??
					null)
				: null,
		[categories, categoryViewId],
	);

	const linkedServiceCount = useMemo(() => {
		if (categoryViewId === null) return 0;
		return catalogs.filter((srv) => srv.serviceCategoryId === categoryViewId)
			.length;
	}, [catalogs, categoryViewId]);

	const isInlineCategoryEditing =
		currentView?.kind === "category-services" &&
		currentCategory !== null &&
		isDetailFormEditing;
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
		setIsDetailFormEditing(true);
	}, [currentCategory, setIsDetailFormEditing]);

	const handleAddSubcategory = useCallback(() => {
		if (!currentCategory || !isStandardSystemCategory(currentCategory)) return;
		openCreateCategorySheet(currentCategory.serviceCategoryId);
	}, [currentCategory, openCreateCategorySheet]);

	const handleRequestDeleteCategory = useCallback(() => {
		if (!currentCategory?.isCustom) return;
		openDeleteCategoryDialog(currentCategory.serviceCategoryId);
	}, [currentCategory, openDeleteCategoryDialog]);

	const handleClose = useCallback(() => {
		handleSheetOpenChange(false);
	}, [handleSheetOpenChange]);

	const sheetHeader = useMemo<ClinicServicesSheetHeaderMeta>(() => {
		if (!currentView) {
			return {
				title: "รายละเอียดบริการและหมวดหมู่",
				description: "ดูและจัดการข้อมูลบริการหรือหมวดหมู่ของคลินิก",
				kindBadgeLabel: null,
				isStandardRoot: false,
				serviceStatus: null,
				activePriceText: null,
				durationSummaryText: null,
			};
		}

		if (currentView.kind === "category-services") {
			const category = categories.find(
				(cat) => cat.serviceCategoryId === currentView.categoryId,
			);
			const parentCategory =
				category?.parentCategoryId !== null &&
				category?.parentCategoryId !== undefined
					? categories.find(
							(cat) => cat.serviceCategoryId === category.parentCategoryId,
						)
					: undefined;

			return {
				title: category?.categoryName ?? "รายการบริการในหมวดหมู่",
				description:
					category?.description ??
					(parentCategory
						? `หมวดย่อยภายใต้ "${parentCategory.categoryName}"`
						: "รายการบริการและหมวดย่อยภายใต้หมวดหมู่นี้"),
				kindBadgeLabel: parentCategory ? "หมวดย่อย" : null,
				isStandardRoot: category ? isStandardSystemCategory(category) : false,
				serviceStatus: null,
				activePriceText: null,
				durationSummaryText: null,
			};
		}

		if (currentView.kind === "service-detail") {
			const service = catalogs.find(
				(srv) => srv.serviceCatalogId === currentView.serviceCatalogId,
			);
			const category = service
				? categories.find(
						(cat) => cat.serviceCategoryId === service.serviceCategoryId,
					)
				: undefined;
			const parentCategory =
				category?.parentCategoryId !== null &&
				category?.parentCategoryId !== undefined
					? categories.find(
							(cat) => cat.serviceCategoryId === category.parentCategoryId,
						)
					: undefined;
			const activePrice = service
				? resolveEffectiveActivePrice(service.serviceCatalogId, prices)
				: null;

			const categoryTrail = parentCategory
				? `${parentCategory.categoryName} → ${category?.categoryName ?? ""}`
				: category?.categoryName;

			return {
				title: service?.serviceName ?? "รายละเอียดบริการ",
				description: categoryTrail
					? `หมวดหมู่: ${categoryTrail}`
					: "จัดการข้อมูลบริการ ย้ายหมวดหมู่ และปรับปรุงประวัติราคา",
				kindBadgeLabel: null,
				isStandardRoot: false,
				serviceStatus: service?.status ?? null,
				activePriceText: activePrice
					? formatThbCurrency(activePrice.unitPrice)
					: "ยังไม่กำหนดราคา",
				durationSummaryText: service ? formatDurationSummary(service) : null,
			};
		}

		return {
			title: "เพิ่มหมวดหมู่บริการใหม่",
			description:
				"สร้างหมวดย่อยภายใต้หมวดมาตรฐานคลินิกเพื่อจัดกลุ่มบริการให้ค้นหาได้สะดวกรวดเร็ว",
			kindBadgeLabel: "หมวดย่อย",
			isStandardRoot: false,
			serviceStatus: null,
			activePriceText: null,
			durationSummaryText: null,
		};
	}, [categories, catalogs, currentView, prices]);

	return {
		sheetOpen,
		currentView,
		sheetHeader,
		isInlineCategoryEditing,
		canShowCategoryActions,
		canAddSubcategory,
		canShowDeleteCategory,
		isDeleteCategoryDisabled,
		deleteCategoryDisabledReason,
		handleStartCategoryEdit,
		handleAddSubcategory,
		handleRequestDeleteCategory,
		onClose: handleClose,
		onOpenChange: handleSheetOpenChange,
	};
}
