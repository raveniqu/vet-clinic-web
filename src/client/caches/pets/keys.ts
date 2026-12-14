import type { PetsSearchParams } from "#/shared/schemas/pets/pet-inputs.schema";

export const petsKeys = {
	all: ["pets"] as const,
	lists: () => [...petsKeys.all, "list"] as const,
	list: (params: PetsSearchParams) =>
		[...petsKeys.lists(), "list", params] as const,
	infiniteList: (params: Omit<PetsSearchParams, "page">) =>
		[...petsKeys.lists(), "infinite", params] as const,
	statistics: () => [...petsKeys.all, "statistics"] as const,
	details: () => [...petsKeys.all, "detail"] as const,
	detail: (petId: number) => [...petsKeys.details(), petId] as const,
	weights: (petId: number) => [...petsKeys.detail(petId), "weights"] as const,
	vaccineBook: (petId: number) =>
		[...petsKeys.detail(petId), "vaccine-book"] as const,
	allergyRecords: (petId: number) =>
		[...petsKeys.detail(petId), "allergy-records"] as const,
	species: () => [...petsKeys.all, "species"] as const,
	breeds: (speciesId: number) =>
		[...petsKeys.species(), speciesId, "breeds"] as const,
};
