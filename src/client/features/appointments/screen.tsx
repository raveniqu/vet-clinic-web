import { AppDashboardRoot } from "#/client/shared/components/app-dashboard";
import { AppointmentDragGhost } from "./components/appointment/content/appointment-drag-ghost";
import { AppointmentRescheduleConfirmDialog } from "./components/appointment/dialogs/appointment-reschedule-confirm-dialog";
import { AppointmentDetailSheet } from "./components/appointment/sheets/appointment-detail-sheet";
import { AppointmentImpactedSheet } from "./components/appointment/sheets/appointment-impacted-sheet";
import { AppointmentRecallSheet } from "./components/appointment/sheets/appointment-recall-sheet";
import { AppointmentScheduleExceptionSheet } from "./components/appointment/sheets/appointment-schedule-exception-sheet";
import { DashboardFooter } from "./components/dashboard/dashboard-footer";
import { DashboardHeader } from "./components/dashboard/dashboard-header";
import { DashboardSearchDialog } from "./components/dashboard/dashboard-search-dialog";
import { DashboardWorkSpace } from "./components/dashboard/dashboard-workspace";
import { AppointmentBookingProviders } from "./contexts/appointment/appointment-booking-providers";
import { AppointmentDndProvider } from "./contexts/appointment/appointment-dnd.context";
import { AppointmentFilterProvider } from "./contexts/appointment/appointment-filter.context";
import { AppointmentNewSheetProvider } from "./contexts/appointment/appointment-new-sheet.context";
import { AppointmentOverlayProvider } from "./contexts/appointment/appointment-overlay.context";
import { AppointmentsHeaderProvider } from "./contexts/appointments-header.context";
import { DashboardSearchProvider } from "./contexts/dashboard-search.context";
import { QueueFilterProvider } from "./contexts/queue/queue-filter.context";
import { QueueOverlayProvider } from "./contexts/queue/queue-overlay.context";

export function AppointmentsScreen() {
	return (
		<AppointmentsHeaderProvider>
			<DashboardSearchProvider>
				<AppointmentNewSheetProvider>
					<AppointmentBookingProviders>
						<AppointmentOverlayProvider>
							<AppointmentFilterProvider>
								<AppointmentDndProvider>
									<QueueOverlayProvider>
										<QueueFilterProvider>
											<div className="@container/appointments flex min-h-0 w-full flex-col">
												<AppDashboardRoot className="max-w-full lg:px-4 lg:pt-4 xl:has-data-[slot=appointment-workspace-month]:h-svh xl:has-data-[slot=appointment-workspace-month]:min-h-0 xl:has-data-[slot=appointment-workspace-month]:flex-none xl:has-data-[slot=appointment-workspace-month]:overflow-hidden @4xl/appointments:has-data-[slot=appointment-workspace]:h-svh @4xl/appointments:has-data-[slot=appointment-workspace]:min-h-0 @4xl/appointments:has-data-[slot=appointment-workspace]:flex-none @4xl/appointments:has-data-[slot=appointment-workspace]:overflow-hidden">
													<DashboardHeader />
													<DashboardWorkSpace />
													<DashboardFooter />
												</AppDashboardRoot>
												<AppointmentDragGhost />
												<AppointmentRescheduleConfirmDialog />
												<AppointmentDetailSheet />
												<AppointmentImpactedSheet />
												<AppointmentRecallSheet />
												<AppointmentScheduleExceptionSheet />
												<DashboardSearchDialog />
											</div>
										</QueueFilterProvider>
									</QueueOverlayProvider>
								</AppointmentDndProvider>
							</AppointmentFilterProvider>
						</AppointmentOverlayProvider>
					</AppointmentBookingProviders>
				</AppointmentNewSheetProvider>
			</DashboardSearchProvider>
		</AppointmentsHeaderProvider>
	);
}
