import type { LucideIcon } from "lucide-react";
import { Globe, MessageCircle, Phone, Store } from "lucide-react";
import { useCallback, useMemo } from "react";
import { useAppointmentsOverlaysContext } from "#/client/features/appointments-old/contexts/appointments-overlays.context";
import { getBookingChannelLabel } from "#/client/features/appointments-old/models/appointment-transitions.helpers";
import type { BookingChannelDto } from "#/shared/schemas/appointments-old.schema";

export interface BookingChannelOptionItem {
	readonly id: string;
	readonly value: BookingChannelDto;
	readonly label: string;
	readonly icon: LucideIcon;
}

const BOOKING_CHANNELS: readonly BookingChannelDto[] = [
	"COUNTER",
	"PHONE",
	"LINE_OA",
	"OTHER",
];

const CHANNEL_ICON_MAP: Readonly<Record<BookingChannelDto, LucideIcon>> = {
	COUNTER: Store,
	PHONE: Phone,
	LINE_OA: MessageCircle,
	OTHER: Globe,
};

export function useBookingChannel() {
	const { bookingDraft, setBookingDraft } = useAppointmentsOverlaysContext();

	const channels = useMemo<readonly BookingChannelOptionItem[]>(
		() =>
			BOOKING_CHANNELS.map((ch) => ({
				id: `booking-channel-${ch.toLowerCase()}`,
				value: ch,
				label: getBookingChannelLabel(ch),
				icon: CHANNEL_ICON_MAP[ch],
			})),
		[],
	);

	const handleBookingChannelChange = useCallback(
		(value: unknown) => {
			if (
				value === "COUNTER" ||
				value === "PHONE" ||
				value === "LINE_OA" ||
				value === "OTHER"
			) {
				setBookingDraft((prev) =>
					prev ? { ...prev, bookingChannel: value } : null,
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
