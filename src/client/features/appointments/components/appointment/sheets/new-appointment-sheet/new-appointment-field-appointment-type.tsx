import { Stethoscope } from "lucide-react";
import {
	AppFieldLegend,
	AppFieldSet,
} from "#/client/shared/components/app-field";

export function NewAppointmentAppointmentType() {
	return (
		<AppFieldSet>
			<AppFieldLegend>
				<Stethoscope />
				<span>ประเภทการนัดหมาย</span>
			</AppFieldLegend>
		</AppFieldSet>
	);
}
