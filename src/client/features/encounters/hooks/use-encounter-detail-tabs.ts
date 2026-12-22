import { useNavigate, useParams, useSearch } from "@tanstack/react-router";
import { useCallback, useMemo } from "react";
import type { EncounterDetailTabDto } from "#/shared/schemas/encounters/encounter-enums.schema";
import { encounterDetailRouteSearchSchema } from "../models/encounters-route-search.model";

export function useEncounterDetailTabs() {
	const navigate = useNavigate();
	const params = useParams({ strict: false });
	const rawSearch = useSearch({ strict: false });

	const routeSearch = useMemo(() => {
		const parsed = encounterDetailRouteSearchSchema.safeParse(rawSearch);
		return parsed.success
			? parsed.data
			: encounterDetailRouteSearchSchema.parse({});
	}, [rawSearch]);

	const encounterIdParam =
		typeof params.encounterId === "string" ? params.encounterId : "";

	const setActiveTab = useCallback(
		(nextTab: EncounterDetailTabDto) => {
			if (!encounterIdParam) return;
			void navigate({
				to: "/encounters/$encounterId",
				params: { encounterId: encounterIdParam },
				search: (prev) => ({
					...(typeof prev === "object" && prev !== null ? prev : {}),
					tab: nextTab,
				}),
				replace: true,
			});
		},
		[encounterIdParam, navigate],
	);

	return {
		activeTab: routeSearch.tab,
		highlightId: routeSearch.highlightId ?? null,
		setActiveTab,
	};
}
