import { Search } from "lucide-react";
import {
	AppFieldLegend,
	AppFieldSet,
} from "#/client/shared/components/app-field";
import {
	Field,
	FieldContent,
} from "#/client/shared/shadcn/components/ui/field";

export function ClinicServicesSearchInput() {
	return (
		<AppFieldSet>
			<AppFieldLegend>
				<Search />
				<span>ค้นหาบริการ</span>
			</AppFieldLegend>
			<FieldContent>
				<Field></Field>
			</FieldContent>
		</AppFieldSet>
	);
}
