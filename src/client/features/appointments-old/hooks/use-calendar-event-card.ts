import type { PointerEvent } from "react";
import { useCallback, useMemo } from "react";
import { useAppointmentsOverlaysContext } from "#/client/features/appointments-old/contexts/appointments-overlays.context";
import { useAppointmentsWorkspaceContext } from "#/client/features/appointments-old/contexts/appointments-workspace.context";
import { useCalendarDndContext } from "#/client/features/appointments-old/contexts/calendar-dnd.context";
import { useCalendarEventContext } from "#/client/features/appointments-old/contexts/calendar-event.context";
import {
	getAllowedAppointmentActions,
	getAppointmentTypeLabel,
	getBookingStatusMeta,
	getConfirmationStatusMeta,
} from "#/client/features/appointments-old/models/appointment-transitions.helpers";
import { APPOINTMENT_TYPE_VISUAL_MAP } from "#/client/features/appointments-old/models/appointments.model";
import {
	CALENDAR_PX_PER_MINUTE,
	CALENDAR_START_MINUTE,
	formatThaiTimeRangeFromIsos,
} from "#/client/features/appointments-old/models/appointments-calendar.helpers";
import { useIsMobile } from "#/client/shared/shadcn/hooks/use-mobile";

export function useCalendarEventCard() {
	const isMobile = useIsMobile();
	const eventCtx = useCalendarEventContext();
	const { appointment, layoutMode } = eventCtx;
	const { getVetShortName } = useAppointmentsWorkspaceContext();
	const { openDetailSheet } = useAppointmentsOverlaysContext();
	const { activeDrag, suppressNextClickRef, startPointerDrag } =
		useCalendarDndContext();

	const typeMeta = APPOINTMENT_TYPE_VISUAL_MAP[appointment.appointmentType];
	const bookingMeta = getBookingStatusMeta(appointment.bookingStatus);
	const confirmationMeta = getConfirmationStatusMeta(
		appointment.confirmationStatus,
	);
	const permissions = useMemo(
		() => getAllowedAppointmentActions(appointment),
		[appointment],
	);

	const timeRangeLabel = useMemo(
		() =>
			formatThaiTimeRangeFromIsos(
				appointment.scheduledStartAt,
				appointment.scheduledEndAt,
			),
		[appointment.scheduledEndAt, appointment.scheduledStartAt],
	);

	const isBeingDragged =
		activeDrag?.appointment.appointmentId === appointment.appointmentId;

	const geometryStyle = useMemo(() => {
		if (layoutMode !== "day" && layoutMode !== "week") return undefined;
		const startMinute = eventCtx.startMinute ?? CALENDAR_START_MINUTE;
		const endMinute = eventCtx.endMinute ?? startMinute + 30;
		const colIndex = eventCtx.columnIndex ?? 0;
		const colCount = Math.max(1, eventCtx.columnCount ?? 1);

		const top = (startMinute - CALENDAR_START_MINUTE) * CALENDAR_PX_PER_MINUTE;
		const height = Math.max(
			28,
			(endMinute - startMinute) * CALENDAR_PX_PER_MINUTE - 2,
		);
		const widthPercent = 100 / colCount;
		const leftPercent = colIndex * widthPercent;

		return {
			top: `${top}px`,
			height: `${height}px`,
			left: `calc(${leftPercent}% + 2px)`,
			width: `calc(${widthPercent}% - 4px)`,
		};
	}, [
		eventCtx.columnCount,
		eventCtx.columnIndex,
		eventCtx.endMinute,
		eventCtx.startMinute,
		layoutMode,
	]);

	const durationMinutes =
		(eventCtx.endMinute ?? 30) - (eventCtx.startMinute ?? 0);
	const isSub30Min =
		(layoutMode === "day" || layoutMode === "week") && durationMinutes < 30;
	const isCompactHeight =
		(layoutMode === "day" || layoutMode === "week") && durationMinutes <= 30;
	const isNarrowOverlap =
		layoutMode === "day" && (eventCtx.columnCount ?? 1) > 1;
	const canDrag = permissions.canDrag && !isMobile;

	const handlePointerDown = useCallback(
		(event: PointerEvent<HTMLButtonElement>) => {
			if (!canDrag || event.pointerType === "touch" || !eventCtx.columnId) {
				return;
			}
			if (event.button !== 0) return;
			const columnEl = event.currentTarget.parentElement;
			if (!columnEl) return;
			startPointerDrag({
				appointment,
				originColumnId: eventCtx.columnId,
				clientX: event.clientX,
				clientY: event.clientY,
				columnRectTop: columnEl.getBoundingClientRect().top,
			});
		},
		[appointment, canDrag, eventCtx.columnId, startPointerDrag],
	);

	const handleClick = useCallback(() => {
		if (suppressNextClickRef.current) return;
		openDetailSheet(appointment.appointmentId);
	}, [appointment.appointmentId, openDetailSheet, suppressNextClickRef]);

	return {
		appointment,
		layoutMode,
		typeMeta,
		appointmentTypeLabel: getAppointmentTypeLabel(appointment.appointmentType),
		bookingMeta,
		confirmationMeta,
		vetShortName: getVetShortName(appointment.veterinarianId),
		showVetName: Boolean(eventCtx.showVetName),
		timeRangeLabel,
		canDrag,
		dragDisabledReason: permissions.dragDisabledReason,
		isBeingDragged,
		isSub30Min,
		isCompactHeight,
		isNarrowOverlap,
		geometryStyle,
		handlePointerDown,
		handleClick,
	};
}
