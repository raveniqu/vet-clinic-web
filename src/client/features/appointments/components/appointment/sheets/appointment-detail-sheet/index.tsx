import { CalendarClock } from "lucide-react";
import { useAppointmentDetailSheet } from "#/client/features/appointments/hooks/appointment/use-appointment-detail-sheet";
import { AppAlert } from "#/client/shared/components/app-alert";
import {
	GhostBadge,
	InfoBadge,
	NegativeBadge,
	SuccessBadge,
	WarningBadge,
} from "#/client/shared/components/app-badge";
import {
	AppSheetContent,
	AppSheetDescription,
	AppSheetFooter,
	AppSheetHeader,
	AppSheetTitle,
} from "#/client/shared/components/app-sheet";
import { AppSpeciesIcon } from "#/client/shared/components/app-species-icon";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import {
	Card,
	CardContent,
	CardHeader,
	CardTitle,
} from "#/client/shared/shadcn/components/ui/card";
import { Sheet } from "#/client/shared/shadcn/components/ui/sheet";

export function AppointmentDetailSheet() {
	const {
		isOpen,
		appointment,
		typeMeta,
		bookingMeta,
		dateLabel,
		timeRangeLabel,
		vetShortName,
		handleOpenChange,
		handleClose,
	} = useAppointmentDetailSheet();

	return (
		<Sheet open={isOpen} onOpenChange={handleOpenChange}>
			<AppSheetContent className="flex h-full flex-col gap-0 p-0">
				<AppSheetHeader className="px-6 pt-6 pb-4">
					<AppSheetTitle icon={CalendarClock}>
						{appointment
							? `นัดหมาย ${appointment.appointmentNumber}`
							: "รายละเอียดนัดหมาย"}
					</AppSheetTitle>
					<AppSheetDescription>
						{appointment && typeMeta
							? `${dateLabel} · ${timeRangeLabel} · ${typeMeta.label}`
							: "ข้อมูลรายละเอียดการนัดหมาย"}
					</AppSheetDescription>
				</AppSheetHeader>

				{appointment && bookingMeta && typeMeta ? (
					<div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-6 py-4">
						<Card size="sm" className="gap-3 rounded-2xl py-4 shadow-none">
							<CardHeader className="flex flex-row items-center justify-between gap-2 px-4">
								<CardTitle className="flex min-w-0 items-center gap-2 text-sm font-semibold">
									<AppSpeciesIcon
										code={appointment.speciesGroup}
										className="size-4 shrink-0 text-primary"
									/>
									<span className="truncate">{appointment.petName}</span>
								</CardTitle>
								{bookingMeta.tone === "warning" ? (
									<WarningBadge>{bookingMeta.label}</WarningBadge>
								) : bookingMeta.tone === "info" ? (
									<InfoBadge>{bookingMeta.label}</InfoBadge>
								) : bookingMeta.tone === "success" ? (
									<SuccessBadge>{bookingMeta.label}</SuccessBadge>
								) : bookingMeta.tone === "negative" ? (
									<NegativeBadge>{bookingMeta.label}</NegativeBadge>
								) : (
									<GhostBadge>{bookingMeta.label}</GhostBadge>
								)}
							</CardHeader>
							<CardContent className="flex flex-col gap-2 px-4 text-xs text-muted-foreground">
								<span>เจ้าของ: {appointment.ownerName}</span>
								<span>สัตวแพทย์: {vetShortName}</span>
								<span className="leading-relaxed">
									อาการ/เหตุผล: {appointment.appointmentReason}
								</span>
							</CardContent>
						</Card>

						<AppAlert
							alertType="info"
							title="หน้ารายละเอียดฉบับเต็มกำลังเตรียมพัฒนาใน Stage ถัดไป"
							description="ในขั้นตอนนี้รองรับการเปิดดูข้อมูลเบื้องต้นและลากวางเพื่อเลื่อนนัดหมายบนปฏิทินแล้ว"
						/>
					</div>
				) : null}

				<AppSheetFooter className="flex-row justify-end px-6 py-4">
					<Button type="button" variant="outline" onClick={handleClose}>
						ปิด
					</Button>
				</AppSheetFooter>
			</AppSheetContent>
		</Sheet>
	);
}
