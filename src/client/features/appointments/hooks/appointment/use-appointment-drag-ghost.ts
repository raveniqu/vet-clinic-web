import { useAppointmentDndContext } from "#/client/features/appointments/contexts/appointment/appointment-dnd.context";
import { getAppointmentTypeVisualMeta } from "#/client/features/appointments/helpers/appointment/appointment-display.helper";
import { formatMinutesToHhMm } from "#/client/shared/helpers/bangkok-time.helper";

export function useAppointmentDragGhost() {
	const { activeDrag, dropTargetPreview } = useAppointmentDndContext();

	if (!activeDrag) {
		return { isVisible: false as const };
	}

	const typeMeta = getAppointmentTypeVisualMeta(
		activeDrag.appointment.appointmentType,
	);

	const previewTimeLabel = dropTargetPreview
		? `${formatMinutesToHhMm(dropTargetPreview.startMinute)} - ${formatMinutesToHhMm(dropTargetPreview.endMinute)} น.`
		: null;

	return {
		isVisible: true as const,
		appointment: activeDrag.appointment,
		typeMeta,
		previewTimeLabel,
		dropTargetPreview,
	};
}
