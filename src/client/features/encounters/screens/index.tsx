import { EmergencyRegistrationDialog } from "#/client/features/emergency-registrations/components/emergency-registration-dialog";
import {
	AppDashboardActions,
	AppDashboardContent,
	AppDashboardDescription,
	AppDashboardHeader,
	AppDashboardRoot,
	AppDashboardTitle,
} from "#/client/shared/components/app-dashboard";
import { EncounterDirectEmergencyTrigger } from "../components/dashboard/encounter-direct-emergency-trigger";
import { EncounterReceiveQueueTrigger } from "../components/dashboard/encounter-receive-queue-trigger";
import { EncountersReadonlyBanner } from "../components/dashboard/encounters-readonly-banner";
import { EncountersSummary } from "../components/dashboard/encounters-summary";
import { EncountersToolbar } from "../components/dashboard/encounters-toolbar";
import { EncountersWorklistView } from "../components/dashboard/encounters-worklist-view";
import { CancelEncounterDialog } from "../components/dialogs/cancel-encounter-dialog";
import { DirectEmergencyEncounterSheet } from "../components/sheets/direct-emergency-encounter-sheet";
import { EncounterPrintDocumentsSheet } from "../components/sheets/encounter-print-documents-sheet";
import { ReceiveFromQueueSheet } from "../components/sheets/receive-from-queue-sheet";
import { EncounterSharedOverlayProvider } from "../contexts/encounter-shared-overlay.context";
import { EncountersDashboardProvider } from "../contexts/encounters-dashboard.context";
import { EncountersOverlayProvider } from "../contexts/encounters-overlay.context";

export function EncountersScreen() {
	return (
		<EncounterSharedOverlayProvider>
			<EncountersDashboardProvider>
				<EncountersOverlayProvider>
					<AppDashboardRoot className="lg:pt-0">
						<AppDashboardHeader>
							<AppDashboardTitle>ห้องตรวจ OPD</AppDashboardTitle>
							<AppDashboardDescription>
								ติดตามเคสตรวจรักษา เคสรอผลตรวจ เคสรอลงนามปิด และค้นประวัติย้อนหลัง
							</AppDashboardDescription>
							<AppDashboardActions>
								<EncounterDirectEmergencyTrigger />
								<EncounterReceiveQueueTrigger />
							</AppDashboardActions>
						</AppDashboardHeader>
						<AppDashboardContent>
							<EncountersReadonlyBanner />
							<EncountersSummary />
							<div className="col-span-full flex flex-col gap-6">
								<EncountersToolbar />
								<EncountersWorklistView />
							</div>
						</AppDashboardContent>
					</AppDashboardRoot>
					<ReceiveFromQueueSheet />
					<DirectEmergencyEncounterSheet />
					<EncounterPrintDocumentsSheet />
					<CancelEncounterDialog />
					<EmergencyRegistrationDialog />
				</EncountersOverlayProvider>
			</EncountersDashboardProvider>
		</EncounterSharedOverlayProvider>
	);
}
