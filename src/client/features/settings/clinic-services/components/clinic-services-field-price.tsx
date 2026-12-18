import { HandCoins } from "lucide-react";
import {
	AppFieldLegend,
	AppFieldSet,
} from "#/client/shared/components/app-field";

export function ClinicServicesFieldPrice() {
	return (
		<AppFieldSet>
			<AppFieldLegend>
				<HandCoins />
				<span>กำหนดราคา</span>
			</AppFieldLegend>
		</AppFieldSet>
	);
}
