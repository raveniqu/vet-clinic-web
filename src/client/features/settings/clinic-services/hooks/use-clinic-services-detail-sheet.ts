import { useCallback, useMemo } from "react";
import type { ServiceCatalogStatusDto } from "#/shared/schemas/core/core-enums.schema";
import { useClinicServicesDataContext } from "../contexts/clinic-services-data.context";
import { useClinicServicesSheetContext } from "../contexts/clinic-services-sheet.context";
import {
	formatDurationSummary,
	formatThbCurrency,
	isStandardSystemCategory,
} from "../helpers/clinic-services.helper";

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
	const { categoriesById, catalogsById, activePriceByCatalogId } =
		useClinicServicesDataContext();
	const { sheetOpen, currentView, handleSheetOpenChange } =
		useClinicServicesSheetContext();

	const canShowCategoryActions =
		currentView?.kind === "category-services" &&
		categoriesById.has(currentView.categoryId);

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
			const category = categoriesById.get(currentView.categoryId);
			const parentCategory =
				category?.parentCategoryId !== null &&
				category?.parentCategoryId !== undefined
					? categoriesById.get(category.parentCategoryId)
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

		const service = catalogsById.get(currentView.serviceCatalogId);
		const category = service
			? categoriesById.get(service.serviceCategoryId)
			: undefined;
		const parentCategory =
			category?.parentCategoryId !== null &&
			category?.parentCategoryId !== undefined
				? categoriesById.get(category.parentCategoryId)
				: undefined;
		const activePrice = service
			? (activePriceByCatalogId.get(service.serviceCatalogId) ?? null)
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
	}, [activePriceByCatalogId, catalogsById, categoriesById, currentView]);

	return {
		sheetOpen,
		currentView,
		sheetHeader,
		canShowCategoryActions,
		onClose: handleClose,
		onOpenChange: handleSheetOpenChange,
	};
}
