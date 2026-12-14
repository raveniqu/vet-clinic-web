import { infiniteQueryOptions, queryOptions } from "@tanstack/react-query";
import { listOwnersFn } from "#/server-functions/owners/list-owners.fn";
import type { OwnersSearchParams } from "#/shared/schemas/owners/owner-inputs.schema";
import { ownersKeys } from "../keys";

export function getOwnersQuery(params: OwnersSearchParams) {
	return queryOptions({
		queryKey: ownersKeys.list(params),
		queryFn: () => listOwnersFn({ data: params }),
	});
}

export function getOwnersInfiniteQuery(
	params: Omit<OwnersSearchParams, "page">,
) {
	return infiniteQueryOptions({
		queryKey: ownersKeys.infiniteList(params),
		initialPageParam: 1,
		queryFn: ({ pageParam }) =>
			listOwnersFn({
				data: {
					...params,
					page: pageParam,
				},
			}),
		getNextPageParam: (lastPage) =>
			lastPage.hasNext ? lastPage.page + 1 : undefined,
	});
}
