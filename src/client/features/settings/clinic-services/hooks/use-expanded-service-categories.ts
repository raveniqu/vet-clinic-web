import { useCallback, useEffect, useMemo, useState } from "react";
import type { CategoryListNode } from "../helpers/clinic-services.helper";
import type { ClinicServiceStatusFilter } from "../models/clinic-services.model";
import { CLINIC_SERVICES_EXPANDED_CATEGORIES_STORAGE_KEY } from "../models/clinic-services.model";

interface FilterOverrideState {
	readonly filterKey: string;
	readonly overrides: ReadonlyMap<number, boolean>;
}

interface UseExpandedServiceCategoriesParams {
	readonly rootNodes: readonly CategoryListNode[];
	readonly debouncedSearchQuery: string;
	readonly isSearching: boolean;
	readonly statusFilter: ClinicServiceStatusFilter;
}

function normalizeExpandedCategoryIds(raw: unknown): Set<number> {
	if (!Array.isArray(raw)) {
		return new Set<number>();
	}

	const validIds = new Set<number>();
	for (const item of raw) {
		if (typeof item === "number" && Number.isInteger(item) && item > 0) {
			validIds.add(item);
		}
	}
	return validIds;
}

function persistExpandedCategoryIds(ids: ReadonlySet<number>): void {
	try {
		window.localStorage.setItem(
			CLINIC_SERVICES_EXPANDED_CATEGORIES_STORAGE_KEY,
			JSON.stringify([...ids]),
		);
	} catch {
		// Ignore storage quota or private-mode errors
	}
}

export function useExpandedServiceCategories({
	rootNodes,
	debouncedSearchQuery,
	isSearching,
	statusFilter,
}: UseExpandedServiceCategoriesParams) {
	const [persistedExpandedIds, setPersistedExpandedIds] = useState<
		ReadonlySet<number>
	>(() => new Set());
	const [filterOverrideState, setFilterOverrideState] =
		useState<FilterOverrideState | null>(null);

	useEffect(() => {
		try {
			const raw = window.localStorage.getItem(
				CLINIC_SERVICES_EXPANDED_CATEGORIES_STORAGE_KEY,
			);
			if (!raw) return;
			const parsed: unknown = JSON.parse(raw);
			setPersistedExpandedIds(normalizeExpandedCategoryIds(parsed));
		} catch {
			// Fallback safely to collapsed defaults when localStorage is unavailable or invalid
		}
	}, []);

	const isFilterMode = isSearching || statusFilter !== "ALL";
	const shouldAutoExpandForFilter =
		isSearching || statusFilter === "INACTIVE_OR_DRAFT";
	const filterKey = `${statusFilter}:${debouncedSearchQuery.trim().toLowerCase()}`;

	useEffect(() => {
		if (!isFilterMode) {
			setFilterOverrideState(null);
		}
	}, [isFilterMode]);

	const expandableVisibleIds = useMemo(
		() =>
			rootNodes
				.filter((node) => node.children.length > 0)
				.map((node) => node.category.serviceCategoryId),
		[rootNodes],
	);

	const expandableVisibleIdSet = useMemo(
		() => new Set(expandableVisibleIds),
		[expandableVisibleIds],
	);

	const isCategoryExpanded = useCallback(
		(categoryId: number): boolean => {
			if (!isFilterMode) {
				return persistedExpandedIds.has(categoryId);
			}
			if (filterOverrideState?.filterKey === filterKey) {
				const override = filterOverrideState.overrides.get(categoryId);
				if (override !== undefined) {
					return override;
				}
			}
			if (shouldAutoExpandForFilter) {
				return expandableVisibleIdSet.has(categoryId);
			}
			return persistedExpandedIds.has(categoryId);
		},
		[
			expandableVisibleIdSet,
			filterKey,
			filterOverrideState,
			isFilterMode,
			persistedExpandedIds,
			shouldAutoExpandForFilter,
		],
	);

	const setCategoryExpanded = useCallback(
		(categoryId: number, nextOpen: boolean) => {
			if (isFilterMode) {
				setFilterOverrideState((prev) => {
					const nextOverrides = new Map<number, boolean>(
						prev?.filterKey === filterKey ? prev.overrides : undefined,
					);
					nextOverrides.set(categoryId, nextOpen);
					return { filterKey, overrides: nextOverrides };
				});
				return;
			}

			setPersistedExpandedIds((prev) => {
				const next = new Set(prev);
				if (nextOpen) {
					next.add(categoryId);
				} else {
					next.delete(categoryId);
				}
				persistExpandedCategoryIds(next);
				return next;
			});
		},
		[filterKey, isFilterMode],
	);

	const expandCategory = useCallback(
		(categoryId: number) => {
			setPersistedExpandedIds((prev) => {
				const next = new Set(prev);
				next.add(categoryId);
				persistExpandedCategoryIds(next);
				return next;
			});

			if (isFilterMode) {
				setFilterOverrideState((prev) => {
					const nextOverrides = new Map<number, boolean>(
						prev?.filterKey === filterKey ? prev.overrides : undefined,
					);
					nextOverrides.set(categoryId, true);
					return { filterKey, overrides: nextOverrides };
				});
			}
		},
		[filterKey, isFilterMode],
	);

	const hasExpandableCategories = expandableVisibleIds.length > 0;
	const areAllVisibleExpanded =
		hasExpandableCategories &&
		expandableVisibleIds.every((id) => isCategoryExpanded(id));

	const toggleExpandAllVisible = useCallback(() => {
		if (!hasExpandableCategories) return;
		const nextOpen = !areAllVisibleExpanded;

		if (isFilterMode) {
			setFilterOverrideState((prev) => {
				const nextOverrides = new Map<number, boolean>(
					prev?.filterKey === filterKey ? prev.overrides : undefined,
				);
				for (const id of expandableVisibleIds) {
					nextOverrides.set(id, nextOpen);
				}
				return { filterKey, overrides: nextOverrides };
			});
			return;
		}

		setPersistedExpandedIds((prev) => {
			const next = new Set(prev);
			for (const id of expandableVisibleIds) {
				if (nextOpen) {
					next.add(id);
				} else {
					next.delete(id);
				}
			}
			persistExpandedCategoryIds(next);
			return next;
		});
	}, [
		areAllVisibleExpanded,
		expandableVisibleIds,
		filterKey,
		hasExpandableCategories,
		isFilterMode,
	]);

	return {
		hasExpandableCategories,
		areAllVisibleExpanded,
		isCategoryExpanded,
		setCategoryExpanded,
		expandCategory,
		toggleExpandAllVisible,
	};
}
