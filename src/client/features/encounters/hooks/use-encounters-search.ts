import { useNavigate, useSearch } from "@tanstack/react-router";
import { useCallback, useMemo } from "react";
import type {
	EncounterStatusDto,
	EncounterTypeDto,
} from "#/shared/schemas/encounters/encounter-enums.schema";
import type { EncountersRouteSearch } from "../models/encounters-route-search.model";
import {
	encountersRouteSearchSchema,
	pickEncountersApiSearchParams,
} from "../models/encounters-route-search.model";

function toggleArrayItem<T>(
	current: readonly T[] | undefined,
	item: T,
): T[] | undefined {
	const list = current ?? [];
	const exists = list.includes(item);
	const next = exists
		? list.filter((value) => value !== item)
		: [...list, item];
	return next.length > 0 ? next : undefined;
}

export function useEncountersSearch() {
	const navigate = useNavigate();
	const rawSearch = useSearch({ strict: false });

	const routeSearch = useMemo<EncountersRouteSearch>(() => {
		const parsed = encountersRouteSearchSchema.safeParse(rawSearch);
		return parsed.success ? parsed.data : encountersRouteSearchSchema.parse({});
	}, [rawSearch]);

	const apiSearch = useMemo(
		() => pickEncountersApiSearchParams(routeSearch),
		[routeSearch],
	);

	const updateSearch = useCallback(
		(
			patch: Partial<EncountersRouteSearch>,
			options?: { readonly replace?: boolean },
		) => {
			void navigate({
				to: "/encounters",
				search: (prev) => {
					const parsed = encountersRouteSearchSchema.safeParse(prev);
					const current = parsed.success
						? parsed.data
						: encountersRouteSearchSchema.parse({});
					return {
						...current,
						...patch,
					};
				},
				replace: options?.replace ?? true,
			});
		},
		[navigate],
	);

	const toggleStatusFilter = useCallback(
		(status: EncounterStatusDto) => {
			updateSearch({
				statuses: toggleArrayItem(routeSearch.statuses, status),
				closedTodayOnly: undefined,
				page: 1,
			});
		},
		[routeSearch.statuses, updateSearch],
	);

	const toggleSingleStatusOnly = useCallback(
		(status: EncounterStatusDto) => {
			const isSingleSelected =
				routeSearch.statuses?.length === 1 &&
				routeSearch.statuses[0] === status &&
				!routeSearch.closedTodayOnly;

			updateSearch({
				statuses: isSingleSelected ? undefined : [status],
				closedTodayOnly: undefined,
				page: 1,
			});
		},
		[routeSearch.closedTodayOnly, routeSearch.statuses, updateSearch],
	);

	const clearStatusFilter = useCallback(() => {
		updateSearch({
			statuses: undefined,
			page: 1,
		});
	}, [updateSearch]);

	const toggleEncounterTypeFilter = useCallback(
		(encounterType: EncounterTypeDto) => {
			updateSearch({
				encounterTypes: toggleArrayItem(
					routeSearch.encounterTypes,
					encounterType,
				),
				page: 1,
			});
		},
		[routeSearch.encounterTypes, updateSearch],
	);

	const clearEncounterTypeFilter = useCallback(() => {
		updateSearch({
			encounterTypes: undefined,
			page: 1,
		});
	}, [updateSearch]);

	const toggleVetFilter = useCallback(
		(veterinarianId: number) => {
			updateSearch({
				vetIds: toggleArrayItem(routeSearch.vetIds, veterinarianId),
				page: 1,
			});
		},
		[routeSearch.vetIds, updateSearch],
	);

	const clearVetFilter = useCallback(() => {
		updateSearch({
			vetIds: undefined,
			page: 1,
		});
	}, [updateSearch]);

	const toggleClosedTodayFilter = useCallback(() => {
		const nextClosedToday = routeSearch.closedTodayOnly ? undefined : true;
		updateSearch({
			closedTodayOnly: nextClosedToday,
			statuses: undefined,
			page: 1,
		});
	}, [routeSearch.closedTodayOnly, updateSearch]);

	const clearAllFilters = useCallback(() => {
		updateSearch({
			search: undefined,
			statuses: undefined,
			encounterTypes: undefined,
			vetIds: undefined,
			closedTodayOnly: undefined,
			page: 1,
		});
	}, [updateSearch]);

	const activePopoverFilterCount =
		(routeSearch.statuses?.length ?? 0) +
		(routeSearch.encounterTypes?.length ?? 0) +
		(routeSearch.vetIds?.length ?? 0) +
		(routeSearch.closedTodayOnly ? 1 : 0);

	const hasActiveFilters =
		Boolean(routeSearch.search?.trim()) || activePopoverFilterCount > 0;

	return {
		routeSearch,
		apiSearch,
		updateSearch,
		toggleStatusFilter,
		toggleSingleStatusOnly,
		clearStatusFilter,
		toggleEncounterTypeFilter,
		clearEncounterTypeFilter,
		toggleVetFilter,
		clearVetFilter,
		toggleClosedTodayFilter,
		clearAllFilters,
		activePopoverFilterCount,
		hasActiveFilters,
	};
}
