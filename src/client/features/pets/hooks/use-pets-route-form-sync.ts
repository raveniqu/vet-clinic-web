import { useNavigate, useSearch } from "@tanstack/react-router";
import { useCallback } from "react";
import { useRouteModalSync } from "#/client/shared/hooks/use-route-modal-sync";
import { usePetFormContext } from "../contexts/pet-form.context";

export function usePetsRouteFormSync() {
	const navigate = useNavigate({ from: "/pets/" });
	const { openAddNewForm, editPetId } = useSearch({
		from: "/_private/pets/",
		select: (search) => ({
			openAddNewForm: search.openAddNewForm,
			editPetId: search.editPetId,
		}),
	});
	const { isOpen, openCreate, openEdit, setIsOpen } = usePetFormContext();

	const clearUrlParams = useCallback(() => {
		void navigate({
			search: (prev) => ({
				...prev,
				openAddNewForm: undefined,
				editPetId: undefined,
			}),
			replace: true,
		});
	}, [navigate]);

	useRouteModalSync({
		openAddNewForm,
		editId: editPetId,
		isOpen,
		openCreate,
		openEdit,
		setIsOpen,
		clearUrlParams,
	});
}
