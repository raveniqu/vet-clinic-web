import { useCallback, useMemo, useState } from "react";
import { useAppointmentNewBookingContext } from "#/client/features/appointments/contexts/appointment/appointment-new-booking.context";
import { useAppointmentNewSheetContext } from "#/client/features/appointments/contexts/appointment/appointment-new-sheet.context";
import { getAppointmentTypeVisualMeta } from "#/client/features/appointments/helpers/appointment/appointment-display.helper";
import {
	FREQUENT_APPOINTMENT_TYPES,
	getParentCategoryIdForAppointmentType,
	OTHER_APPOINTMENT_TYPES,
} from "#/client/features/appointments/helpers/appointment/appointment-service-matching.helper";
import { useFormField } from "#/client/shared/hooks/use-multi-step-form";
import type { AppointmentTypeDto } from "#/shared/schemas/appointments/appointment-enums.schema";

export function useAppointmentNewAppointmentType() {
	const { open } = useAppointmentNewSheetContext();
	const {
		form,
		setFieldValue,
		serviceCategories,
		setSelectedCategoryId,
		clearFieldError,
	} = useAppointmentNewBookingContext();

	const currentType = useFormField(form, "appointmentType");
	const [showOtherTypes, setShowOtherTypes] = useState(false);

	const frequentTypeOptions = useMemo(
		() =>
			FREQUENT_APPOINTMENT_TYPES.map((type) => ({
				type,
				...getAppointmentTypeVisualMeta(type),
			})),
		[],
	);

	const otherTypeOptions = useMemo(
		() =>
			OTHER_APPOINTMENT_TYPES.map((type) => ({
				type,
				...getAppointmentTypeVisualMeta(type),
			})),
		[],
	);

	const isOtherTypeSelected = OTHER_APPOINTMENT_TYPES.includes(currentType);
	const isExpanded = showOtherTypes || isOtherTypeSelected;

	const visibleTypeOptions = useMemo(
		() =>
			isExpanded
				? [...frequentTypeOptions, ...otherTypeOptions]
				: frequentTypeOptions,
		[frequentTypeOptions, isExpanded, otherTypeOptions],
	);

	const handleSelectType = useCallback(
		(nextType: AppointmentTypeDto) => {
			clearFieldError("selectedServiceIds");
			setFieldValue("appointmentType", nextType);
			if (serviceCategories.length > 0) {
				setSelectedCategoryId(
					getParentCategoryIdForAppointmentType(nextType, serviceCategories),
				);
			}
		},
		[clearFieldError, serviceCategories, setFieldValue, setSelectedCategoryId],
	);

	const toggleOtherTypes = useCallback(() => {
		setShowOtherTypes((prev) => !prev);
	}, []);

	return {
		hasDraft: open,
		currentType,
		visibleTypeOptions,
		otherTypesCount: otherTypeOptions.length,
		showOtherTypes: isExpanded,
		toggleOtherTypes,
		handleSelectType,
	};
}
