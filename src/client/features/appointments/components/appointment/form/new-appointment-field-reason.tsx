import { FileText } from "lucide-react";
import {
	AppFieldLegend,
	AppFieldSet,
} from "#/client/shared/components/app-field";

export function NewAppointmentFieldReason() {
	return (
		<AppFieldSet>
			<AppFieldLegend>
				<FileText />
				<span>เหตุผลการนัดหมาย</span>
			</AppFieldLegend>
		</AppFieldSet>
	);
}
