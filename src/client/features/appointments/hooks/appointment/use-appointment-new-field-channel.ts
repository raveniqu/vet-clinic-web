import { useCallback } from "react";
import { useAppointmentNewBookingContext } from "#/client/features/appointments/contexts/appointment/appointment-new-booking.context";
import { useAppointmentNewSheetContext } from "#/client/features/appointments/contexts/appointment/appointment-new-sheet.context";
import { BOOKING_CHANNEL_LABEL_MAP } from "#/client/features/appointments/helpers/appointment/appointment-display.helper";
import { useFormValues } from "#/client/shared/hooks/use-multi-step-form";
import type { AppointmentBookingChannelDto } from "#/shared/schemas/appointments/appointment-enums.schema";
import { appointmentBookingChannelSchema } from "#/shared/schemas/appointments/appointment-enums.schema";

const BOOKING_CHANNEL_OPTIONS = appointmentBookingChannelSchema.options.map(
	(channel) => ({
		value: channel,
		label: BOOKING_CHANNEL_LABEL_MAP[channel],
	}),
);

export function useAppointmentNewFieldChannel() {
	const { open } = useAppointmentNewSheetContext();
	const { form, setFieldValue } = useAppointmentNewBookingContext();
	const { bookingChannel, confirmImmediately } = useFormValues(form, [
		"bookingChannel",
		"confirmImmediately",
	] as const);

	const handleChannelChange = useCallback(
		(channel: AppointmentBookingChannelDto) => {
			setFieldValue("bookingChannel", channel);
		},
		[setFieldValue],
	);

	const handleConfirmImmediatelyChange = useCallback(
		(checked: boolean) => {
			setFieldValue("confirmImmediately", checked);
		},
		[setFieldValue],
	);

	return {
		hasDraft: open,
		bookingChannel,
		channelOptions: BOOKING_CHANNEL_OPTIONS,
		confirmImmediately,
		handleChannelChange,
		handleConfirmImmediatelyChange,
	};
}
