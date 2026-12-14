import { Loader2, Send, Sparkles } from "lucide-react";
import { useAppointmentDetailReminderDialog } from "#/client/features/appointments/hooks/appointment/use-appointment-detail-reminder-dialog";
import { AppAlert } from "#/client/shared/components/app-alert";
import { BUTTON_TRANSLUCENT_IDLE } from "#/client/shared/components/app-link";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "#/client/shared/shadcn/components/ui/dialog";
import { FieldGroup } from "#/client/shared/shadcn/components/ui/field";

export function AppointmentDetailReminderDialog() {
	const {
		isOpen,
		formId,
		form,
		appointment,
		hasPdpaConsent,
		selectedChannel,
		reminderTypeOptions,
		channelOptions,
		presets,
		isPending,
		applyPreset,
		closeDialog,
		handleOpenChange,
	} = useAppointmentDetailReminderDialog();

	return (
		<Dialog open={isOpen} onOpenChange={handleOpenChange}>
			<DialogContent className="sm:max-w-lg">
				<DialogHeader>
					<DialogTitle className="flex items-center gap-2">
						<Send className="size-4 text-primary" aria-hidden="true" />
						<span>บันทึกการติดต่อ / ส่งข้อความแจ้งเตือน</span>
					</DialogTitle>
					<DialogDescription className="text-sm leading-relaxed">
						สำหรับ{" "}
						<span className="font-medium text-foreground">
							{appointment?.petName}
						</span>{" "}
						({appointment?.ownerName} · {appointment?.ownerPhone})
					</DialogDescription>
				</DialogHeader>

				{appointment ? (
					<form.AppForm>
						<form
							id={formId}
							className="flex flex-col gap-4"
							onSubmit={(event) => {
								event.preventDefault();
								event.stopPropagation();
								void form.handleSubmit();
							}}
						>
							{!hasPdpaConsent ? (
								<AppAlert
									alertType="warning"
									title="ไม่ยินยอมรับข้อความอัตโนมัติ (PDPA)"
									description="ระบบอนุญาตเฉพาะช่องทาง โทรศัพท์แจ้ง (PHONE) เพื่อบันทึกผลการโทรติดต่อกับเจ้าของสัตว์เลี้ยงโดยตรง"
								/>
							) : null}

							<FieldGroup className="gap-4">
								<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
									<form.AppField name="channel">
										{(field) => (
											<field.SelectField
												label="ช่องทางติดต่อ *"
												disabled={isPending}
												options={channelOptions}
											/>
										)}
									</form.AppField>

									<form.AppField name="reminderType">
										{(field) => (
											<field.SelectField
												label="วัตถุประสงค์การติดต่อ *"
												disabled={isPending}
												options={reminderTypeOptions}
											/>
										)}
									</form.AppField>
								</div>

								<div className="flex flex-col gap-2">
									<span className="flex items-center gap-1 text-xs font-medium text-muted-foreground">
										<Sparkles
											className="size-3 text-primary"
											aria-hidden="true"
										/>
										<span>ข้อความสำเร็จรูป</span>
									</span>
									<div className="flex flex-wrap gap-2">
										{presets.map((preset) => (
											<Button
												key={preset.key}
												type="button"
												variant="ghost"
												size="xs"
												className={BUTTON_TRANSLUCENT_IDLE}
												disabled={isPending}
												onClick={() => applyPreset(preset)}
											>
												{preset.label}
											</Button>
										))}
									</div>
								</div>

								<form.AppField name="messageContent">
									{(field) => (
										<field.TextareaField
											label={
												selectedChannel === "PHONE"
													? "สรุปผลการโทรติดต่อ"
													: "ข้อความที่จะส่งให้เจ้าของสัตว์เลี้ยง"
											}
											required
											rows={4}
											disabled={isPending}
											placeholder="พิมพ์ข้อความแจ้งเตือนหรือบันทึกผลการโทรติดต่อ..."
										/>
									)}
								</form.AppField>
							</FieldGroup>
						</form>
					</form.AppForm>
				) : null}

				<DialogFooter>
					<Button
						type="button"
						variant="outline"
						size="sm"
						disabled={isPending}
						onClick={closeDialog}
					>
						ยกเลิก
					</Button>
					<Button
						type="submit"
						form={formId}
						size="sm"
						disabled={isPending}
						className="gap-2"
					>
						{isPending ? (
							<>
								<Loader2 className="size-4 animate-spin" aria-hidden="true" />
								<span>กำลังบันทึก...</span>
							</>
						) : (
							<span>
								{selectedChannel === "PHONE"
									? "บันทึกผลการโทรติดต่อ"
									: "ส่งข้อความแจ้งเตือน"}
							</span>
						)}
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}
