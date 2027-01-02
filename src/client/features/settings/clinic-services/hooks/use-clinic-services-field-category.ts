import type { ChangeEvent } from "react";
import { useCallback, useMemo, useRef, useState } from "react";
import {
	useFormField,
	useFormFieldError,
} from "#/client/shared/hooks/use-multi-step-form";
import type { ServiceCategoryDto } from "#/shared/schemas/core/core-responses.schema";
import { useClinicServicesBrowserContext } from "../contexts/clinic-services-browser.context";
import { useClinicServicesCreateFormContext } from "../contexts/clinic-services-create-form.context";
import { isStandardSystemCategory } from "../helpers/clinic-services.helper";

export interface CategorySelectionGroup {
	readonly root: ServiceCategoryDto;
	readonly children: readonly ServiceCategoryDto[];
	readonly serviceCountByCategoryId: ReadonlyMap<number, number>;
}

export function useClinicServicesFieldCategory() {
	const { categories, catalogs, openCreateCategoryDialog } =
		useClinicServicesBrowserContext();
	const { form, isSubmitting, setFieldValue } =
		useClinicServicesCreateFormContext();

	const inputRef = useRef<HTMLInputElement>(null);
	const selectedCategoryId = useFormField(form, "serviceCategoryId");
	const categoryError = useFormFieldError(form, "serviceCategoryId");
	const [searchQuery, setSearchQuery] = useState("");

	const serviceCountByCategoryId = useMemo(() => {
		const map = new Map<number, number>();
		for (const srv of catalogs) {
			map.set(srv.serviceCategoryId, (map.get(srv.serviceCategoryId) ?? 0) + 1);
		}
		return map;
	}, [catalogs]);

	const activeCategories = useMemo(
		() =>
			[...categories].sort((a, b) => {
				if (a.displayOrder !== b.displayOrder) {
					return a.displayOrder - b.displayOrder;
				}
				return a.serviceCategoryId - b.serviceCategoryId;
			}),
		[categories],
	);

	const selectedCategory = useMemo(
		() =>
			activeCategories.find(
				(cat) => String(cat.serviceCategoryId) === selectedCategoryId,
			) ?? null,
		[activeCategories, selectedCategoryId],
	);

	const groupedCategories = useMemo<readonly CategorySelectionGroup[]>(() => {
		const trimmed = searchQuery.trim().toLowerCase();
		const roots = activeCategories.filter(
			(cat) => cat.parentCategoryId === null,
		);
		const childrenByParent = new Map<number, ServiceCategoryDto[]>();

		for (const cat of activeCategories) {
			if (cat.parentCategoryId === null) continue;
			const bucket = childrenByParent.get(cat.parentCategoryId) ?? [];
			bucket.push(cat);
			childrenByParent.set(cat.parentCategoryId, bucket);
		}

		const groups: CategorySelectionGroup[] = [];
		for (const root of roots) {
			const children = childrenByParent.get(root.serviceCategoryId) ?? [];
			const rootMatches =
				!trimmed ||
				root.categoryName.toLowerCase().includes(trimmed) ||
				(root.categoryCode?.toLowerCase().includes(trimmed) ?? false);
			const filteredChildren = trimmed
				? children.filter(
						(child) =>
							rootMatches ||
							child.categoryName.toLowerCase().includes(trimmed) ||
							(child.categoryCode?.toLowerCase().includes(trimmed) ?? false),
					)
				: children;

			if (rootMatches || filteredChildren.length > 0) {
				groups.push({
					root,
					children: filteredChildren,
					serviceCountByCategoryId,
				});
			}
		}
		return groups;
	}, [activeCategories, searchQuery, serviceCountByCategoryId]);

	const handleSearchChange = useCallback(
		(event: ChangeEvent<HTMLInputElement>) => {
			setSearchQuery(event.target.value);
		},
		[],
	);

	const handleClearSearch = useCallback(() => {
		setSearchQuery("");
		inputRef.current?.focus();
	}, []);

	const handleSelectCategoryId = useCallback(
		(categoryIdValue: string) => {
			setFieldValue("serviceCategoryId", categoryIdValue);
		},
		[setFieldValue],
	);

	const handleOpenCreateCategoryDialog = useCallback(() => {
		let defaultParentId: number | null = null;
		if (selectedCategory) {
			if (isStandardSystemCategory(selectedCategory)) {
				defaultParentId = selectedCategory.serviceCategoryId;
			} else if (selectedCategory.parentCategoryId !== null) {
				const parentCategory = categories.find(
					(cat) => cat.serviceCategoryId === selectedCategory.parentCategoryId,
				);
				if (parentCategory && isStandardSystemCategory(parentCategory)) {
					defaultParentId = parentCategory.serviceCategoryId;
				}
			}
		}
		openCreateCategoryDialog("create-wizard", defaultParentId);
	}, [categories, openCreateCategoryDialog, selectedCategory]);

	return {
		inputRef,
		isSubmitting,
		searchQuery,
		selectedCategoryId,
		selectedCategory,
		categoryError,
		groupedCategories,
		serviceCountByCategoryId,
		handleSearchChange,
		handleClearSearch,
		handleSelectCategoryId,
		handleOpenCreateCategoryDialog,
	};
}
