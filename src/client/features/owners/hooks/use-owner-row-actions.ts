import { useCallback, useMemo } from "react";
import { getOwnerDisplayName } from "#/client/shared/helpers/owner-display.helper";
import { useOwnerDeleteContext } from "../contexts/owner-delete.context";
import { useOwnerFormContext } from "../contexts/owner-form.context";
import { useOwnerRow } from "../contexts/owner-row.context";

/** Component hook encapsulating row-level navigation, edit, and delete actions. */
export function useOwnerRowActions() {
	const owner = useOwnerRow();
	const { openEdit } = useOwnerFormContext();
	const { requestDelete } = useOwnerDeleteContext();

	const displayName = useMemo(() => getOwnerDisplayName(owner), [owner]);
	const ownerIdParam = owner.ownerId.toString();

	const handleEdit = useCallback(() => {
		openEdit(owner.ownerId);
	}, [openEdit, owner.ownerId]);

	const handleDelete = useCallback(() => {
		requestDelete({
			ownerId: owner.ownerId,
			displayName,
			ownerCode: owner.ownerCode,
		});
	}, [displayName, owner.ownerCode, owner.ownerId, requestDelete]);

	return {
		owner,
		ownerIdParam,
		displayName,
		handleEdit,
		handleDelete,
	};
}
