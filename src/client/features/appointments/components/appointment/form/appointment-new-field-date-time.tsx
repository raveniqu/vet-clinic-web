import { Clock } from "lucide-react";
import {
	AppFieldLegend,
	AppFieldSet,
} from "#/client/shared/components/app-field";

export function AppointmentNewFieldDateTime() {
	return (
		<AppFieldSet>
			<AppFieldLegend>
				<Clock />
				<span>วัน เวลา และสัตวแพทย์</span>
			</AppFieldLegend>
		</AppFieldSet>
	);
}
