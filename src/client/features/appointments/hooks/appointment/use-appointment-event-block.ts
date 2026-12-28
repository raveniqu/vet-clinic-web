import type { PointerEvent as ReactPointerEvent } from "react";
import { useCallback, useMemo } from "react";
import { useAppointmentDndContext } from "#/client/features/appointments/contexts/appointment/appointment-dnd.context";
import { useAppointmentEventContext } from "#/client/features/appointments/contexts/appointment/appointment-event.context";
import { useAppointmentOverlayContext } from "#/client/features/appointments/contexts/appointment/appointment-overlay.context";
import {
	CALENDAR_PX_PER_MINUTE,
	formatThaiTimeRangeFromIsos,
} from "#/client/features/appointments/helpers/appointment/appointment-calendar.helper";
import {
	BOOKING_STATUS_META_MAP,
	getAllowedAppointmentActions,
	getAppointmentTypeVisualMeta,
} from "#/client/features/appointments/helpers/appointment/appointment-display.helper";
import { useAppointmentsBoardData } from "#/client/features/appointments/hooks/appointment/use-appointments";

export function useAppointmentEventBlock() {
	const eventCtx = useAppointmentEventContext();
	const { appointment, layoutMode } = eventCtx;
	const { getVetShortName, calendarBounds } = useAppointmentsBoardData();
	const { openAppointmentDetail } = useAppointmentOverlayContext();
	const { activeDrag, startPointerDrag, consumeSuppressedClick } =
		useAppointmentDndContext();

	const typeMeta = getAppointmentTypeVisualMeta(appointment.appointmentType);
	const bookingMeta = BOOKING_STATUS_META_MAP[appointment.bookingStatus];
	const allowedActions = getAllowedAppointmentActions(appointment);
	const isGridCard = layoutMode === "day" || layoutMode === "week";
	const canDrag = isGridCard && allowedActions.canDrag;
	const isBeingDragged =
		isGridCard &&
		activeDrag?.appointment.appointmentId === appointment.appointmentId;

	const timeRangeLabel = useMemo(
		() =>
			formatThaiTimeRangeFromIsos(
				appointment.scheduledStartAt,
				appointment.scheduledEndAt,
			),
		[appointment.scheduledEndAt, appointment.scheduledStartAt],
	);

	const geometryStyle = useMemo(() => {
		if (layoutMode !== "day" && layoutMode !== "week") return undefined;
		const top =
			(eventCtx.startMinute - calendarBounds.startMinute) *
			CALENDAR_PX_PER_MINUTE;
		const height = Math.max(
			28,
			(eventCtx.endMinute - eventCtx.startMinute) * CALENDAR_PX_PER_MINUTE - 2,
		);
		const colCount = Math.max(1, eventCtx.columnCount);
		const widthPercent = 100 / colCount;
		const leftPercent = eventCtx.columnIndex * widthPercent;

		return {
			top: `${top}px`,
			height: `${height}px`,
			left: `calc(${leftPercent}% + 2px)`,
			width: `calc(${widthPercent}% - 4px)`,
		};
	}, [
		calendarBounds.startMinute,
		eventCtx.columnCount,
		eventCtx.columnIndex,
		eventCtx.endMinute,
		eventCtx.startMinute,
		layoutMode,
	]);

	const durationMinutes = eventCtx.endMinute - eventCtx.startMinute;
	const isSub30Min =
		(layoutMode === "day" || layoutMode === "week") && durationMinutes < 30;
	const isCompactHeight =
		(layoutMode === "day" || layoutMode === "week") && durationMinutes <= 30;
	const isNarrowOverlap = layoutMode === "day" && eventCtx.columnCount > 1;

	const handleClick = useCallback(() => {
		if (consumeSuppressedClick()) return;
		openAppointmentDetail(appointment.appointmentId);
	}, [
		appointment.appointmentId,
		consumeSuppressedClick,
		openAppointmentDetail,
	]);

	const handlePointerDown = useCallback(
		(event: ReactPointerEvent<HTMLButtonElement>) => {
			if (!canDrag) return;
			startPointerDrag(event, appointment);
		},
		[appointment, canDrag, startPointerDrag],
	);

	return {
		appointment,
		layoutMode,
		typeMeta,
		appointmentTypeLabel: typeMeta.label,
		bookingMeta,
		vetShortName: getVetShortName(appointment.veterinarianId),
		showVetName: eventCtx.showVetName,
		timeRangeLabel,
		isSub30Min,
		isCompactHeight,
		isNarrowOverlap,
		geometryStyle,
		canDrag,
		isBeingDragged,
		dragDisabledReason: allowedActions.dragDisabledReason,
		handleClick,
		handlePointerDown,
	};
}
