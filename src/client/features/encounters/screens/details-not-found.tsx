import { Undo2 } from "lucide-react";
import {
	AppDashboardContent,
	AppDashboardFooter,
	AppDashboardRoot,
} from "#/client/shared/components/app-dashboard";
import { AppButtonLink } from "#/client/shared/components/app-link";
import { useIsMobile } from "#/client/shared/shadcn/hooks/use-mobile";
import { EncounterDetailsNotFoundCard } from "../components/details/chrome/encounter-details-not-found-card";
import { EncounterDetailsNotFoundHeader } from "../components/details/chrome/encounter-details-not-found-header";

export function EncounterDetailsNotFoundScreen() {
	const isMobile = useIsMobile();

	return (
		<AppDashboardRoot className="mx-auto max-w-7xl pt-0!">
			<EncounterDetailsNotFoundHeader />

			<AppDashboardContent>
				<EncounterDetailsNotFoundCard />
			</AppDashboardContent>

			{isMobile ? (
				<AppDashboardFooter className="mt-auto">
					<AppButtonLink to="/encounters" size="sm" variant="outline">
						<Undo2 aria-hidden="true" />
						<span>กลับไปหน้าห้องตรวจ OPD</span>
					</AppButtonLink>
				</AppDashboardFooter>
			) : null}
		</AppDashboardRoot>
	);
}
