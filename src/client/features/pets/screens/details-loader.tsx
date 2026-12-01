import { Loader2 } from "lucide-react";
import {
	AppDashboardContent,
	AppDashboardRoot,
} from "#/client/shared/components/app-dashboard";

export function PetDetailsScreenLoader() {
	return (
		<AppDashboardRoot>
			<AppDashboardContent className="flex items-center justify-center">
				<div className="flex items-center justify-between">
					<Loader2 className="animate-spin stroke-muted-foreground" />
				</div>
			</AppDashboardContent>
		</AppDashboardRoot>
	);
}
