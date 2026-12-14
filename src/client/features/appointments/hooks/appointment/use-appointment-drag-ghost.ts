import { useAppointmentDndContext } from "#/client/features/appointments/contexts/appointment/appointment-dnd.context";
import { getAppointmentTypeVisualMeta } from "#/client/features/appointments/helpers/appointment/appointment-display.helper";
import { useAppointmentsBoardData } from "#/client/features/appointments/hooks/appointment/use-appointments";
import { formatMinutesToHhMm } from "#/client/shared/helpers/bangkok-time.helper";

export function useAppointmentDragGhost() {
	const { activeDrag, ghostPosition, dropTargetPreview } =
		useAppointmentDndContext();
	const { getVetShortName } = useAppointmentsBoardData();

	if (!activeDrag || !ghostPosition) {
		return { isVisible: false as const };
	}

	const typeMeta = getAppointmentTypeVisualMeta(
		activeDrag.appointment.appointmentType,
	);

	const previewTimeLabel = dropTargetPreview
		? `${formatMinutesToHhMm(dropTargetPreview.startMinute)} - ${formatMinutesToHhMm(dropTargetPreview.endMinute)} น.`
		: null;

	const previewVetName = dropTargetPreview
		? getVetShortName(dropTargetPreview.veterinarianId)
		: null;

	return {
		isVisible: true as const,
		appointment: activeDrag.appointment,
		ghostPosition,
		typeMeta,
		previewTimeLabel,
		previewVetName,
		dropTargetPreview,
	};
}
