import { cn } from "cn";
import { AppointmentClientCreationModals } from "#/client/features/appointments-old/components/dialogs/appointment-client-creation-modals";
import { AssignVetDialog } from "#/client/features/appointments-old/components/dialogs/assign-vet-dialog";
import { CancelAppointmentDialog } from "#/client/features/appointments-old/components/dialogs/cancel-appointment-dialog";
import { CancelQueueDialog } from "#/client/features/appointments-old/components/dialogs/cancel-queue-dialog";
import { CheckInPriorityDialog } from "#/client/features/appointments-old/components/dialogs/check-in-priority-dialog";
import { NoShowDialog } from "#/client/features/appointments-old/components/dialogs/no-show-dialog";
import { RescheduleConfirmDialog } from "#/client/features/appointments-old/components/dialogs/reschedule-confirm-dialog";
import { AppointmentBookingSheet } from "#/client/features/appointments-old/components/sheets/appointment-booking-sheet";
import { AppointmentDetailSheet } from "#/client/features/appointments-old/components/sheets/appointment-detail-sheet";
import { ImpactedAppointmentsSheet } from "#/client/features/appointments-old/components/sheets/impacted-appointments-sheet";
import { QueueDetailSheet } from "#/client/features/appointments-old/components/sheets/queue-detail-sheet";
import { RecallSheet } from "#/client/features/appointments-old/components/sheets/recall-sheet";
import { ScheduleExceptionsSheet } from "#/client/features/appointments-old/components/sheets/schedule-exceptions-sheet";
import { TodayAppointmentsSheet } from "#/client/features/appointments-old/components/sheets/today-appointments-sheet";
import { WalkInSheet } from "#/client/features/appointments-old/components/sheets/walk-in-sheet";
import { QueueDetailProvider } from "#/client/features/appointments-old/contexts/queue-detail.context";
import { WalkInProvider } from "#/client/features/appointments-old/contexts/walk-in.context";
import { useAppointmentsHeader } from "#/client/features/appointments-old/hooks/use-appointments-header";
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
		isCalendarViewportLocked,
		todayIso,
		todayDateLabel,
		activeQueueCount,
		todayTotalCount,
		todayPendingConfirm,
		todayCheckedIn,
	} = useAppointmentsHeader();

	return (
		<>
			<div className="@container/appointments flex min-h-0 w-full flex-1 flex-col">
				<AppDashboardRoot
					className={cn(
						"max-w-full min-w-0 gap-4 p-4 lg:p-6 @5xl/appointments:gap-6",
						isCalendarViewportLocked &&
							"@3xl/appointments:h-[calc(100svh-5.25rem)] @3xl/appointments:min-h-0 @3xl/appointments:flex-none @3xl/appointments:overflow-hidden @3xl/appointments:pb-4",
					)}
				>
					<div className="hidden shrink-0 @5xl/appointments:block">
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

					<AppDashboardContent
						className={cn(
							isCalendarViewportLocked &&
								"@3xl/appointments:flex @3xl/appointments:min-h-0 @3xl/appointments:flex-1 @3xl/appointments:flex-col",
						)}
					>
						<ImpactedAppointmentsBanner />
						<AppointmentsViewTabs />
					</AppDashboardContent>
				</AppDashboardRoot>
			</div>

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
