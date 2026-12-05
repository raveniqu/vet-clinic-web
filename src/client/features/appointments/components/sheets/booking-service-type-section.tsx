import { Stethoscope } from "lucide-react";
import {
	AppFieldLabel,
	AppFieldLegend,
	AppFieldSet,
} from "#/client/shared/components/app-field";
import { Field, FieldGroup } from "#/client/shared/shadcn/components/ui/field";
import { Separator } from "#/client/shared/shadcn/components/ui/separator";
import { BookingAppointmentTypePicker } from "./booking-appointment-type-picker";
import { BookingChannelField } from "./booking-channel-field";
import { BookingSelectedServicesList } from "./booking-selected-services-list";
import { BookingServiceFastPath } from "./booking-service-fast-path";
import { BookingServicePickerPopover } from "./booking-service-picker-popover";

export function BookingServiceTypeSection() {
	return (
		<AppFieldSet className="gap-4" data-booking-section="services">
			<AppFieldLegend className="flex items-center gap-2">
				<Stethoscope className="size-4 text-primary" aria-hidden="true" />
				<span>ประเภทการนัด บริการ และช่องทางจอง</span>
			</AppFieldLegend>

			<FieldGroup className="gap-4">
				<BookingAppointmentTypePicker />

				<Separator />

				<Field className="gap-4">
					<AppFieldLabel htmlFor="booking-service-picker-trigger">
						รายการบริการ <span className="text-destructive">*</span>
					</AppFieldLabel>
					<BookingServiceFastPath />
					<BookingServicePickerPopover />
					<BookingSelectedServicesList />
				</Field>

				<Separator />

				<BookingChannelField />
			</FieldGroup>
		</AppFieldSet>
	);
}
