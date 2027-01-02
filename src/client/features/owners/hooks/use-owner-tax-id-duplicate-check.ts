import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import { getOwnersQuery } from "#/client/caches/owners/queries/get-owners.query";
import { getOwnerDisplayName } from "#/client/shared/helpers/owner-display.helper";
import { useDebouncedValue } from "#/client/shared/hooks/use-debounced-value";
import { useOwnerFormContext } from "../contexts/owner-form.context";

export interface DuplicateOwnerMatch {
	readonly displayName: string;
	readonly ownerCode: string;
}

export function useOwnerTaxIdDuplicateCheck(
	taxId: string,
	enabled: boolean,
): DuplicateOwnerMatch | null {
	const { isOpen, isEdit, editingOwnerId } = useOwnerFormContext();
	const debouncedTaxId = useDebouncedValue(taxId.trim(), 400);

	const isTaxIdSearchEnabled =
		isOpen && enabled && /^[0-9]{13}$/.test(debouncedTaxId);

	const taxIdCheckQuery = useQuery({
		...getOwnersQuery({
			page: 1,
			limit: 5,
			search: debouncedTaxId,
			sort: "created_at:desc",
		}),
		enabled: isTaxIdSearchEnabled,
		staleTime: 10_000,
	});

	return useMemo(() => {
		if (!isTaxIdSearchEnabled || !taxIdCheckQuery.data) return null;
		const matched = taxIdCheckQuery.data.data.find((item) => {
			if (isEdit && item.ownerId === editingOwnerId) return false;
			if (!item.taxId) return false;
			if (item.taxId === debouncedTaxId) return true;
			// Handle INDIVIDUAL masked taxId (e.g. 106XXXXXX7296) matched via server HMAC-SHA256 blind index
			return (
				item.taxId.includes("X") &&
				item.taxId.slice(0, 3) === debouncedTaxId.slice(0, 3) &&
				item.taxId.slice(-4) === debouncedTaxId.slice(-4)
			);
		});
		if (!matched) return null;
		return {
			displayName: getOwnerDisplayName(matched),
			ownerCode: matched.ownerCode,
		};
	}, [
		isTaxIdSearchEnabled,
		taxIdCheckQuery.data,
		debouncedTaxId,
		isEdit,
		editingOwnerId,
	]);
}
