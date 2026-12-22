import { useNavigate, useParams, useSearch } from "@tanstack/react-router";
import { useCallback, useMemo } from "react";
import type { EncounterDetailTabDto } from "#/shared/schemas/encounters/encounter-enums.schema";
import type { EncounterSafetySectionDto } from "../models/encounters-route-search.model";
import { encounterDetailRouteSearchSchema } from "../models/encounters-route-search.model";

export function useEncounterDetailTabs(
	defaultSafetySection: EncounterSafetySectionDto,
) {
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
		(
			nextTab: EncounterDetailTabDto,
			nextSafetySection?: EncounterSafetySectionDto,
		) => {
			if (!encounterIdParam) return;
			void navigate({
				to: "/encounters/$encounterId",
				params: { encounterId: encounterIdParam },
				search: (prev) => {
					const base = typeof prev === "object" && prev !== null ? prev : {};
					return {
						...base,
						tab: nextTab,
						section:
							nextSafetySection ??
							(nextTab === "safety-vaccines"
								? (base as { section?: EncounterSafetySectionDto }).section
								: undefined),
					};
				},
				replace: true,
			});
		},
		[encounterIdParam, navigate],
	);

	const setSafetySection = useCallback(
		(nextSection: EncounterSafetySectionDto) => {
			if (!encounterIdParam) return;
			void navigate({
				to: "/encounters/$encounterId",
				params: { encounterId: encounterIdParam },
				search: (prev) => ({
					...(typeof prev === "object" && prev !== null ? prev : {}),
					tab: "safety-vaccines",
					section: nextSection,
				}),
				replace: true,
			});
		},
		[encounterIdParam, navigate],
	);

	return {
		activeTab: routeSearch.tab,
		activeSafetySection: routeSearch.section ?? defaultSafetySection,
		highlightId: routeSearch.highlightId ?? null,
		setActiveTab,
		setSafetySection,
	};
}
