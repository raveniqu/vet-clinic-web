import { TextPen } from "lucide-react";
import {
	AppFieldLegend,
	AppFieldSet,
} from "#/client/shared/components/app-field";

export function NewAppointmentAppointmentService() {
	return (
		<AppFieldSet>
			<AppFieldLegend>
				<TextPen />
				<span>รายการบริการ</span>
				<span className="text-destructive">*</span>
			</AppFieldLegend>
		</AppFieldSet>
	);
}
