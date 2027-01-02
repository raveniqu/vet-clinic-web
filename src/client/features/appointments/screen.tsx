import { ReceptionSearchDialog } from "#/client/features/reception-search/components/reception-search-dialog";
import { ReceptionSearchProvider } from "#/client/features/reception-search/contexts/reception-search.context";
import { AppDashboardRoot } from "#/client/shared/components/app-dashboard";
import { DashboardFooter } from "./components/dashboard/dashboard-footer";
import { DashboardHeader } from "./components/dashboard/dashboard-header";
import { DashboardWorkSpace } from "./components/dashboard/dashboard-workspace";
import { AppointmentEmergencyModal } from "./components/dialogs/appointment-emergency-modal";
import { AppointmentRescheduleConfirmDialog } from "./components/dialogs/appointment-reschedule-confirm-dialog";
import { AppointmentDetailSheet } from "./components/sheets/appointment-detail-sheet";
import { AppointmentImpactedSheet } from "./components/sheets/appointment-impacted-sheet";
import { AppointmentNewSheet } from "./components/sheets/appointment-new-sheet";
import { AppointmentRecallSheet } from "./components/sheets/appointment-recall-sheet";
import { AppointmentScheduleExceptionSheet } from "./components/sheets/appointment-schedule-exception-sheet";
import { AppointmentTodaySheet } from "./components/sheets/appointment-today-sheet";
import { AppointmentWalkInSheet } from "./components/sheets/appointment-walk-in-sheet";
import { AppointmentBookingProviders } from "./contexts/appointment/appointment-booking-providers";
import { AppointmentDndProvider } from "./contexts/appointment/appointment-dnd.context";
import { AppointmentFilterProvider } from "./contexts/appointment/appointment-filter.context";
import { AppointmentNewSheetProvider } from "./contexts/appointment/appointment-new-sheet.context";
import { AppointmentOverlayProvider } from "./contexts/appointment/appointment-overlay.context";
import { AppointmentsHeaderProvider } from "./contexts/appointments-header.context";

export function AppointmentsScreen() {
	return (
		<AppointmentsHeaderProvider>
			<ReceptionSearchProvider>
				<AppointmentNewSheetProvider>
					<AppointmentBookingProviders>
						<AppointmentOverlayProvider>
							<AppointmentFilterProvider>
								<AppointmentDndProvider>
									<div className="@container/appointments flex min-h-0 w-full flex-col">
										<AppDashboardRoot className="max-w-full p-4 pt-0 lg:px-4 lg:pt-0 lg:pb-4 xl:has-data-[slot=appointment-workspace-month]:h-svh xl:has-data-[slot=appointment-workspace-month]:min-h-0 xl:has-data-[slot=appointment-workspace-month]:flex-none xl:has-data-[slot=appointment-workspace-month]:overflow-hidden @4xl/appointments:has-data-[slot=appointment-workspace]:h-svh @4xl/appointments:has-data-[slot=appointment-workspace]:min-h-0 @4xl/appointments:has-data-[slot=appointment-workspace]:flex-none @4xl/appointments:has-data-[slot=appointment-workspace]:overflow-hidden">
											<DashboardHeader />
											<DashboardWorkSpace />
											<DashboardFooter />
										</AppDashboardRoot>
										<AppointmentRescheduleConfirmDialog />
										<AppointmentNewSheet />
										<AppointmentTodaySheet />
										<AppointmentWalkInSheet />
										<AppointmentEmergencyModal />
										<AppointmentDetailSheet />
										<AppointmentImpactedSheet />
										<AppointmentRecallSheet />
										<AppointmentScheduleExceptionSheet />
										<ReceptionSearchDialog />
									</div>
								</AppointmentDndProvider>
							</AppointmentFilterProvider>
						</AppointmentOverlayProvider>
					</AppointmentBookingProviders>
				</AppointmentNewSheetProvider>
			</ReceptionSearchProvider>
		</AppointmentsHeaderProvider>
	);
}
