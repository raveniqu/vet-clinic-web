import { Bell, Send, ShieldAlert, ShieldCheck } from "lucide-react";
import { useDetailPdpaReminder } from "#/client/features/appointments-old/hooks/use-detail-pdpa-reminder";
import {
	GhostBadge,
	InfoBadge,
	NegativeBadge,
	SuccessBadge,
	WarningBadge,
} from "#/client/shared/components/app-badge";
import {
	AppFieldLabel,
	AppFieldLegend,
	AppFieldSet,
} from "#/client/shared/components/app-field";
import {
	AppSelectContent,
	AppSelectTrigger,
} from "#/client/shared/components/app-select";
import {
	Alert,
	AlertDescription,
	AlertTitle,
} from "#/client/shared/shadcn/components/ui/alert";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import { Field, FieldGroup } from "#/client/shared/shadcn/components/ui/field";
import {
	Item,
	ItemContent,
	ItemDescription,
	ItemTitle,
} from "#/client/shared/shadcn/components/ui/item";
import {
	Select,
	SelectGroup,
	SelectItem,
	SelectValue,
} from "#/client/shared/shadcn/components/ui/select";
import { Textarea } from "#/client/shared/shadcn/components/ui/textarea";
import type { ReminderTypeDto } from "#/shared/schemas/appointments-old.schema";

const REMINDER_TYPE_OPTIONS: { value: ReminderTypeDto; label: string }[] = [
	{ value: "CONFIRMATION_FOLLOW_UP", label: "ติดตามยืนยันนัด" },
	{ value: "BEFORE_APPOINTMENT", label: "แจ้งเตือนก่อนวันนัด" },
	{ value: "APPOINTMENT_UPDATE", label: "แจ้งเปลี่ยนนัดหมาย" },
];

