import { UserRoundPlus } from "lucide-react";
import {
	AppFieldLegend,
	AppFieldSet,
} from "#/client/shared/components/app-field";
export function NewAppointmentFieldOwner() {
	return (
		<AppFieldSet>
			<AppFieldLegend>
				<UserRoundPlus />
				<span>เจ้าของสัตว์เลี้ยง</span>
				<span className="text-destructive">*</span>
			</AppFieldLegend>
		</AppFieldSet>
	);
}
