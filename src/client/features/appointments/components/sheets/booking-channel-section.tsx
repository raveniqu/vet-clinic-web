import { cn } from "cn";
import { Share2 } from "lucide-react";
import { useBookingChannel } from "#/client/features/appointments/hooks/use-booking-channel";
import {
	AppFieldLabel,
	AppFieldLegend,
	AppFieldSet,
	AppFieldTitle,
} from "#/client/shared/components/app-field";
import { Field } from "#/client/shared/shadcn/components/ui/field";
import {
	RadioGroup,
	RadioGroupItem,
} from "#/client/shared/shadcn/components/ui/radio-group";

export function BookingChannelSection() {
	const { hasDraft, bookingChannel, channels, handleBookingChannelChange } =
		useBookingChannel();

	if (!hasDraft) return null;

	return (
		<AppFieldSet className="gap-4" data-booking-section="channel">
			<AppFieldLegend className="flex items-center gap-2">
				<Share2 className="size-4 text-primary" aria-hidden="true" />
				<span>ช่องทางที่นัดหมายเข้ามา</span>
			</AppFieldLegend>

			<RadioGroup
				value={bookingChannel}
				onValueChange={handleBookingChannelChange}
				className="grid grid-cols-1 gap-2 sm:grid-cols-2"
			>
				{channels.map((ch) => {
					const isSelected = bookingChannel === ch.value;
					const IconComponent = ch.icon;

					return (
						<AppFieldLabel
							key={ch.value}
							htmlFor={ch.id}
							className="min-h-16 cursor-pointer justify-center"
						>
							<Field
								orientation="horizontal"
								className="min-h-11 w-full items-center justify-between gap-2 px-4! py-2!"
							>
								<div className="flex min-w-0 items-center gap-2">
									<div
										className={cn(
											"flex size-8 shrink-0 items-center justify-center rounded-full transition-colors",
											isSelected
												? "bg-primary text-primary-foreground"
												: "bg-muted text-muted-foreground",
										)}
									>
										<IconComponent className="size-4" aria-hidden="true" />
									</div>
									<AppFieldTitle className="text-sm leading-relaxed font-medium text-foreground">
										{ch.label}
									</AppFieldTitle>
								</div>
								<RadioGroupItem value={ch.value} id={ch.id} />
							</Field>
						</AppFieldLabel>
					);
				})}
			</RadioGroup>
		</AppFieldSet>
	);
}
