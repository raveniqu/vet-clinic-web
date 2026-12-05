import { useCallback, useMemo } from "react";
import { useAppointmentsOverlaysContext } from "#/client/features/appointments/contexts/appointments-overlays.context";
import { getAppointmentTypeLabel } from "#/client/features/appointments/models/appointment-transitions.helpers";
import {
	APPOINTMENT_TYPE_VISUAL_MAP,
	FREQUENT_APPOINTMENT_TYPES,
	OTHER_APPOINTMENT_TYPES,
} from "#/client/features/appointments/models/appointments.model";
import type { AppointmentTypeDto } from "#/shared/schemas/appointments.schema";

export interface AppointmentTypeOptionItem {
	readonly value: AppointmentTypeDto;
	readonly label: string;
	readonly badgeDotClass: string;
	readonly isSelected: boolean;
}

export function useBookingAppointmentType() {
	const { bookingDraft, setBookingAppointmentType } =
		useAppointmentsOverlaysContext();

	const currentType: AppointmentTypeDto =
		bookingDraft?.appointmentType ?? "CONSULTATION";

	const frequentOptions = useMemo<readonly AppointmentTypeOptionItem[]>(
		() =>
			FREQUENT_APPOINTMENT_TYPES.map((value) => ({
				value,
				label: getAppointmentTypeLabel(value),
				badgeDotClass: APPOINTMENT_TYPE_VISUAL_MAP[value].badgeDotClass,
				isSelected: currentType === value,
			})),
		[currentType],
	);

	const otherOptions = useMemo<readonly AppointmentTypeOptionItem[]>(
		() =>
			OTHER_APPOINTMENT_TYPES.map((value) => ({
				value,
				label: getAppointmentTypeLabel(value),
				badgeDotClass: APPOINTMENT_TYPE_VISUAL_MAP[value].badgeDotClass,
				isSelected: currentType === value,
			})),
		[currentType],
	);

	const isOtherSelected = OTHER_APPOINTMENT_TYPES.includes(currentType);
	const currentVisual = APPOINTMENT_TYPE_VISUAL_MAP[currentType];
	const selectedOtherLabel = isOtherSelected ? currentVisual.label : null;

	const selectAppointmentType = useCallback(
		(nextType: AppointmentTypeDto) => {
			setBookingAppointmentType(nextType);
		},
		[setBookingAppointmentType],
	);

	const handleFrequentGroupChange = useCallback(
		(values: string[]) => {
			const next = values[0] as AppointmentTypeDto | undefined;
			if (!next) return;
			setBookingAppointmentType(next);
		},
		[setBookingAppointmentType],
	);

	const handleOtherSelectChange = useCallback(
		(value: string | null) => {
			if (!value) return;
			setBookingAppointmentType(value as AppointmentTypeDto);
		},
		[setBookingAppointmentType],
	);

	return {
		hasDraft: bookingDraft !== null,
		currentType,
		currentVisual,
		frequentOptions,
		otherOptions,
		isOtherSelected,
		selectedOtherLabel,
		selectAppointmentType,
		handleFrequentGroupChange,
		handleOtherSelectChange,
	};
}
