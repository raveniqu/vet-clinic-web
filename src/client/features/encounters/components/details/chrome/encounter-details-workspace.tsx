import { Undo2 } from "lucide-react";
import { useEncounterDetailContext } from "#/client/features/encounters/contexts/encounter-detail.context";
import {
	AppDashboardContent,
	AppDashboardFooter,
	AppDashboardRoot,
} from "#/client/shared/components/app-dashboard";
import { AppButtonLink } from "#/client/shared/components/app-link";
import { ItemGroup } from "#/client/shared/shadcn/components/ui/item";
import { EncounterAccessRestrictedView } from "./encounter-access-restricted-view";
import { EncounterDetailsHeader } from "./encounter-details-header";
import { EncounterOwnerContextCard } from "./encounter-owner-context-card";
import { EncounterPatientContextCard } from "./encounter-patient-context-card";
import { EncounterSafetyStrip } from "./encounter-safety-strip";
import { EncounterTabsWorkspace } from "./encounter-tabs-workspace";

export function EncounterDetailsWorkspace() {
	const { permissions, isMobile } = useEncounterDetailContext();

	if (!permissions.canViewEncounterDetail) {
		return (
			<AppDashboardRoot className="mx-auto max-w-7xl pt-0!">
				<AppDashboardContent>
					<EncounterAccessRestrictedView />
				</AppDashboardContent>
			</AppDashboardRoot>
		);
	}

	return (
		<AppDashboardRoot className="mx-auto max-w-7xl pt-0!">
			<EncounterDetailsHeader />

			<AppDashboardContent>
				<ItemGroup className="col-span-full grid grid-cols-1 gap-4 md:grid-cols-2">
					<EncounterPatientContextCard />
					<EncounterOwnerContextCard />
				</ItemGroup>

				<EncounterSafetyStrip />
				<EncounterTabsWorkspace />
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
