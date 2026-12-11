import type { LucideIcon } from "lucide-react";
import {
	CalendarCheck2,
	ClipboardList,
	FlaskConical,
	HeartPulse,
	Pill,
	Scissors,
	Sparkles,
	Stethoscope,
	Syringe,
} from "lucide-react";
import type { ChangeEvent } from "react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useAppointmentsOverlaysContext } from "#/client/features/appointments-old/contexts/appointments-overlays.context";
import { getAppointmentTypeLabel } from "#/client/features/appointments-old/models/appointment-transitions.helpers";
import {
	APPOINTMENT_TYPE_VISUAL_MAP,
	FREQUENT_APPOINTMENT_TYPES,
	OTHER_APPOINTMENT_TYPES,
} from "#/client/features/appointments-old/models/appointments.model";
import type { AppointmentTypeDto } from "#/shared/schemas/appointments-old.schema";

export interface AppointmentTypeOptionItem {
	readonly id: string;
	readonly value: AppointmentTypeDto;
	readonly label: string;
	readonly badgeDotClass: string;
	readonly icon: LucideIcon;
	readonly isSelected: boolean;
}

const APPOINTMENT_TYPE_ICON_MAP: Readonly<
	Record<AppointmentTypeDto, LucideIcon>
> = {
	CONSULTATION: Stethoscope,
	VACCINATION: Syringe,
	HEALTH_CHECK: HeartPulse,
	FOLLOW_UP: CalendarCheck2,
	MEDICAL_TREATMENT: Pill,
	SURGERY: Scissors,
	DENTAL: Sparkles,
	DIAGNOSTIC: FlaskConical,
	OTHER: ClipboardList,
};

function isValidAppointmentType(value: unknown): value is AppointmentTypeDto {
	return typeof value === "string" && value in APPOINTMENT_TYPE_ICON_MAP;
}

export function useBookingAppointmentType() {
	const { bookingDraft, setBookingAppointmentType } =
		useAppointmentsOverlaysContext();

	const currentType: AppointmentTypeDto =
		bookingDraft?.appointmentType ?? "CONSULTATION";

	const isOtherSelected = OTHER_APPOINTMENT_TYPES.includes(currentType);

	const [isOtherMode, setIsOtherMode] = useState(isOtherSelected);
	const [isOtherPopoverOpen, setIsOtherPopoverOpen] = useState(false);
	const [otherSearchQuery, setOtherSearchQuery] = useState("");

	useEffect(() => {
		if (isOtherSelected) {
			setIsOtherMode(true);
		}
	}, [isOtherSelected]);

	useEffect(() => {
		if (!isOtherPopoverOpen) {
			setOtherSearchQuery("");
		}
	}, [isOtherPopoverOpen]);

	const frequentOptions = useMemo<readonly AppointmentTypeOptionItem[]>(
		() =>
			FREQUENT_APPOINTMENT_TYPES.map((value) => ({
				id: `booking-appt-type-${value.toLowerCase()}`,
				value,
				label: getAppointmentTypeLabel(value),
				badgeDotClass: APPOINTMENT_TYPE_VISUAL_MAP[value].badgeDotClass,
				icon: APPOINTMENT_TYPE_ICON_MAP[value],
				isSelected: currentType === value,
			})),
		[currentType],
	);

	const allOtherOptions = useMemo<readonly AppointmentTypeOptionItem[]>(
		() =>
			OTHER_APPOINTMENT_TYPES.map((value) => ({
				id: `booking-appt-type-${value.toLowerCase()}`,
				value,
				label: getAppointmentTypeLabel(value),
				badgeDotClass: APPOINTMENT_TYPE_VISUAL_MAP[value].badgeDotClass,
				icon: APPOINTMENT_TYPE_ICON_MAP[value],
				isSelected: currentType === value,
			})),
		[currentType],
	);

	const filteredOtherOptions = useMemo<
		readonly AppointmentTypeOptionItem[]
	>(() => {
		const trimmed = otherSearchQuery.trim().toLowerCase();
		if (!trimmed) return allOtherOptions;
		return allOtherOptions.filter(
			(opt) =>
				opt.label.toLowerCase().includes(trimmed) ||
				opt.value.toLowerCase().includes(trimmed),
		);
	}, [allOtherOptions, otherSearchQuery]);

	const currentVisual = APPOINTMENT_TYPE_VISUAL_MAP[currentType];
	const currentIcon = APPOINTMENT_TYPE_ICON_MAP[currentType];
	const selectedOtherLabel = isOtherSelected ? currentVisual.label : null;

	const handleRadioTypeChange = useCallback(
		(value: unknown) => {
			if (!isValidAppointmentType(value)) return;
			setBookingAppointmentType(value);
			if (!OTHER_APPOINTMENT_TYPES.includes(value)) {
				setIsOtherMode(false);
				setIsOtherPopoverOpen(false);
			}
		},
		[setBookingAppointmentType],
	);

	const enterOtherMode = useCallback(() => {
		setIsOtherMode(true);
		setIsOtherPopoverOpen(true);
	}, []);

	const leaveOtherMode = useCallback(() => {
		setIsOtherMode(false);
		setIsOtherPopoverOpen(false);
		if (OTHER_APPOINTMENT_TYPES.includes(currentType)) {
			setBookingAppointmentType("CONSULTATION");
		}
	}, [currentType, setBookingAppointmentType]);

	const selectOtherAppointmentType = useCallback(
		(value: AppointmentTypeDto) => {
			setBookingAppointmentType(value);
			setIsOtherMode(true);
			setIsOtherPopoverOpen(false);
		},
		[setBookingAppointmentType],
	);

	const handleOtherSearchChange = useCallback(
		(event: ChangeEvent<HTMLInputElement>) => {
			setOtherSearchQuery(event.target.value);
		},
		[],
	);

	return {
		hasDraft: bookingDraft !== null,
		currentType,
		currentVisual,
		currentIcon,
		frequentOptions,
		filteredOtherOptions,
		isOtherSelected,
		isOtherMode,
		isOtherPopoverOpen,
		setIsOtherPopoverOpen,
		otherSearchQuery,
		handleOtherSearchChange,
		selectedOtherLabel,
		handleRadioTypeChange,
		enterOtherMode,
		leaveOtherMode,
		selectOtherAppointmentType,
	};
}
