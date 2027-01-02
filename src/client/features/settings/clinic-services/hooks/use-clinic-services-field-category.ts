import type { ChangeEvent } from "react";
import { useCallback, useMemo, useRef, useState } from "react";
import {
	useFormField,
	useFormFieldError,
} from "#/client/shared/hooks/use-multi-step-form";
import type { ServiceCategoryDto } from "#/shared/schemas/core/core-responses.schema";
import { useClinicServicesCreateFormContext } from "../contexts/clinic-services-create-form.context";
import { useClinicServicesDataContext } from "../contexts/clinic-services-data.context";
import { useClinicServicesDialogsActionsContext } from "../contexts/clinic-services-dialogs.context";
import { isStandardSystemCategory } from "../helpers/clinic-services.helper";

export interface CategorySelectionGroup {
	readonly root: ServiceCategoryDto;
	readonly children: readonly ServiceCategoryDto[];
	readonly serviceCountByCategoryId: ReadonlyMap<number, number>;
}

export function useClinicServicesFieldCategory() {
	const {
		categoriesById,
		roots,
		childrenByParentId,
		directServiceCountByCategoryId,
	} = useClinicServicesDataContext();
	const { openCreateCategoryDialog } = useClinicServicesDialogsActionsContext();
	const { form, isSubmitting, setFieldValue } =
		useClinicServicesCreateFormContext();

	const inputRef = useRef<HTMLInputElement>(null);
	const selectedCategoryId = useFormField(form, "serviceCategoryId");
	const categoryError = useFormFieldError(form, "serviceCategoryId");
	const [searchQuery, setSearchQuery] = useState("");

	const selectedCategory = useMemo(() => {
		if (!selectedCategoryId) return null;
		const parsedId = Number(selectedCategoryId);
		return Number.isInteger(parsedId)
			? (categoriesById.get(parsedId) ?? null)
			: null;
	}, [categoriesById, selectedCategoryId]);

	const groupedCategories = useMemo<readonly CategorySelectionGroup[]>(() => {
		const trimmed = searchQuery.trim().toLowerCase();
		const groups: CategorySelectionGroup[] = [];

		for (const root of roots) {
			const children = childrenByParentId.get(root.serviceCategoryId) ?? [];
			const rootMatches =
				!trimmed ||
				root.categoryName.toLowerCase().includes(trimmed) ||
				(root.categoryCode?.toLowerCase().includes(trimmed) ?? false);
			const filteredChildren =
				trimmed && !rootMatches
					? children.filter(
							(child) =>
								child.categoryName.toLowerCase().includes(trimmed) ||
								(child.categoryCode?.toLowerCase().includes(trimmed) ?? false),
						)
					: children;

			if (rootMatches || filteredChildren.length > 0) {
				groups.push({
					root,
					children: filteredChildren,
					serviceCountByCategoryId: directServiceCountByCategoryId,
				});
			}
		}
		return groups;
	}, [childrenByParentId, directServiceCountByCategoryId, roots, searchQuery]);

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
				const parentCategory = categoriesById.get(
					selectedCategory.parentCategoryId,
				);
				if (parentCategory && isStandardSystemCategory(parentCategory)) {
					defaultParentId = parentCategory.serviceCategoryId;
				}
			}
		}
		openCreateCategoryDialog("create-wizard", defaultParentId);
	}, [categoriesById, openCreateCategoryDialog, selectedCategory]);

	return {
		inputRef,
		isSubmitting,
		searchQuery,
		selectedCategoryId,
		selectedCategory,
		categoryError,
		groupedCategories,
		serviceCountByCategoryId: directServiceCountByCategoryId,
		handleSearchChange,
		handleClearSearch,
		handleSelectCategoryId,
		handleOpenCreateCategoryDialog,
	};
}