export function DetailPdpaReminderSection() {
	const {
		appointment,
		permissions,
		confirmationOptions,
		handleConfirmationChange,
		reminders,
		reminderType,
		setReminderType,
		reminderChannel,
		setReminderChannel,
		reminderChannelOptions,
		reminderMessage,
		setReminderMessage,
		handleSendReminder,
	} = useDetailPdpaReminder();

	if (!appointment) return null;

	return (
		<AppFieldSet className="gap-4">
			<div className="flex flex-wrap items-center justify-between gap-2">
				<AppFieldLegend className="flex items-center gap-2">
					<Bell className="size-4 text-primary" aria-hidden="true" />
					<span>การยืนยันนัด สิทธิ์ PDPA และประวัติแจ้งเตือน</span>
				</AppFieldLegend>

				{appointment.ownerAppointmentConsent ? (
					<SuccessBadge>
						<ShieldCheck aria-hidden="true" />
						<span>ยินยอมแจ้งเตือน PDPA</span>
					</SuccessBadge>
				) : (
					<GhostBadge>
						<ShieldAlert aria-hidden="true" />
						<span>ไม่ยินยอมรับแจ้งเตือนอัตโนมัติ</span>
					</GhostBadge>
				)}
			</div>

			{!appointment.ownerAppointmentConsent ? (
				<Alert className="gap-2 has-[>svg]:gap-x-4">
					<ShieldAlert className="size-4" aria-hidden="true" />
					<AlertTitle className="text-sm font-semibold">
						PDPA Appointment Consent = ปฏิเสธ
					</AlertTitle>
					<AlertDescription className="text-sm leading-relaxed">
						ระบบบล็อกการส่งแจ้งเตือนอัตโนมัติผ่าน LINE OA, SMS และอีเมล
						พนักงานสามารถบันทึกผลการโทรติดต่อด้วยตนเอง (Phone) เท่านั้น
					</AlertDescription>
				</Alert>
			) : null}

			<FieldGroup className="gap-4">
				<Field className="gap-2">
					<AppFieldLabel htmlFor="detail-confirmation-status">
						ผลการติดตามยืนยันจากเจ้าของ
					</AppFieldLabel>
					<Select
						items={confirmationOptions}
						value={appointment.confirmationStatus}
						onValueChange={handleConfirmationChange}
						disabled={!permissions?.canUpdateConfirmation}
					>
						<AppSelectTrigger
							id="detail-confirmation-status"
							className="w-full"
						>
							<SelectValue />
						</AppSelectTrigger>
						<AppSelectContent>
							<SelectGroup>
								{confirmationOptions.map((option) => (
									<SelectItem key={option.value} value={option.value}>
										{option.label}
									</SelectItem>
								))}
							</SelectGroup>
						</AppSelectContent>
					</Select>
				</Field>

				{permissions?.canSendReminder ? (
					<div className="flex flex-col gap-4 rounded-xl bg-muted/40 p-4">
						<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
							<Field className="gap-2">
								<AppFieldLabel htmlFor="detail-reminder-type">
									ประเภทการแจ้งเตือน
								</AppFieldLabel>
								<Select
									items={REMINDER_TYPE_OPTIONS}
									value={reminderType}
									onValueChange={(val) => {
										if (val) setReminderType(val as ReminderTypeDto);
									}}
								>
									<AppSelectTrigger
										id="detail-reminder-type"
										className="w-full"
									>
										<SelectValue />
									</AppSelectTrigger>
									<AppSelectContent>
										<SelectGroup>
											{REMINDER_TYPE_OPTIONS.map((option) => (
												<SelectItem key={option.value} value={option.value}>
													{option.label}
												</SelectItem>
											))}
										</SelectGroup>
									</AppSelectContent>
								</Select>
							</Field>

							<Field className="gap-2">
								<AppFieldLabel htmlFor="detail-reminder-channel">
									ช่องทางติดต่อ
								</AppFieldLabel>
								<Select
									items={reminderChannelOptions}
									value={reminderChannel}
									onValueChange={(val) => {
										if (val) {
											setReminderChannel(val as typeof reminderChannel);
										}
									}}
								>
									<AppSelectTrigger
										id="detail-reminder-channel"
										className="w-full"
									>
										<SelectValue />
									</AppSelectTrigger>
									<AppSelectContent>
										<SelectGroup>
											{reminderChannelOptions.map((option) => (
												<SelectItem
													key={option.value}
													value={option.value}
													disabled={option.disabled}
												>
													{option.label}
												</SelectItem>
											))}
										</SelectGroup>
									</AppSelectContent>
								</Select>
							</Field>
						</div>

						<Field className="gap-2">
							<AppFieldLabel htmlFor="detail-reminder-message">
								ข้อความแจ้งเตือน / บันทึกผลการโทร
							</AppFieldLabel>
							<Textarea
								id="detail-reminder-message"
								rows={2}
								value={reminderMessage}
								onChange={(e) => setReminderMessage(e.target.value)}
							/>
						</Field>

						<div className="flex justify-end">
							<Button
								type="button"
								variant="outline"
								size="sm"
								disabled={reminderMessage.trim().length === 0}
								onClick={handleSendReminder}
							>
								<Send data-icon="inline-start" aria-hidden="true" />
								<span>
									{reminderChannel === "PHONE" ? "บันทึกการโทรติดต่อ" : "ส่งแจ้งเตือน"}
								</span>
							</Button>
						</div>
					</div>
				) : null}
			</FieldGroup>

			{reminders.length > 0 ? (
				<div className="flex flex-col gap-2">
					<span className="text-xs font-semibold text-muted-foreground">
						ประวัติการติดต่อและแจ้งเตือน ({reminders.length})
					</span>
					{reminders.map((rem) => (
						<Item key={rem.reminderId} variant="outline" className="gap-2 p-3">
							<ItemContent className="gap-2">
								<ItemTitle className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold">
									<span>
										{rem.typeLabel} · {rem.channelLabel} ({rem.recipient})
									</span>
									{rem.deliveryMeta.tone === "success" ? (
										<SuccessBadge>{rem.deliveryMeta.label}</SuccessBadge>
									) : rem.deliveryMeta.tone === "info" ? (
										<InfoBadge>{rem.deliveryMeta.label}</InfoBadge>
									) : rem.deliveryMeta.tone === "warning" ? (
										<WarningBadge>{rem.deliveryMeta.label}</WarningBadge>
									) : rem.deliveryMeta.tone === "negative" ? (
										<NegativeBadge>{rem.deliveryMeta.label}</NegativeBadge>
									) : (
										<GhostBadge>{rem.deliveryMeta.label}</GhostBadge>
									)}
								</ItemTitle>
								<ItemDescription className="line-clamp-none text-sm leading-relaxed">
									{rem.messageContent}
								</ItemDescription>
								{rem.lastError ? (
									<span className="text-xs text-destructive">
										{rem.lastError}
									</span>
								) : null}
							</ItemContent>
						</Item>
					))}
				</div>
			) : null}
		</AppFieldSet>
	);
}
