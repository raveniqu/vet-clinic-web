import { CalendarCheck } from "lucide-react";
import {
	AppFieldLegend,
	AppFieldSet,
} from "#/client/shared/components/app-field";
import { ItemGroup } from "#/client/shared/shadcn/components/ui/item";

export function BusinessClosuresList() {
	return (
		<AppFieldSet>
			<AppFieldLegend>
				<CalendarCheck />
				<span>รายการวันหยุด</span>
			</AppFieldLegend>
			<ItemGroup></ItemGroup>
		</AppFieldSet>
	);
}
