import { useNavigate, useParams, useSearch } from "@tanstack/react-router";
import { useCallback, useMemo } from "react";
import type { EncounterDetailTabDto } from "#/shared/schemas/encounters/encounter-enums.schema";
import type {
	EncounterDocumentsSectionDto,
	EncounterSafetySectionDto,
} from "../models/encounters-route-search.model";
import { encounterDetailRouteSearchSchema } from "../models/encounters-route-search.model";

export interface UseEncounterDetailTabsDefaults {
	readonly defaultSafetySection: EncounterSafetySectionDto;
	readonly defaultDocumentsSection: EncounterDocumentsSectionDto;
}

export function useEncounterDetailTabs({
	defaultSafetySection,
	defaultDocumentsSection,
}: UseEncounterDetailTabsDefaults) {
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
			nextDocumentsSection?: EncounterDocumentsSectionDto,
		) => {
			if (!encounterIdParam) return;
			void navigate({
				to: "/encounters/$encounterId",
				params: { encounterId: encounterIdParam },
				search: (prev) => {
					const base = typeof prev === "object" && prev !== null ? prev : {};
					const typedBase = base as {
						section?: EncounterSafetySectionDto;
						docSection?: EncounterDocumentsSectionDto;
					};
					return {
						...base,
						tab: nextTab,
						section:
							nextSafetySection ??
							(nextTab === "safety-vaccines" ? typedBase.section : undefined),
						docSection:
							nextDocumentsSection ??
							(nextTab === "documents-amendments"
								? typedBase.docSection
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
					docSection: undefined,
				}),
				replace: true,
			});
		},
		[encounterIdParam, navigate],
	);

	const setDocumentsSection = useCallback(
		(nextDocSection: EncounterDocumentsSectionDto) => {
			if (!encounterIdParam) return;
			void navigate({
				to: "/encounters/$encounterId",
				params: { encounterId: encounterIdParam },
				search: (prev) => ({
					...(typeof prev === "object" && prev !== null ? prev : {}),
					tab: "documents-amendments",
					section: undefined,
					docSection: nextDocSection,
				}),
				replace: true,
			});
		},
		[encounterIdParam, navigate],
	);

	return {
		activeTab: routeSearch.tab,
		activeSafetySection: routeSearch.section ?? defaultSafetySection,
		activeDocumentsSection: routeSearch.docSection ?? defaultDocumentsSection,
		highlightId: routeSearch.highlightId ?? null,
		setActiveTab,
		setSafetySection,
		setDocumentsSection,
	};
}
