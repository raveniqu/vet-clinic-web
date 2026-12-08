import { useQuery } from "@tanstack/react-query";
import { useCallback, useMemo } from "react";
import { getOwnerByIdQuery } from "#/client/caches/owners/queries/get-owner-by-id.query";
import { getOwnerDisplayName } from "#/client/features/owners/models/owners-table.model";
import { usePetsSearch } from "./use-pets-search";

export function usePetsOwnerFilter() {
	const { apiSearch, updateSearch } = usePetsSearch();
	const ownerId = apiSearch.ownerId;

	const ownerQuery = useQuery({
		...getOwnerByIdQuery(ownerId ?? 0),
		enabled: Boolean(ownerId && ownerId > 0),
	});

	const ownerLabel = useMemo(() => {
		if (!ownerId) return "";
		if (ownerQuery.data) {
			return `${getOwnerDisplayName(ownerQuery.data)} (${ownerQuery.data.ownerCode})`;
		}
		return `เจ้าของรหัส #${ownerId}`;
	}, [ownerId, ownerQuery.data]);

	const clearOwnerFilter = useCallback(() => {
		updateSearch({ ownerId: undefined, page: 1 });
	}, [updateSearch]);

	return {
		ownerId,
		ownerLabel,
		clearOwnerFilter,
	};
}
