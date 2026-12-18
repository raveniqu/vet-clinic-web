import { useMemo } from "react";
import type {
	CoreActiveStatusDto,
	ServiceCatalogStatusDto,
} from "#/shared/schemas/core/core-enums.schema";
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
	readonly categoryStatus: CoreActiveStatusDto | null;
	readonly isStandardRoot: boolean;
	readonly displayOrder: number | null;
	readonly serviceStatus: ServiceCatalogStatusDto | null;
	readonly activePriceText: string | null;
	readonly durationSummaryText: string | null;
}

export function useClinicServicesDetailSheet() {
	const {
		sheetOpen,
		currentView,
		canGoBack,
		categories,
		catalogs,
		prices,
		requestNavigateBackInSheet,
		handleSheetOpenChange,
	} = useClinicServicesBrowserContext();

	const sheetHeader = useMemo<ClinicServicesSheetHeaderMeta>(() => {
		if (!currentView) {
			return {
				title: "รายละเอียดบริการและหมวดหมู่",
				description: "ดูและจัดการข้อมูลบริการหรือหมวดหมู่ของคลินิก",
				kindBadgeLabel: null,
				categoryStatus: null,
				isStandardRoot: false,
				displayOrder: null,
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
				categoryStatus: category?.status ?? null,
				isStandardRoot: category ? isStandardSystemCategory(category) : false,
				displayOrder: category?.displayOrder ?? null,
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
				categoryStatus: null,
				isStandardRoot: false,
				displayOrder: null,
				serviceStatus: service?.status ?? null,
				activePriceText: activePrice
					? formatThbCurrency(activePrice.unitPrice)
					: "ยังไม่กำหนดราคา",
				durationSummaryText: service ? formatDurationSummary(service) : null,
			};
		}

		if (currentView.kind === "category-create") {
			return {
				title: "เพิ่มหมวดหมู่บริการใหม่",
				description:
					"สร้างหมวดย่อยภายใต้หมวดมาตรฐานคลินิกเพื่อจัดกลุ่มบริการให้ค้นหาได้สะดวกรวดเร็ว",
				kindBadgeLabel: "หมวดย่อย",
				categoryStatus: null,
				isStandardRoot: false,
				displayOrder: null,
				serviceStatus: null,
				activePriceText: null,
				durationSummaryText: null,
			};
		}

		const editingCategory = categories.find(
			(cat) => cat.serviceCategoryId === currentView.categoryId,
		);
		return {
			title: editingCategory
				? `แก้ไขหมวด "${editingCategory.categoryName}"`
				: "แก้ไขหมวดหมู่บริการ",
			description: "ปรับปรุงชื่อ คำอธิบาย ลำดับแสดงผล หรือสถานะการใช้งานของหมวดหมู่",
			kindBadgeLabel: null,
			categoryStatus: editingCategory?.status ?? null,
			isStandardRoot: editingCategory
				? isStandardSystemCategory(editingCategory)
				: false,
			displayOrder: editingCategory?.displayOrder ?? null,
			serviceStatus: null,
			activePriceText: null,
			durationSummaryText: null,
		};
	}, [categories, catalogs, currentView, prices]);

	return {
		sheetOpen,
		currentView,
		canGoBack,
		sheetHeader,
		onBack: requestNavigateBackInSheet,
		onOpenChange: handleSheetOpenChange,
	};
}
