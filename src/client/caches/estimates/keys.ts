import type { EstimateListQueryInput } from "#/shared/schemas/estimates/estimate-inputs.schema";

export const estimateKeys = {
	all: ["estimates"] as const,
	lists: () => [...estimateKeys.all, "list"] as const,
	list: (params: EstimateListQueryInput) =>
		[...estimateKeys.lists(), params] as const,
	byEncounters: () => [...estimateKeys.all, "encounter"] as const,
	byEncounter: (encounterId: number) =>
		[...estimateKeys.byEncounters(), encounterId] as const,
	details: () => [...estimateKeys.all, "detail"] as const,
	detail: (costEstimateId: number) =>
		[...estimateKeys.details(), costEstimateId] as const,
};
