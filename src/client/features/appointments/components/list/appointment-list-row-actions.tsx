import {
	Ban,
	CalendarClock,
	CheckCircle2,
	ClipboardCheck,
	Eye,
	MoreHorizontal,
	PencilLine,
	UserX,
} from "lucide-react";
import { useAppointmentListRowActions } from "#/client/features/appointments/hooks/use-appointment-list-row-actions";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuGroup,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from "#/client/shared/shadcn/components/ui/dropdown-menu";

export function AppointmentListRowActions() {
	const {
		appointment,
		permissions,
		primaryActionLabel,
		handlePrimaryAction,
		handleOpenDetail,
		handleEditDetails,
		handleOpenNoShow,
		handleOpenCancel,
	} = useAppointmentListRowActions();

	return (
		<div className="inline-flex items-center justify-end gap-2">
			<Button
				type="button"
				variant={
					permissions.canConfirmBooking || permissions.canCheckIn
						? "default"
						: "outline"
				}
				size="sm"
				onClick={handlePrimaryAction}
			>
				{permissions.canConfirmBooking ? (
					<CheckCircle2 data-icon="inline-start" aria-hidden="true" />
				) : permissions.canCheckIn ? (
					<ClipboardCheck data-icon="inline-start" aria-hidden="true" />
				) : (
					<Eye data-icon="inline-start" aria-hidden="true" />
				)}
				<span>{primaryActionLabel}</span>
			</Button>

			<DropdownMenu>
				<DropdownMenuTrigger
					render={
						<Button
							type="button"
							variant="ghost"
							size="icon-sm"
							aria-label={`คำสั่งเพิ่มเติมสำหรับนัดหมาย ${appointment.appointmentNumber}`}
						/>
					}
				>
					<MoreHorizontal aria-hidden="true" />
				</DropdownMenuTrigger>
				<DropdownMenuContent align="end" className="w-56">
					<DropdownMenuGroup>
						<DropdownMenuLabel>จัดการนัดหมาย</DropdownMenuLabel>
						<DropdownMenuItem className="gap-2" onClick={handleOpenDetail}>
							<Eye aria-hidden="true" />
							<span>ดูรายละเอียด / แจ้งเตือน</span>
						</DropdownMenuItem>
						{permissions.canEditDetails ? (
							<DropdownMenuItem className="gap-2" onClick={handleEditDetails}>
								<PencilLine aria-hidden="true" />
								<span>แก้ไขข้อมูลนัด</span>
							</DropdownMenuItem>
						) : null}
						{permissions.canReschedule ? (
							<DropdownMenuItem className="gap-2" onClick={handleOpenDetail}>
								<CalendarClock aria-hidden="true" />
								<span>เลื่อนนัดหมาย</span>
							</DropdownMenuItem>
						) : null}
					</DropdownMenuGroup>

					{permissions.canMarkNoShow || permissions.canCancel ? (
						<>
							<DropdownMenuSeparator />
							<DropdownMenuGroup>
								{permissions.canMarkNoShow ? (
									<DropdownMenuItem
										className="gap-2"
										onClick={handleOpenNoShow}
									>
										<UserX aria-hidden="true" />
										<span>บันทึกไม่มาตามนัด</span>
									</DropdownMenuItem>
								) : null}
								{permissions.canCancel ? (
									<DropdownMenuItem
										variant="destructive"
										className="gap-2"
										onClick={handleOpenCancel}
									>
										<Ban aria-hidden="true" />
										<span>ยกเลิกนัดหมาย</span>
									</DropdownMenuItem>
								) : null}
							</DropdownMenuGroup>
						</>
					) : null}
				</DropdownMenuContent>
			</DropdownMenu>
		</div>
	);
}
