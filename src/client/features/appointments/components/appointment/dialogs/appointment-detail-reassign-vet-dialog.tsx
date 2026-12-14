import { Loader2, UserCog } from "lucide-react";
import { useAppointmentDetailReassignVetDialog } from "#/client/features/appointments/hooks/appointment/use-appointment-detail-reassign-vet-dialog";
import { AppAlert } from "#/client/shared/components/app-alert";
import { AppFieldLabel } from "#/client/shared/components/app-field";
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
import { Field, FieldGroup } from "#/client/shared/shadcn/components/ui/field";
import {
	Item,
	ItemContent,
	ItemDescription,
	ItemTitle,
} from "#/client/shared/shadcn/components/ui/item";

export function AppointmentDetailReassignVetDialog() {
	const {
		isOpen,
		formId,
		form,
		appointment,
		slotSummary,
		currentVetLabel,
		vetOptions,
		hasAnyAvailableVet,
		hasPdpaConsent,
		sendNoticeIfConsented,
		channelOptions,
		isPending,
		closeDialog,
		handleOpenChange,
	} = useAppointmentDetailReassignVetDialog();

	return (
		<Dialog open={isOpen} onOpenChange={handleOpenChange}>
			<DialogContent className="sm:max-w-lg">
				<DialogHeader>
					<DialogTitle className="flex items-center gap-2">
						<UserCog className="size-4 text-primary" aria-hidden="true" />
						<span>เปลี่ยนสัตวแพทย์ผู้ตรวจ (คงวัน-เวลาเดิม)</span>
					</DialogTitle>
					<DialogDescription className="text-sm leading-relaxed">
						ใช้เมื่อต้องการโอนย้ายเคสให้สัตวแพทย์ท่านอื่นรับตรวจแทนโดยยังคงกำหนดวันและเวลาเดิม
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
							<Item variant="muted" className="p-4">
								<ItemContent className="gap-1">
									<ItemTitle className="text-sm font-semibold">
										{appointment.petName} · {appointment.appointmentNumber}
									</ItemTitle>
									<ItemDescription className="text-xs leading-relaxed tabular-nums">
										กำหนดการ: {slotSummary} · ปัจจุบัน: {currentVetLabel}
									</ItemDescription>
								</ItemContent>
							</Item>

							{!hasAnyAvailableVet ? (
								<AppAlert
									alertType="warning"
									title="ไม่พบสัตวแพทย์ท่านอื่นที่ว่างในช่วงเวลานี้"
									description="สัตวแพทย์ทุกท่านมีตารางนัดซ้อน ลางาน หรือไม่ได้เข้าเวรในช่วงเวลานี้ กรุณาใช้เมนู เลื่อนนัดหมาย เพื่อย้ายช่วงเวลาแทน"
								/>
							) : null}

							<FieldGroup className="gap-4">
								<form.AppField name="newVeterinarianId">
									{(field) => (
										<field.SelectField
											label="สัตวแพทย์ผู้รับช่วงตรวจต่อ *"
											disabled={isPending || !hasAnyAvailableVet}
											options={vetOptions}
										/>
									)}
								</form.AppField>

								<form.AppField name="reason">
									{(field) => (
										<field.TextareaField
											label="เหตุผลในการเปลี่ยนสัตวแพทย์"
											rows={2}
											disabled={isPending}
											placeholder="เช่น หมอเจ้าของเคสติดภารกิจฉุกเฉิน จึงขอโอนย้ายเคส..."
										/>
									)}
								</form.AppField>

								{!hasPdpaConsent ? (
									<AppAlert
										alertType="warning"
										title="เจ้าของสัตว์ไม่ยินยอมรับแจ้งเตือนอัตโนมัติ (PDPA)"
										description="ระบบระงับการส่งข้อความแจ้งเปลี่ยนหมออัตโนมัติ หากจำเป็นกรุณาโทรแจ้งลูกค้าด้วยตนเอง"
									/>
								) : (
									<div className="flex flex-col gap-3">
										<form.AppField name="sendNoticeIfConsented">
											{(field) => (
												<Field orientation="horizontal" className="gap-3 py-1">
													<Checkbox
														id="detail-reassign-send-notice"
														checked={field.state.value}
														disabled={isPending}
														onCheckedChange={(checked) =>
															field.handleChange(checked === true)
														}
													/>
													<AppFieldLabel
														htmlFor="detail-reassign-send-notice"
														className="text-sm font-normal"
													>
														แจ้งเปลี่ยนแปลงสัตวแพทย์ให้เจ้าของสัตว์ทราบ
													</AppFieldLabel>
												</Field>
											)}
										</form.AppField>

										{sendNoticeIfConsented ? (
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
						disabled={isPending || !hasAnyAvailableVet}
						className="gap-2"
					>
						{isPending ? (
							<>
								<Loader2 className="size-4 animate-spin" aria-hidden="true" />
								<span>กำลังบันทึก...</span>
							</>
						) : (
							<span>ยืนยันเปลี่ยนสัตวแพทย์</span>
						)}
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}
