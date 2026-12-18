import { CalendarPlus } from "lucide-react";
import {
	AppFieldLegend,
	AppFieldSet,
} from "#/client/shared/components/app-field";
import { FieldContent } from "#/client/shared/shadcn/components/ui/field";
import { BusinessClosuresFieldName } from "./business-closures-field-name";
import { BusinessClosuresFieldRange } from "./business-closures-field-range";
import { BusinessClosuresFieldReason } from "./business-closures-field-reason";
import { BusinessClosuresFieldTypes } from "./business-closures-field-types";

export function BusinessClosuresForm() {
	return (
		<form>
			<AppFieldSet>
				<AppFieldLegend>
					<CalendarPlus />
					<span>เพิ่มวันหยุด</span>
				</AppFieldLegend>
				<FieldContent className="gap-4">
					<BusinessClosuresFieldTypes />
					<BusinessClosuresFieldName />
					<BusinessClosuresFieldRange />
					<BusinessClosuresFieldReason />
				</FieldContent>
			</AppFieldSet>
		</form>
	);
}
