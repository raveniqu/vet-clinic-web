import { ReceptionSearchDialog } from "#/client/features/reception-search/components/reception-search-dialog";
import { ReceptionSearchTrigger } from "#/client/features/reception-search/components/reception-search-trigger";
import { ReceptionSearchProvider } from "#/client/features/reception-search/contexts/reception-search.context";
import {
	AppDashboardActions,
	AppDashboardContent,
	AppDashboardDescription,
	AppDashboardHeader,
	AppDashboardRoot,
	AppDashboardTitle,
} from "#/client/shared/components/app-dashboard";
import { QueueDeepLinkSync } from "./components/content/queue-deep-link-sync";
import { QueueFiltersBar } from "./components/content/queue-filters-bar";
import { QueueSummary } from "./components/content/queue-summary";
import { QueueWorkspace } from "./components/content/queue-workspace";
import { QueueOpenNewCaseTrigger } from "./components/header/queue-open-new-case-trigger";
import { QueueTodayAppointmentTrigger } from "./components/header/queue-today-appointment-trigger";
import { QueueFilterProvider } from "./contexts/queue-filter.context";
import { QueueOverlayProvider } from "./contexts/queue-overlay.context";

export function QueuesScreen() {
	return (
		<ReceptionSearchProvider>
			<QueueOverlayProvider>
				<QueueFilterProvider>
					<AppDashboardRoot className="max-w-full lg:pt-0">
						<AppDashboardHeader>
							<AppDashboardTitle>คิวตรวจวันนี้</AppDashboardTitle>
							<AppDashboardDescription>
								ติดตามลำดับคิวรอเรียก เคสกำลังตรวจ เช็กอินนัดหมาย และเปิดเคส Walk-in
							</AppDashboardDescription>
							<AppDashboardActions>
								<ReceptionSearchTrigger />
								<QueueTodayAppointmentTrigger />
								<QueueOpenNewCaseTrigger />
							</AppDashboardActions>
						</AppDashboardHeader>
						<AppDashboardContent className="gap-4">
							<QueueSummary />
							<QueueFiltersBar />
							<QueueWorkspace />
						</AppDashboardContent>
					</AppDashboardRoot>
					<QueueDeepLinkSync />
					<ReceptionSearchDialog />
				</QueueFilterProvider>
			</QueueOverlayProvider>
		</ReceptionSearchProvider>
	);
}
