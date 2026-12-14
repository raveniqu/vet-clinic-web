import { Bell, PhoneCall, Send, ShieldAlert, ShieldCheck } from "lucide-react";
import { useAppointmentDetailPdpa } from "#/client/features/appointments/hooks/appointment/use-appointment-detail-pdpa";
import { AppAlert } from "#/client/shared/components/app-alert";
import {
	GhostBadge,
	InfoBadge,
	NegativeBadge,
	SuccessBadge,
	WarningBadge,
} from "#/client/shared/components/app-badge";
import { AppToggleGroupItem } from "#/client/shared/components/app-toggle-group";
import { Badge } from "#/client/shared/shadcn/components/ui/badge";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import {
	Card,
	CardAction,
	CardContent,
	CardHeader,
	CardTitle,
} from "#/client/shared/shadcn/components/ui/card";
import { Separator } from "#/client/shared/shadcn/components/ui/separator";
import { ToggleGroup } from "#/client/shared/shadcn/components/ui/toggle-group";

export function AppointmentDetailPdpaCard() {
	const {
		hasAppointment,
		ownerAppointmentConsent,
		confirmationStatus,
		confirmedAtLabel,
		canUpdateConfirmation,
		canSendReminder,
		isUpdatingConfirmation,
		confirmationOptions,
		reminderHistory,
		handleConfirmationToggle,
		handleOpenReminderDialog,
	} = useAppointmentDetailPdpa();

	if (!hasAppointment) return null;

	return (
		<Card size="sm" className="gap-3 rounded-2xl py-4 shadow-none">
			<CardHeader className="flex flex-row items-center justify-between gap-2 px-4">
				<CardTitle className="flex items-center gap-2 text-sm font-semibold">
					{ownerAppointmentConsent ? (
						<ShieldCheck className="size-4 text-primary" aria-hidden="true" />
					) : (
						<ShieldAlert className="size-4 text-warning" aria-hidden="true" />
					)}
					<span>สถานะยืนยันและประวัติการแจ้งเตือน</span>
				</CardTitle>

				{canSendReminder ? (
					<CardAction>
						<Button
							type="button"
							variant="outline"
							size="xs"
							onClick={handleOpenReminderDialog}
							className="gap-1"
						>
							<Send className="size-3" aria-hidden="true" />
							<span>ติดต่อ / ส่งแจ้งเตือน</span>
						</Button>
					</CardAction>
				) : null}
			</CardHeader>

			<CardContent className="flex flex-col gap-3 px-4">
				{!ownerAppointmentConsent ? (
					<AppAlert
						alertType="warning"
						title="เจ้าของสัตว์ไม่ยินยอมรับแจ้งเตือนอัตโนมัติ (PDPA)"
						description="ระบบระงับการส่ง LINE OA, SMS และอีเมลอัตโนมัติ แต่พนักงานยังสามารถโทรติดต่อเพื่อยืนยันนัดหมายและบันทึกผลการติดต่อได้"
					/>
				) : null}

				<div className="flex flex-col gap-2">
					<div className="flex flex-wrap items-center justify-between gap-2">
						<span className="text-xs font-medium text-muted-foreground">
							สถานะการติดต่อยืนยัน (คลิกเปลี่ยนได้ทันที)
						</span>
						{confirmedAtLabel ? (
							<span className="text-xs text-muted-foreground tabular-nums">
								ยืนยันเมื่อ {confirmedAtLabel}
							</span>
						) : null}
					</div>

					<ToggleGroup
						multiple={false}
						value={[confirmationStatus]}
						onValueChange={handleConfirmationToggle}
						className="flex w-full flex-wrap gap-1"
					>
						{confirmationOptions.map((option) => (
							<AppToggleGroupItem
								key={option.value}
								value={option.value}
								size="sm"
								disabled={!canUpdateConfirmation || isUpdatingConfirmation}
							>
								<span>{option.shortLabel}</span>
							</AppToggleGroupItem>
						))}
					</ToggleGroup>
				</div>

				<Separator />

				<div className="flex flex-col gap-2">
					<div className="flex items-center justify-between gap-2">
						<span className="flex items-center gap-1 text-xs font-medium text-muted-foreground">
							<Bell className="size-3" aria-hidden="true" />
							<span>ประวัติการติดต่อและแจ้งเตือน ({reminderHistory.length})</span>
						</span>
					</div>

					{reminderHistory.length === 0 ? (
						<p className="text-xs leading-relaxed text-muted-foreground">
							ยังไม่มีประวัติการติดต่อหรือส่งข้อความแจ้งเตือนสำหรับนัดหมายนี้
						</p>
					) : (
						<div className="flex flex-col gap-2">
							{reminderHistory.map((item) => (
								<div
									key={item.reminderId}
									className="flex flex-col gap-1 rounded-xl bg-muted/40 p-3"
								>
									<div className="flex flex-wrap items-center justify-between gap-2">
										<div className="flex flex-wrap items-center gap-2">
											<Badge variant="outline" className="gap-1">
												<PhoneCall className="size-3" aria-hidden="true" />
												<span>{item.channelLabel}</span>
											</Badge>
											<span className="text-xs font-medium text-foreground">
												{item.reminderTypeLabel}
											</span>
										</div>

										{item.deliveryMeta.tone === "success" ? (
											<SuccessBadge>{item.deliveryMeta.label}</SuccessBadge>
										) : item.deliveryMeta.tone === "info" ? (
											<InfoBadge>{item.deliveryMeta.label}</InfoBadge>
										) : item.deliveryMeta.tone === "warning" ? (
											<WarningBadge>{item.deliveryMeta.label}</WarningBadge>
										) : item.deliveryMeta.tone === "negative" ? (
											<NegativeBadge>{item.deliveryMeta.label}</NegativeBadge>
										) : (
											<GhostBadge>{item.deliveryMeta.label}</GhostBadge>
										)}
									</div>

									<p className="text-sm leading-relaxed text-foreground">
										{item.messageContent}
									</p>

									<div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground tabular-nums">
										<span>ผู้รับ: {item.recipient}</span>
										<span>
											{item.timestampLabel}
											{item.sentByName ? ` · ${item.sentByName}` : ""}
										</span>
									</div>

									{item.lastError ? (
										<span className="text-xs text-warning">
											{item.lastError}
										</span>
									) : null}
								</div>
							))}
						</div>
					)}
				</div>
			</CardContent>
		</Card>
	);
}
