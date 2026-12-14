import { Check, Copy, PhoneCall } from "lucide-react";
import { useAppointmentRecallContactDialog } from "#/client/features/appointments/hooks/appointment/use-appointment-recall-contact-dialog";
import { AppAlert } from "#/client/shared/components/app-alert";
import { AppFieldLabel } from "#/client/shared/components/app-field";
import { BUTTON_TRANSLUCENT_IDLE } from "#/client/shared/components/app-link";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import { Checkbox } from "#/client/shared/shadcn/components/ui/checkbox";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "#/client/shared/shadcn/components/ui/dialog";
import {
	Item,
	ItemContent,
	ItemDescription,
	ItemTitle,
} from "#/client/shared/shadcn/components/ui/item";

export function AppointmentRecallContactDialog() {
	const {
		isOpen,
		contactTarget,
		form,
		presets,
		isPhoneCopied,
		isSubmitting,
		handleDialogOpenChange,
		handleApplyPreset,
		handleCopyPhone,
		closeDialog,
	} = useAppointmentRecallContactDialog();

	return (
		<Dialog open={isOpen} onOpenChange={handleDialogOpenChange}>
			<DialogContent className="sm:max-w-lg">
				<DialogHeader>
					<DialogTitle className="flex items-center gap-2">
						<PhoneCall className="size-4 text-primary" aria-hidden="true" />
						<span>บันทึกผลการติดต่อลูกค้า</span>
					</DialogTitle>
					<DialogDescription className="leading-relaxed">
						บันทึกผลการโทรหรือการประสานงานสำหรับ{" "}
						<span className="font-medium text-foreground">
							{contactTarget?.petName ?? "-"}
						</span>{" "}
						(เจ้าของ: {contactTarget?.ownerName ?? "-"})
					</DialogDescription>
				</DialogHeader>

				{contactTarget ? (
					<div className="flex flex-col gap-4">
						<Item variant="muted" size="sm" className="gap-3 px-4 py-3">
							<ItemContent className="gap-1">
								<div className="flex flex-wrap items-center justify-between gap-2">
									<ItemTitle className="text-sm font-medium">
										{contactTarget.itemSummary}
									</ItemTitle>
									{contactTarget.formattedPhone !== "-" ? (
										<Button
											type="button"
											variant="outline"
											size="xs"
											onClick={handleCopyPhone}
											className="tabular-nums"
										>
											{isPhoneCopied ? (
												<Check
													className="size-3 text-emerald-600"
													aria-hidden="true"
												/>
											) : (
												<Copy className="size-3" aria-hidden="true" />
											)}
											<span>
												{isPhoneCopied
													? "คัดลอกแล้ว"
													: contactTarget.formattedPhone}
											</span>
										</Button>
									) : null}
								</div>
								{contactTarget.currentNote ? (
									<ItemDescription className="text-xs leading-relaxed">
										บันทึกล่าสุด: {contactTarget.currentNote}
									</ItemDescription>
								) : null}
							</ItemContent>
						</Item>

						{!contactTarget.hasPdpaConsent ? (
							<AppAlert
								alertType="warning"
								title="ลูกค้าไม่ยินยอมรับข้อความแจ้งเตือนอัตโนมัติ (PDPA)"
								description="กรุณาโทรติดต่อด้วยตนเองและบันทึกผลที่นี่ งดการส่งข้อความ LINE OA หรือ SMS อัตโนมัติ"
							/>
						) : null}

						<div className="flex flex-col gap-2">
							<p className="text-xs font-medium text-muted-foreground">
								ข้อความสำเร็จรูป (กดเพื่อเลือกใช้)
							</p>
							<div className="flex flex-wrap gap-2">
								{presets.map((preset) => (
									<Button
										key={preset}
										type="button"
										variant="ghost"
										size="xs"
										className={BUTTON_TRANSLUCENT_IDLE}
										disabled={isSubmitting}
										onClick={() => handleApplyPreset(preset)}
									>
										{preset}
									</Button>
								))}
							</div>
						</div>

						<form
							onSubmit={(event) => {
								event.preventDefault();
								event.stopPropagation();
								void form.handleSubmit();
							}}
							className="flex flex-col gap-4"
						>
							<form.AppField name="note">
								{(field) => (
									<field.TextareaField
										label="รายละเอียดผลการติดต่อ"
										required
										rows={3}
										disabled={isSubmitting}
										placeholder="ระบุผลการโทร คุยกับเจ้าของ หรือกำหนดการนัดหมายเพิ่มเติม..."
									/>
								)}
							</form.AppField>

							{contactTarget.kind === "FOLLOW_UP" ? (
								<form.AppField name="markAsCompleted">
									{(field) => (
										<Item
											variant="outline"
											size="sm"
											className="items-start gap-3 px-4 py-3"
										>
											<Checkbox
												id={field.name}
												checked={Boolean(field.state.value)}
												disabled={isSubmitting}
												onCheckedChange={(checked) =>
													field.handleChange(checked === true)
												}
												className="mt-1"
											/>
											<div className="flex flex-1 flex-col gap-1">
												<AppFieldLabel
													htmlFor={field.name}
													className="cursor-pointer"
												>
													ปิดเคสการติดตามนี้เป็นเสร็จสิ้นทันที
												</AppFieldLabel>
												<p className="text-xs leading-relaxed text-muted-foreground">
													{contactTarget.followUpType === "PHONE_CHECK"
														? "แนะนำสำหรับรายการโทรติดตามอาการ: เมื่อบันทึกผลโทรแล้ว ระบบจะย้ายรายการไปยังประวัติที่เสร็จสิ้น"
														: "เลือกเมื่อติดตามผลเสร็จสิ้นแล้วและไม่จำเป็นต้องนัดหมายเข้าคลินิกเพิ่มเติม"}
												</p>
											</div>
										</Item>
									)}
								</form.AppField>
							) : null}

							<DialogFooter className="gap-2">
								<Button
									type="button"
									variant="outline"
									size="sm"
									disabled={isSubmitting}
									onClick={closeDialog}
								>
									ยกเลิก
								</Button>
								<form.AppForm>
									<form.Subscribe
										selector={(state) => state.values.markAsCompleted}
									>
										{(markAsCompleted) => (
											<form.SubmitButton size="sm" loadingLabel="กำลังบันทึก...">
												{contactTarget.kind === "FOLLOW_UP" && markAsCompleted
													? "บันทึกผลโทรและปิดเคส"
													: "บันทึกผลการติดต่อ"}
											</form.SubmitButton>
										)}
									</form.Subscribe>
								</form.AppForm>
							</DialogFooter>
						</form>
					</div>
				) : null}
			</DialogContent>
		</Dialog>
	);
}
