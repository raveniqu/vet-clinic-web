import { useBookingChannel } from "#/client/features/appointments/hooks/use-booking-channel";
import { AppFieldLabel } from "#/client/shared/components/app-field";
import { AppToggleGroupItem } from "#/client/shared/components/app-toggle-group";
import { Field } from "#/client/shared/shadcn/components/ui/field";
import { ToggleGroup } from "#/client/shared/shadcn/components/ui/toggle-group";

export function BookingChannelField() {
	const { hasDraft, bookingChannel, channels, handleBookingChannelChange } =
		useBookingChannel();

	if (!hasDraft) return null;

	return (
		<Field className="gap-2">
			<AppFieldLabel>ช่องทางที่นัดหมายเข้ามา</AppFieldLabel>
			<ToggleGroup
				value={[bookingChannel]}
				onValueChange={handleBookingChannelChange}
				spacing={2}
				className="flex-wrap"
			>
				{channels.map((ch) => (
					<AppToggleGroupItem key={ch.value} value={ch.value}>
						{ch.label}
					</AppToggleGroupItem>
				))}
			</ToggleGroup>
		</Field>
	);
}
