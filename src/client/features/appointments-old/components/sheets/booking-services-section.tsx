import { ClipboardList } from "lucide-react";
import { BookingServicesFilterProvider } from "#/client/features/appointments-old/contexts/booking-services-filter.context";
import {
	AppFieldLabel,
	AppFieldLegend,
	AppFieldSet,
} from "#/client/shared/components/app-field";
import { Field, FieldGroup } from "#/client/shared/shadcn/components/ui/field";
import { Separator } from "#/client/shared/shadcn/components/ui/separator";
import { BookingSelectedServicesList } from "./booking-selected-services-list";
import { BookingServiceCatalogPicker } from "./booking-service-catalog-picker";
import { BookingServiceCategoryPicker } from "./booking-service-category-picker";
import { BookingServiceFastPath } from "./booking-service-fast-path";

export function BookingServicesSection() {
	return (
		<AppFieldSet className="gap-4" data-booking-section="services">
			<AppFieldLegend className="flex items-center gap-2">
				<ClipboardList className="size-4 text-primary" aria-hidden="true" />
				<span>รายการบริการ</span>
				<span className="text-destructive">*</span>
			</AppFieldLegend>

			<BookingServicesFilterProvider>
				<FieldGroup className="gap-4">
					<BookingServiceCategoryPicker />

					<Separator />

					<Field className="gap-2">
						<AppFieldLabel htmlFor="booking-service-picker-trigger">
							เลือกรายการบริการ <span className="text-destructive">*</span>
						</AppFieldLabel>
						<BookingServiceFastPath />
						<BookingServiceCatalogPicker />
					</Field>

					<BookingSelectedServicesList />
				</FieldGroup>
			</BookingServicesFilterProvider>
		</AppFieldSet>
	);
}
