import type { OwnersSearchParams } from "#/shared/schemas/owners/owner-inputs.schema";

export const ownersKeys = {
	all: ["owners"] as const,
	lists: () => [...ownersKeys.all, "list"] as const,
	list: (params: OwnersSearchParams) =>
		[...ownersKeys.lists(), "list", params] as const,
	infiniteList: (params: Omit<OwnersSearchParams, "page">) =>
		[...ownersKeys.lists(), "infinite", params] as const,
	detail: (ownerId: number) => [...ownersKeys.all, "detail", ownerId] as const,
};
