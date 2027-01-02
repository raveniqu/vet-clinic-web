import type { FormEvent } from "react";
import { useCallback } from "react";
import { useIsMobile } from "#/client/shared/shadcn/hooks/use-mobile";
import { useClinicServicesCreateFormContext } from "../contexts/clinic-services-create-form.context";

export function useClinicServicesHeaderActions() {
	const isMobile = useIsMobile();
	const {
		isOpen,
		presentation,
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
		isOpen: isOpen && (presentation === "sheet" || isMobile),
		handleOpenCreate,
		handleSheetOpenChange,
		handleFormSubmit,
	};
}
