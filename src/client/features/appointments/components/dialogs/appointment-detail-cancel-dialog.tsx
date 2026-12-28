import { cn } from "cn";
import { Loader2, Sparkles, XCircle } from "lucide-react";
import { useAppointmentDetailCancelDialog } from "#/client/features/appointments/hooks/appointment/use-appointment-detail-cancel-dialog";
import { AppAlert } from "#/client/shared/components/app-alert";
import { AppFieldLabel } from "#/client/shared/components/app-field";
import { BUTTON_TRANSLUCENT_DESTRUCTIVE_HOVER } from "#/client/shared/components/app-link";
import {
	AlertDialog,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogTitle,
} from "#/client/shared/shadcn/components/ui/alert-dialog";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import { Checkbox } from "#/client/shared/shadcn/components/ui/checkbox";
import { Field, FieldGroup } from "#/client/shared/shadcn/components/ui/field";

export function AppointmentDetailCancelDialog() {
	const {
		isOpen,
		formId,
		form,
		appointment,
		hasPdpaConsent,
		sendCancellationNotice,
		cancellationTypeOptions,
		channelOptions,
		presets,
		isPending,
		applyPresetReason,
		handleOpenChange,
	} = useAppointmentDetailCancelDialog();

	return (
		<AlertDialog open={isOpen} onOpenChange={handleOpenChange}>
			<AlertDialogContent className="sm:max-w-lg">
				<AlertDialogHeader>
					<AlertDialogTitle className="flex items-center gap-2 text-destructive">
						<XCircle className="size-4" aria-hidden="true" />
						<span>ยืนยันยกเลิกนัดหมาย</span>
					</AlertDialogTitle>
					<AlertDialogDescription className="text-sm leading-relaxed">
						ยกเลิกใบนัดหมาย{" "}
						<span className="font-mono font-medium text-foreground">
							{appointment?.appointmentNumber}
						</span>{" "}
						ของ{" "}
						<span className="font-medium text-foreground">
							{appointment?.petName}
						</span>{" "}
						เพื่อคืนช่วงเวลาว่างในตารางตรวจ
					</AlertDialogDescription>
				</AlertDialogHeader>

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
							<FieldGroup className="gap-4">
								<form.AppField name="cancellationType">
									{(field) => (
										<field.SelectField
											label="ประเภทสาเหตุการยกเลิก *"
											disabled={isPending}
											options={cancellationTypeOptions}
										/>
									)}
								</form.AppField>

								<div className="flex flex-col gap-2">
									<span className="flex items-center gap-1 text-xs font-medium text-muted-foreground">
										<Sparkles
											className="size-3 text-primary"
											aria-hidden="true"
										/>
										<span>ข้อความสาเหตุที่ใช้บ่อย</span>
									</span>
									<div className="flex flex-wrap gap-2">
										{presets.map((preset) => (
											<Button
												key={preset}
												type="button"
												variant="outline"
												size="xs"
												disabled={isPending}
												onClick={() => applyPresetReason(preset)}
											>
												{preset}
											</Button>
										))}
									</div>
								</div>

								<form.AppField name="cancellationReason">
									{(field) => (
										<field.TextareaField
											label="รายละเอียดเหตุผลการยกเลิก"
											required
											rows={3}
											disabled={isPending}
											placeholder="ระบุสาเหตุการยกเลิกนัดหมาย..."
										/>
									)}
								</form.AppField>

								{!hasPdpaConsent ? (
									<AppAlert
										alertType="warning"
										title="เจ้าของสัตว์ไม่รับแจ้งเตือนอัตโนมัติ"
										description="ระบบระงับการส่งข้อความแจ้งยกเลิกอัตโนมัติ กรุณาแจ้งลูกค้าทางโทรศัพท์โดยตรง"
									/>
								) : (
									<div className="flex flex-col gap-3">
										<form.AppField name="sendCancellationNotice">
											{(field) => (
												<Field orientation="horizontal" className="gap-3 py-1">
													<Checkbox
														id="detail-cancel-send-notice"
														checked={field.state.value}
														disabled={isPending}
														onCheckedChange={(checked) =>
															field.handleChange(checked === true)
														}
													/>
													<AppFieldLabel
														htmlFor="detail-cancel-send-notice"
														className="text-sm font-normal"
													>
														ส่งข้อความแจ้งการยกเลิกนัดหมายให้เจ้าของสัตว์ทราบ
													</AppFieldLabel>
												</Field>
											)}
										</form.AppField>

										{sendCancellationNotice ? (
											<form.AppField name="noticeChannel">
												{(field) => (
													<field.SelectField
														label="ช่องทางแจ้งเตือน"
														disabled={isPending}
														options={channelOptions}
													/>
												)}
											</form.AppField>
										) : null}
									</div>
								)}
							</FieldGroup>
						</form>
					</form.AppForm>
				) : null}

				<AlertDialogFooter>
					<AlertDialogCancel disabled={isPending} className="bg-transparent">
						ปิด
					</AlertDialogCancel>
					<Button
						type="submit"
						form={formId}
						variant="destructive"
						size="sm"
						disabled={isPending}
						className={cn("gap-2", BUTTON_TRANSLUCENT_DESTRUCTIVE_HOVER)}
					>
						{isPending ? (
							<>
								<Loader2 className="size-4 animate-spin" aria-hidden="true" />
								<span>กำลังยกเลิก...</span>
							</>
						) : (
							<span>ยืนยันยกเลิกนัดหมาย</span>
						)}
					</Button>
				</AlertDialogFooter>
			</AlertDialogContent>
		</AlertDialog>
	);
}
