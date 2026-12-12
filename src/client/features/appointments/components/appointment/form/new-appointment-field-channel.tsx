import { Share2 } from "lucide-react";
import {
	AppFieldLegend,
	AppFieldSet,
} from "#/client/shared/components/app-field";

export function NewAppointmentFieldChannel() {
	return (
		<AppFieldSet>
			<AppFieldLegend>
				<Share2 />
				<span>ช่องทางที่นัดหมายเข้ามา</span>
			</AppFieldLegend>
		</AppFieldSet>
	);
}
