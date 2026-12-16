import {
	Bell,
	MessageCircle,
	PhoneCall,
	Send,
	ShieldAlert,
	ShieldCheck,
} from "lucide-react";
import { useAppointmentDetailPdpa } from "#/client/features/appointments/hooks/appointment/use-appointment-detail-pdpa";
import { AppAlert } from "#/client/shared/components/app-alert";
import {
	GhostBadge,
	InfoBadge,
	NegativeBadge,
	SuccessBadge,
	WarningBadge,
} from "#/client/shared/components/app-badge";
import {
	AppCard,
	AppCardAction,
	AppCardContent,
	AppCardHeader,
	AppCardTitle,
} from "#/client/shared/components/app-card";
import { BUTTON_TRANSLUCENT_HOVER } from "#/client/shared/components/app-link";
import { AppToggleGroupItem } from "#/client/shared/components/app-toggle-group";
import { Badge } from "#/client/shared/shadcn/components/ui/badge";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import {
	Item,
	ItemActions,
	ItemContent,
	ItemDescription,
	ItemFooter,
	ItemGroup,
	ItemHeader,
	ItemTitle,
} from "#/client/shared/shadcn/components/ui/item";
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
		<AppCard>
			<AppCardHeader>
				<AppCardTitle>
					{ownerAppointmentConsent ? (
						<ShieldCheck className="size-4 text-primary" aria-hidden="true" />
					) : (
						<ShieldAlert className="size-4 text-warning" aria-hidden="true" />
					)}
					<span>สถานะยืนยันและประวัติการแจ้งเตือน</span>
				</AppCardTitle>

				{canSendReminder ? (
					<AppCardAction>
						<Button
							type="button"
							variant="ghost"
							size="xs"
							onClick={handleOpenReminderDialog}
							className={BUTTON_TRANSLUCENT_HOVER}
						>
							<Send aria-hidden="true" />
							<span>ติดต่อ / ส่งแจ้งเตือน</span>
						</Button>
					</AppCardAction>
				) : null}
			</AppCardHeader>

			<AppCardContent>
				{!ownerAppointmentConsent ? (
					<AppAlert
						alertType="warning"
						title="เจ้าของสัตว์ไม่ยินยอมรับแจ้งเตือนอัตโนมัติ"
						description="ระบบระงับการส่งข้อความ LINE OA อัตโนมัติ โปรดโทรติดต่อเจ้าของโดยตรงเพื่อยืนยันนัดหมายและบันทึกผลการติดต่อ"
					/>
				) : null}

				<div className="flex flex-col gap-4">
					<div className="flex flex-wrap items-center justify-between gap-2">
						<span className="text-sm font-medium text-muted-foreground">
							สถานะการติดต่อยืนยัน (คลิกเปลี่ยนได้ทันที)
						</span>
						{confirmedAtLabel ? (
							<span className="text-sm text-muted-foreground tabular-nums">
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

				<div className="flex flex-col gap-4">
					<div className="flex items-center justify-between gap-2">
						<span className="flex items-center gap-1 text-sm font-medium text-muted-foreground">
							<Bell className="size-3" aria-hidden="true" />
							<span>ประวัติการติดต่อและแจ้งเตือน ({reminderHistory.length})</span>
						</span>
					</div>

					{reminderHistory.length === 0 ? (
						<p className="text-sm leading-relaxed text-muted-foreground">
							ยังไม่มีประวัติการติดต่อหรือส่งข้อความแจ้งเตือนสำหรับนัดหมายนี้
						</p>
					) : (
						<ItemGroup>
							{reminderHistory.map((item) => (
								<Item
									variant="outline"
									key={item.reminderId}
									className="flex flex-col items-start"
								>
									<ItemHeader className="flex w-full flex-wrap items-center justify-between">
										<ItemTitle className="flex flex-wrap items-center gap-2">
											<Badge variant="outline" className="gap-1">
												{item.channel === "LINE_OA" ? (
													<MessageCircle
														className="size-3"
														aria-hidden="true"
													/>
												) : (
													<PhoneCall className="size-3" aria-hidden="true" />
												)}
												<span>{item.channelLabel}</span>
											</Badge>
											<span className="text-sm font-medium text-foreground">
												{item.reminderTypeLabel}
											</span>
										</ItemTitle>

										<ItemActions>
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
										</ItemActions>
									</ItemHeader>

									<ItemContent>
										<ItemDescription className="leading-relaxed text-foreground">
											{item.messageContent}
										</ItemDescription>
									</ItemContent>

									<ItemFooter>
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
									</ItemFooter>
								</Item>
							))}
						</ItemGroup>
					)}
				</div>
			</AppCardContent>
		</AppCard>
	);
}
