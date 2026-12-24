import type { EncounterListQueryInput } from "#/shared/schemas/encounters/encounter-inputs.schema";

export const encounterKeys = {
	all: ["encounters"] as const,
	summaries: () => [...encounterKeys.all, "summary"] as const,
	summary: () => [...encounterKeys.summaries(), "current"] as const,
	lists: () => [...encounterKeys.all, "list"] as const,
	list: (params: EncounterListQueryInput) =>
		[...encounterKeys.lists(), "table", params] as const,
	infiniteLists: () => [...encounterKeys.all, "infinite"] as const,
	infiniteList: (params: Omit<EncounterListQueryInput, "page">) =>
		[...encounterKeys.infiniteLists(), params] as const,
	documents: (encounterId: number) =>
		[...encounterKeys.all, "documents", encounterId] as const,
	details: () => [...encounterKeys.all, "detail"] as const,
	detail: (encounterId: number) =>
		[...encounterKeys.details(), encounterId] as const,
	petTargets: () => [...encounterKeys.all, "pet-target"] as const,
	petTarget: (petId: number, encounterCode?: string | null) =>
		[...encounterKeys.petTargets(), petId, encounterCode ?? null] as const,
	diagnosticCatalogs: () =>
		[...encounterKeys.all, "diagnostic-catalogs"] as const,
};
