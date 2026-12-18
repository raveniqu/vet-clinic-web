import { LayoutList } from "lucide-react";
import {
	AppFieldLegend,
	AppFieldSet,
} from "#/client/shared/components/app-field";
import { FieldContent } from "#/client/shared/shadcn/components/ui/field";

export function ClinicServicesListItems() {
	return (
		<AppFieldSet>
			<AppFieldLegend>
				<LayoutList />
				<span>รายการทั้งหมด</span>
			</AppFieldLegend>
			<FieldContent></FieldContent>
		</AppFieldSet>
	);
}
