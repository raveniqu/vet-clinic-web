import { FolderOpenDot } from "lucide-react";
import {
	AppFieldLegend,
	AppFieldSet,
} from "#/client/shared/components/app-field";

export function ClinicServicesFieldCategory() {
	return (
		<AppFieldSet>
			<AppFieldLegend>
				<FolderOpenDot />
				<span>กำหนดหมวดหมู่</span>
			</AppFieldLegend>
		</AppFieldSet>
	);
}
