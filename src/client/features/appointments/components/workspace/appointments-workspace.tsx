import { AppointmentClientCreationModals } from "#/client/features/appointments/components/dialogs/appointment-client-creation-modals";
import { AssignVetDialog } from "#/client/features/appointments/components/dialogs/assign-vet-dialog";
import { CancelAppointmentDialog } from "#/client/features/appointments/components/dialogs/cancel-appointment-dialog";
import { CancelQueueDialog } from "#/client/features/appointments/components/dialogs/cancel-queue-dialog";
import { CheckInPriorityDialog } from "#/client/features/appointments/components/dialogs/check-in-priority-dialog";
import { NoShowDialog } from "#/client/features/appointments/components/dialogs/no-show-dialog";
import { RescheduleConfirmDialog } from "#/client/features/appointments/components/dialogs/reschedule-confirm-dialog";
import { AppointmentBookingSheet } from "#/client/features/appointments/components/sheets/appointment-booking-sheet";
import { AppointmentDetailSheet } from "#/client/features/appointments/components/sheets/appointment-detail-sheet";
import { ImpactedAppointmentsSheet } from "#/client/features/appointments/components/sheets/impacted-appointments-sheet";
import { QueueDetailSheet } from "#/client/features/appointments/components/sheets/queue-detail-sheet";
import { RecallSheet } from "#/client/features/appointments/components/sheets/recall-sheet";
import { ScheduleExceptionsSheet } from "#/client/features/appointments/components/sheets/schedule-exceptions-sheet";
import { TodayAppointmentsSheet } from "#/client/features/appointments/components/sheets/today-appointments-sheet";
import { WalkInSheet } from "#/client/features/appointments/components/sheets/walk-in-sheet";
import { QueueDetailProvider } from "#/client/features/appointments/contexts/queue-detail.context";
import { WalkInProvider } from "#/client/features/appointments/contexts/walk-in.context";
import { useAppointmentsHeader } from "#/client/features/appointments/hooks/use-appointments-header";
import {
	GhostBadge,
	InfoBadge,
	WarningBadge,
} from "#/client/shared/components/app-badge";
import {
	AppDashboardActions,
	AppDashboardContent,
	AppDashboardDescription,
	AppDashboardHeader,
	AppDashboardRoot,
	AppDashboardTitle,
} from "#/client/shared/components/app-dashboard";
import { AppointmentsHeaderActions } from "./appointments-header-actions";
import { AppointmentsMobileTopBar } from "./appointments-mobile-top-bar";
import { AppointmentsViewTabs } from "./appointments-view-tabs";
import { ImpactedAppointmentsBanner } from "./impacted-appointments-banner";

export function AppointmentsWorkspace() {
	const {
		activeTab,
		todayIso,
		todayDateLabel,
		activeQueueCount,
		todayTotalCount,
		todayPendingConfirm,
		todayCheckedIn,
	} = useAppointmentsHeader();

	return (
		<>
			<AppDashboardRoot className="@container/appointments max-w-full min-w-0 gap-4 p-4 lg:p-6 @5xl/appointments:gap-6">
				<div className="hidden @5xl/appointments:block">
					<AppDashboardHeader>
						<div className="col-start-1 flex flex-wrap items-center gap-4">
							<AppDashboardTitle className="line-clamp-none">
								{activeTab === "today" ? "คิวตรวจวันนี้" : "ตารางนัดหมาย"}
							</AppDashboardTitle>
							<GhostBadge>
								<time dateTime={todayIso}>{todayDateLabel}</time>
							</GhostBadge>
							{activeTab === "today" ? (
								<InfoBadge className="tabular-nums">
									กำลังดำเนินการ {activeQueueCount} คิว
								</InfoBadge>
							) : null}
							<InfoBadge className="tabular-nums">
								วันนี้ {todayTotalCount} นัด (เช็คอิน {todayCheckedIn})
							</InfoBadge>
							{todayPendingConfirm > 0 ? (
								<WarningBadge className="tabular-nums">
									รอยืนยัน {todayPendingConfirm} นัด
								</WarningBadge>
							) : null}
						</div>
						<AppDashboardDescription className="line-clamp-none sm:line-clamp-1">
							{activeTab === "today"
								? "รับลูกค้ามาโดยไม่นัด เช็คอินผู้มาตามนัด จัดลำดับคิวตรวจ และส่งต่อเข้าห้องตรวจ OPD"
								: "จัดการนัดหมายล่วงหน้า ตรวจสอบตารางเวรและบล็อกเวลาสัตวแพทย์ ติดตามยืนยันนัด PDPA และเช็คอินเข้าคิว"}
						</AppDashboardDescription>
						<AppDashboardActions className="col-span-full col-start-1 row-start-3 mt-2 flex-wrap justify-start sm:col-auto sm:col-start-2 sm:row-start-1 sm:mt-0 sm:justify-end">
							<AppointmentsHeaderActions />
						</AppDashboardActions>
					</AppDashboardHeader>
				</div>

				<AppointmentsMobileTopBar />

				<AppDashboardContent>
					<ImpactedAppointmentsBanner />
					<AppointmentsViewTabs />
				</AppDashboardContent>
			</AppDashboardRoot>

			<TodayAppointmentsSheet />
			<WalkInProvider>
				<WalkInSheet />
			</WalkInProvider>
			<QueueDetailProvider>
				<QueueDetailSheet />
			</QueueDetailProvider>
			<AssignVetDialog />
			<CancelQueueDialog />

			<AppointmentBookingSheet />
			<AppointmentDetailSheet />
			<ImpactedAppointmentsSheet />
			<ScheduleExceptionsSheet />
			<RecallSheet />
			<AppointmentClientCreationModals />

			<RescheduleConfirmDialog />
			<CheckInPriorityDialog />
			<NoShowDialog />
			<CancelAppointmentDialog />
		</>
	);
}
