import { APPOINTMENT_TYPE_LEGEND_ITEMS } from "#/client/features/appointments/helpers/appointment/appointment-display.helper";

export function useAppointmentServiceLegend() {
	return {
		legendItems: APPOINTMENT_TYPE_LEGEND_ITEMS,
	};
}
