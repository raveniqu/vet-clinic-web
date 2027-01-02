import { useMemo } from "react";
import {
	useFormErrors,
	useFormValues,
} from "#/client/shared/hooks/use-multi-step-form";
import { useClinicServicesServiceEditFormContext } from "../contexts/clinic-services-service-edit-form.context";
import { SERVICE_CATALOG_STATUS_OPTIONS } from "../models/clinic-services.model";

const EDIT_TAB_INFO_KEYS = [
	"serviceName",
	"serviceCategoryId",
	"description",
	"status",
] as const;

export function useClinicServicesServiceEditTabInfo() {
	const {
		form,
		service,
		categoryOptions,
		statusOptions,
		isFormDisabled,
		handleServiceNameChange,
		handleCategoryChange,
		handleDescriptionChange,
		handleStatusChange,
	} = useClinicServicesServiceEditFormContext();

	const values = useFormValues(form, EDIT_TAB_INFO_KEYS);
	const errors = useFormErrors(form, EDIT_TAB_INFO_KEYS);

	const activeStatusDescription = useMemo(
		() =>
			SERVICE_CATALOG_STATUS_OPTIONS.find((opt) => opt.value === values.status)
				?.description ?? "",
		[values.status],
	);

	const isCategoryMoved =
		service !== null &&
		values.serviceCategoryId !== String(service.serviceCategoryId);

	return {
		values,
		errors,
		categoryOptions,
		statusOptions,
		activeStatusDescription,
		isCategoryMoved,
		isFormDisabled,
		handleServiceNameChange,
		handleCategoryChange,
		handleDescriptionChange,
		handleStatusChange,
	};
}
