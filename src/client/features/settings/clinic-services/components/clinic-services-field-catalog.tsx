import { FolderTree } from "lucide-react";
import {
	AppFieldLegend,
	AppFieldSet,
} from "#/client/shared/components/app-field";

export function ClinicServicesFieldCatalog() {
	return (
		<AppFieldSet>
			<AppFieldLegend>
				<FolderTree />
				<span>กำหนดบริการ</span>
			</AppFieldLegend>
		</AppFieldSet>
	);
}
