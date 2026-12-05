import { useCallback, useMemo } from "react";
import { useAppointmentsOverlaysContext } from "#/client/features/appointments/contexts/appointments-overlays.context";
import { getBookingChannelLabel } from "#/client/features/appointments/models/appointment-transitions.helpers";
import type { BookingChannelDto } from "#/shared/schemas/appointments.schema";

const BOOKING_CHANNELS: readonly BookingChannelDto[] = [
	"COUNTER",
	"PHONE",
	"LINE_OA",
	"OTHER",
];

export function useBookingChannel() {
	const { bookingDraft, setBookingDraft } = useAppointmentsOverlaysContext();

	const channels = useMemo(
		() =>
			BOOKING_CHANNELS.map((ch) => ({
				value: ch,
				label: getBookingChannelLabel(ch),
			})),
		[],
	);

	const handleBookingChannelChange = useCallback(
		(values: string[]) => {
			const next = values[0];
			if (
				next === "COUNTER" ||
				next === "PHONE" ||
				next === "LINE_OA" ||
				next === "OTHER"
			) {
				setBookingDraft((prev) =>
					prev ? { ...prev, bookingChannel: next } : null,
				);
			}
		},
		[setBookingDraft],
	);

	return {
		hasDraft: bookingDraft !== null,
		bookingChannel: bookingDraft?.bookingChannel ?? "COUNTER",
		channels,
		handleBookingChannelChange,
	};
}
