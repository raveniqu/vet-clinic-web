import { useMemo } from "react";
import {
	useFormErrors,
	useFormValues,
} from "#/client/shared/hooks/use-multi-step-form";
import { useClinicServicesServiceEditFormContext } from "../contexts/clinic-services-service-edit-form.context";

const EDIT_TAB_DURATION_KEYS = [
	"defaultDurationMinutes",
	"preBufferMinutes",
	"postBufferMinutes",
	"requiresAppointment",
	"requiresVeterinarian",
	"isTaxable",
] as const;

export function useClinicServicesServiceEditTabDuration() {
	const {
		form,
		durationPresets,
		vatStatusHint,
		isAdvancedOpen,
		setIsAdvancedOpen,
		isFormDisabled,
		handleDurationPresetSelect,
		handleDurationChange,
		handlePreBufferChange,
		handlePostBufferChange,
		handleRequiresAppointmentChange,
		handleRequiresVeterinarianChange,
		handleIsTaxableChange,
	} = useClinicServicesServiceEditFormContext();

	const values = useFormValues(form, EDIT_TAB_DURATION_KEYS);
	const errors = useFormErrors(form, EDIT_TAB_DURATION_KEYS);

	const totalDurationPreview = useMemo(() => {
		const base = Number(values.defaultDurationMinutes || "0");
		const pre = Number(values.preBufferMinutes || "0");
		const post = Number(values.postBufferMinutes || "0");
		return base + pre + post;
	}, [
		values.defaultDurationMinutes,
		values.postBufferMinutes,
		values.preBufferMinutes,
	]);

	return {
		values,
		errors,
		durationPresets,
		totalDurationPreview,
		vatStatusHint,
		isAdvancedOpen,
		setIsAdvancedOpen,
		isFormDisabled,
		handleDurationPresetSelect,
		handleDurationChange,
		handlePreBufferChange,
		handlePostBufferChange,
		handleRequiresAppointmentChange,
		handleRequiresVeterinarianChange,
		handleIsTaxableChange,
	};
}
