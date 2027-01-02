import { useStore } from "@tanstack/react-form";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { getAppointmentsBoardQuery } from "#/client/caches/appointments/queries/get-appointments-board.query";
import type { AppFormSelectOption } from "#/client/shared/components/app-form";
import { useAppForm } from "#/client/shared/components/app-form";
import { formatThaiTimeRange } from "#/client/shared/helpers/bangkok-time.helper";
import { formatPhoneNumber } from "#/client/shared/helpers/formatters";
import {
	formatTemperamentGuidance,
	formatTemperamentLabel,
	getPetTemperamentMeta,
} from "#/client/shared/helpers/pet-display.helper";
import { getAppointmentTypeLabel } from "#/client/shared/helpers/reception-display.helper";
import { resolveDefaultEncounterTypeFromAppointment } from "#/shared/helpers/encounter-appointment-type.helper";
import type { AppointmentPriorityLevelDto } from "#/shared/schemas/appointments/appointment-enums.schema";
import type { AppointmentItemDto } from "#/shared/schemas/appointments/appointment-responses.schema";
import { useEncountersOverlayContext } from "../contexts/encounters-overlay.context";
import {
	INITIAL_RECEIVE_FROM_QUEUE_FORM_VALUES,
	receiveFromQueueFormSchema,
} from "../models/encounters-forms.model";
import {
	ENCOUNTER_TYPE_LABEL_MAP,
	ENCOUNTER_TYPE_ORDER,
} from "../models/encounters-table.model";
import { useEncounterActions } from "./use-encounters";

const PRIORITY_SORT_ORDER: Record<AppointmentPriorityLevelDto, number> = {
	EMERGENCY: 0,
	URGENT: 1,
	NORMAL: 2,
};

export const RECEIVE_FROM_QUEUE_FORM_ID = "receive-from-appointment-form";

export interface ReceiveAppointmentItemPresentation {
	readonly appointmentId: number;
	readonly appointmentNumber: string;
	readonly appointmentTypeLabel: string;
	readonly petName: string;
	readonly speciesBreedLabel: string;
	readonly ownerName: string;
	readonly formattedOwnerPhone: string;
	readonly visitReasonLabel: string;
	readonly timeRangeLabel: string;
	readonly priorityLevel: AppointmentPriorityLevelDto;
	readonly isWalkIn: boolean;
	readonly isConfirmed: boolean;
	readonly safetyBadgeLabel: string | null;
	readonly hasSafetyRisk: boolean;
	readonly appointment: AppointmentItemDto;
}

export interface ReceiveBookedServiceItem {
	readonly id: number;
	readonly name: string;
	readonly durationMinutes: number;
}

export interface ReceiveSelectedAppointmentContext {
	readonly appointmentNumber: string;
	readonly appointmentTypeLabel: string;
	readonly petName: string;
	readonly speciesBreedLabel: string;
	readonly ageLabel: string;
	readonly ownerName: string;
	readonly formattedOwnerPhone: string;
	readonly isWalkIn: boolean;
	readonly bookedServices: readonly ReceiveBookedServiceItem[];
	readonly timeRangeLabel: string;
	readonly temperamentCautionLabel: string | null;
	readonly isTemperamentNegative: boolean;
}

