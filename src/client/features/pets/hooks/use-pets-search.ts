import { useNavigate, useSearch } from "@tanstack/react-router";
import { useCallback, useMemo } from "react";
import type { PetsRouteSearch } from "../models/pets-route-search.model";
import {
	petsRouteSearchSchema,
	pickPetsApiSearchParams,
} from "../models/pets-route-search.model";

export function usePetsSearch() {
	const navigate = useNavigate();
	const rawSearch = useSearch({ strict: false });

	const routeSearch = useMemo<PetsRouteSearch>(() => {
		const parsed = petsRouteSearchSchema.safeParse(rawSearch);
		return parsed.success ? parsed.data : petsRouteSearchSchema.parse({});
	}, [rawSearch]);

	const { page, limit, search, ownerId, sort } = routeSearch;

	const apiSearch = useMemo(
		() => pickPetsApiSearchParams({ page, limit, search, ownerId, sort }),
		[page, limit, search, ownerId, sort],
	);

	const updateSearch = useCallback(
		(patch: Partial<PetsRouteSearch>, options?: { replace?: boolean }) => {
			void navigate({
				to: "/pets",
				search: (prev) => {
					const currentParsed = petsRouteSearchSchema.safeParse(prev);
					const current = currentParsed.success
						? currentParsed.data
						: petsRouteSearchSchema.parse({});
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

	const resetFilters = useCallback(() => {
		updateSearch({
			search: undefined,
			ownerId: undefined,
			sort: "id:desc",
			page: 1,
		});
	}, [updateSearch]);

	return {
		routeSearch,
		apiSearch,
		updateSearch,
		resetFilters,
	};
}
