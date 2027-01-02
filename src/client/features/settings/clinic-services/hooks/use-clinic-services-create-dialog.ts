import type { FormEvent } from "react";
import { useCallback, useMemo } from "react";
import { useFormField } from "#/client/shared/hooks/use-multi-step-form";
import { useIsMobile } from "#/client/shared/shadcn/hooks/use-mobile";
import { useClinicServicesBrowserContext } from "../contexts/clinic-services-browser.context";
import { useClinicServicesCreateFormContext } from "../contexts/clinic-services-create-form.context";
import { CREATE_CLINIC_SERVICE_STEPS } from "../models/clinic-services-create-form.model";

export function useClinicServicesCreateDialog() {
	const isMobile = useIsMobile();
	const { categories } = useClinicServicesBrowserContext();
	const {
		form,
		isOpen,
		presentation,
		currentStep,
		goToStep,
		handleDialogOpenChange,
		submitForm,
	} = useClinicServicesCreateFormContext();

	const selectedCategoryId = useFormField(form, "serviceCategoryId");
	const selectedCategoryName = useMemo(() => {
		if (!selectedCategoryId) return null;
		const matched = categories.find(
			(cat) => String(cat.serviceCategoryId) === selectedCategoryId,
		);
		return matched?.categoryName ?? null;
	}, [categories, selectedCategoryId]);

	const handleFormSubmit = useCallback(
		(event: FormEvent<HTMLFormElement>) => {
			event.preventDefault();
			event.stopPropagation();
			void submitForm();
		},
		[submitForm],
	);

	return {
		isDialogOpen: isOpen && presentation === "dialog" && !isMobile,
		selectedCategoryName,
		steps: CREATE_CLINIC_SERVICE_STEPS,
		currentStep,
		goToStep,
		handleDialogOpenChange,
		handleFormSubmit,
	};
}
