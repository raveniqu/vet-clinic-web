import { useNavigate, useSearch } from "@tanstack/react-router";
import { useCallback } from "react";
import { useRouteModalSync } from "#/client/shared/hooks/use-route-modal-sync";
import { useOwnerFormContext } from "../contexts/owner-form.context";

export function useOwnersRouteFormSync() {
	const navigate = useNavigate({ from: "/owners/" });
	const { openAddNewForm, editOwnerId } = useSearch({
		from: "/_private/owners/",
		select: (search) => ({
			openAddNewForm: search.openAddNewForm,
			editOwnerId: search.editOwnerId,
		}),
	});
	const { isOpen, openCreate, openEdit, setIsOpen } = useOwnerFormContext();

	const clearUrlParams = useCallback(() => {
		void navigate({
			search: (prev) => ({
				...prev,
				openAddNewForm: undefined,
				editOwnerId: undefined,
			}),
			replace: true,
		});
	}, [navigate]);

	useRouteModalSync({
		openAddNewForm,
		editId: editOwnerId,
		isOpen,
		openCreate,
		openEdit,
		setIsOpen,
		clearUrlParams,
	});
}
