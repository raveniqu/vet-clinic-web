import { APPOINTMENT_TYPE_LEGEND_ITEMS } from "#/client/features/appointments-old/models/appointments.model";

export function useCalendarServiceLegend() {
	return {
		legendItems: APPOINTMENT_TYPE_LEGEND_ITEMS,
	};
}
