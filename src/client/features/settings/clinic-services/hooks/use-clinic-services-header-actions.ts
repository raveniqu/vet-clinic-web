import type { FormEvent } from "react";
import { useCallback } from "react";
import { useClinicServicesCreateFormContext } from "../contexts/clinic-services-create-form.context";

export function useClinicServicesHeaderActions() {
	const {
		isOpen,
		isCreateCategoryMode,
		openCreateSheet,
		handleSheetOpenChange,
		submitForm,
	} = useClinicServicesCreateFormContext();

	const handleOpenCreate = useCallback(() => {
		openCreateSheet();
	}, [openCreateSheet]);

	const handleFormSubmit = useCallback(
		(event: FormEvent<HTMLFormElement>) => {
			event.preventDefault();
			event.stopPropagation();
			void submitForm();
		},
		[submitForm],
	);

	return {
		isOpen,
		isCreateCategoryMode,
		handleOpenCreate,
		handleSheetOpenChange,
		handleFormSubmit,
	};
}