export function useReceiveFromQueueSheet() {
	const navigate = useNavigate();
	const { receiveFromQueueOpen, setReceiveFromQueueOpen } =
		useEncountersOverlayContext();
	const { receiveEncounterFromAppointment, isReceivingFromAppointment } =
		useEncounterActions();

	const [submitError, setSubmitError] = useState<string | null>(null);

	const boardQuery = useQuery({
		...getAppointmentsBoardQuery(),
		enabled: receiveFromQueueOpen,
	});

	const waitingAppointments = useMemo<readonly AppointmentItemDto[]>(() => {
		const todayIso = boardQuery.data?.referenceTodayIso;
		const items = boardQuery.data?.appointments ?? [];
		return items
			.filter(
				(apt) =>
					apt.appointmentDate === todayIso &&
					(apt.bookingStatus === "PENDING_CONFIRMATION" ||
						apt.bookingStatus === "CONFIRMED"),
			)
			.sort((a, b) => {
				const prioDiff =
					PRIORITY_SORT_ORDER[a.priorityLevel] -
					PRIORITY_SORT_ORDER[b.priorityLevel];
				if (prioDiff !== 0) return prioDiff;
				return a.scheduledStartAt.localeCompare(b.scheduledStartAt);
			});
	}, [boardQuery.data?.appointments, boardQuery.data?.referenceTodayIso]);

	const waitingAppointmentItems = useMemo<
		readonly ReceiveAppointmentItemPresentation[]
	>(
		() =>
			waitingAppointments.map((apt) => {
				const temperamentMeta = getPetTemperamentMeta(apt.petTemperament);
				return {
					appointmentId: apt.appointmentId,
					appointmentNumber: apt.appointmentNumber,
					appointmentTypeLabel: getAppointmentTypeLabel(apt.appointmentType),
					petName: apt.petName,
					speciesBreedLabel: `${apt.speciesName} · ${apt.breedName}`,
					ownerName: apt.ownerName,
					formattedOwnerPhone: formatPhoneNumber(apt.ownerPhone) || "ไม่ระบุเบอร์",
					visitReasonLabel:
						apt.appointmentReason?.trim() || "ยังไม่ระบุอาการเบื้องต้น",
					timeRangeLabel: formatThaiTimeRange(
						apt.scheduledStartAt,
						apt.scheduledEndAt,
					),
					priorityLevel: apt.priorityLevel,
					isWalkIn: apt.source === "WALK_IN",
					isConfirmed: apt.bookingStatus === "CONFIRMED",
					safetyBadgeLabel: temperamentMeta.requiresCaution
						? formatTemperamentLabel(apt.petTemperament)
						: null,
					hasSafetyRisk: temperamentMeta.tone === "negative",
					appointment: apt,
				};
			}),
		[waitingAppointments],
	);

	const encounterTypeOptions = useMemo<readonly AppFormSelectOption[]>(
		() =>
			ENCOUNTER_TYPE_ORDER.map((type) => ({
				value: type,
				label: ENCOUNTER_TYPE_LABEL_MAP[type],
			})),
		[],
	);

	const actionRef = useRef({
		receiveEncounterFromAppointment,
		setReceiveFromQueueOpen,
		navigate,
	});
	actionRef.current = {
		receiveEncounterFromAppointment,
		setReceiveFromQueueOpen,
		navigate,
	};

	const form = useAppForm({
		defaultValues: INITIAL_RECEIVE_FROM_QUEUE_FORM_VALUES,
		validators: {
			onSubmit: receiveFromQueueFormSchema,
		},
		onSubmit: async ({ value }) => {
			setSubmitError(null);
			try {
				const result = await actionRef.current.receiveEncounterFromAppointment({
					appointmentId: Number(value.appointmentId),
					encounterType: value.encounterType,
					chiefComplaint: value.chiefComplaint.trim() || null,
				});
				actionRef.current.setReceiveFromQueueOpen(false);
				void actionRef.current.navigate({
					to: "/encounters/$encounterId",
					params: { encounterId: String(result.encounter.encounterId) },
				});
			} catch (error) {
				setSubmitError(
					error instanceof Error
						? error.message
						: "ไม่สามารถรับนัดหมายเข้าห้องตรวจได้",
				);
			}
		},
	});

	const selectedAppointmentIdStr = useStore(
		form.store,
		(state) => state.values.appointmentId,
	);
	const selectedAppointmentId =
		selectedAppointmentIdStr.length > 0
			? Number(selectedAppointmentIdStr)
			: null;

	const applyAppointmentSelection = useCallback(
		(apt: AppointmentItemDto) => {
			form.setFieldValue("appointmentId", String(apt.appointmentId));
			form.setFieldValue(
				"encounterType",
				resolveDefaultEncounterTypeFromAppointment({
					priorityLevel: apt.priorityLevel,
					appointmentType: apt.appointmentType,
				}),
			);
			form.setFieldValue("chiefComplaint", apt.appointmentReason ?? "");
			setSubmitError(null);
		},
		[form],
	);

	useEffect(() => {
		if (!receiveFromQueueOpen) {
			form.reset(INITIAL_RECEIVE_FROM_QUEUE_FORM_VALUES);
			setSubmitError(null);
			return;
		}

		if (waitingAppointments.length > 0 && waitingAppointments[0]) {
			const stillExists = waitingAppointments.some(
				(item) => item.appointmentId === selectedAppointmentId,
			);
			if (!stillExists) {
				applyAppointmentSelection(waitingAppointments[0]);
			}
		}
	}, [
		applyAppointmentSelection,
		form,
		receiveFromQueueOpen,
		selectedAppointmentId,
		waitingAppointments,
	]);

	const selectedAppointment = useMemo(
		() =>
			waitingAppointments.find(
				(apt) => apt.appointmentId === selectedAppointmentId,
			) ?? null,
		[selectedAppointmentId, waitingAppointments],
	);

	const selectedAppointmentContext =
		useMemo<ReceiveSelectedAppointmentContext | null>(() => {
			if (!selectedAppointment) return null;
			const temperamentMeta = getPetTemperamentMeta(
				selectedAppointment.petTemperament,
			);
			return {
				appointmentNumber: selectedAppointment.appointmentNumber,
				appointmentTypeLabel: getAppointmentTypeLabel(
					selectedAppointment.appointmentType,
				),
				petName: selectedAppointment.petName,
				speciesBreedLabel: `${selectedAppointment.speciesName} · ${selectedAppointment.breedName}`,
				ageLabel: selectedAppointment.petAgeLabel,
				ownerName: selectedAppointment.ownerName,
				formattedOwnerPhone:
					formatPhoneNumber(selectedAppointment.ownerPhone) || "ไม่ระบุเบอร์",
				isWalkIn: selectedAppointment.source === "WALK_IN",
				bookedServices: selectedAppointment.services.map((srv) => ({
					id: srv.serviceCatalogId,
					name: srv.serviceNameSnapshot,
					durationMinutes: srv.durationMinutes,
				})),
				timeRangeLabel: formatThaiTimeRange(
					selectedAppointment.scheduledStartAt,
					selectedAppointment.scheduledEndAt,
				),
				temperamentCautionLabel: temperamentMeta.requiresCaution
					? `${formatTemperamentLabel(selectedAppointment.petTemperament)} — ${formatTemperamentGuidance(selectedAppointment.petTemperament)}`
					: null,
				isTemperamentNegative: temperamentMeta.tone === "negative",
			};
		}, [selectedAppointment]);

	const goToAppointments = useCallback(() => {
		setReceiveFromQueueOpen(false);
		void navigate({
			to: "/appointments",
			search: { range: "day" },
		});
	}, [navigate, setReceiveFromQueueOpen]);

	const handleOpenChange = useCallback(
		(nextOpen: boolean) => {
			if (isReceivingFromAppointment && !nextOpen) return;
			setReceiveFromQueueOpen(nextOpen);
		},
		[isReceivingFromAppointment, setReceiveFromQueueOpen],
	);

	return {
		formId: RECEIVE_FROM_QUEUE_FORM_ID,
		form,
		open: receiveFromQueueOpen,
		onOpenChange: handleOpenChange,
		isLoading: boardQuery.isPending,
		isError: boardQuery.isError,
		waitingAppointments,
		waitingAppointmentItems,
		selectedAppointment,
		selectedAppointmentContext,
		selectedAppointmentId,
		selectAppointment: applyAppointmentSelection,
		encounterTypeOptions,
		submitError,
		isSubmitting: isReceivingFromAppointment,
		goToAppointments,
		refetch: () => void boardQuery.refetch(),
	};
}
