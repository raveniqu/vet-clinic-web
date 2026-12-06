import { AppointmentClientCreationModals } from "#/client/features/appointments/components/dialogs/appointment-client-creation-modals";
import { CancelAppointmentDialog } from "#/client/features/appointments/components/dialogs/cancel-appointment-dialog";
import { CheckInPriorityDialog } from "#/client/features/appointments/components/dialogs/check-in-priority-dialog";
import { NoShowDialog } from "#/client/features/appointments/components/dialogs/no-show-dialog";
import { RescheduleConfirmDialog } from "#/client/features/appointments/components/dialogs/reschedule-confirm-dialog";
import { AppointmentBookingSheet } from "#/client/features/appointments/components/sheets/appointment-booking-sheet";
import { AppointmentDetailSheet } from "#/client/features/appointments/components/sheets/appointment-detail-sheet";
import { RecallSheet } from "#/client/features/appointments/components/sheets/recall-sheet";
import { ScheduleExceptionsSheet } from "#/client/features/appointments/components/sheets/schedule-exceptions-sheet";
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

export function AppointmentsWorkspace() {
	const {
		todayIso,
		todayDateLabel,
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
								ตารางนัดหมาย
							</AppDashboardTitle>
							<GhostBadge>
								<time dateTime={todayIso}>{todayDateLabel}</time>
							</GhostBadge>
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
							จัดการนัดหมายล่วงหน้า ตรวจสอบตารางเวรและบล็อกเวลาสัตวแพทย์ ติดตามยืนยันนัด
							PDPA และเช็คอินเข้าคิว
						</AppDashboardDescription>
						<AppDashboardActions className="col-span-full col-start-1 row-start-3 mt-2 flex-wrap justify-start sm:col-auto sm:col-start-2 sm:row-start-1 sm:mt-0 sm:justify-end">
							<AppointmentsHeaderActions />
						</AppDashboardActions>
					</AppDashboardHeader>
				</div>

				<AppointmentsMobileTopBar />

				<AppDashboardContent>
					<AppointmentsViewTabs />
				</AppDashboardContent>
			</AppDashboardRoot>

			<AppointmentBookingSheet />
			<AppointmentDetailSheet />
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
