import { FileText } from "lucide-react";
import { useAppointmentBookingSheet } from "#/client/features/appointments/hooks/use-appointment-booking-sheet";
import {
	AppFieldDescription,
	AppFieldError,
	AppFieldLabel,
	AppFieldLegend,
	AppFieldSet,
} from "#/client/shared/components/app-field";
import { Checkbox } from "#/client/shared/shadcn/components/ui/checkbox";
import { Field, FieldGroup } from "#/client/shared/shadcn/components/ui/field";
import { Textarea } from "#/client/shared/shadcn/components/ui/textarea";

export function BookingNotesSection() {
	const {
		isEdit,
		draft,
		reasonError,
		handleReasonChange,
		handleInternalNotesChange,
		handleConfirmImmediatelyChange,
	} = useAppointmentBookingSheet();

	if (!draft) return null;

	return (
		<AppFieldSet className="gap-4">
			<AppFieldLegend className="flex items-center gap-2">
				<FileText className="size-4 text-primary" aria-hidden="true" />
				<span>อาการ / เหตุผลการนัดหมายและหมายเหตุ</span>
			</AppFieldLegend>

			<FieldGroup className="gap-4">
				<Field data-invalid={Boolean(reasonError)} className="gap-2">
					<AppFieldLabel htmlFor="booking-reason">
						เหตุผลการนัดหมาย / อาการเบื้องต้น{" "}
						<span className="text-destructive">*</span>
					</AppFieldLabel>
					<Textarea
						id="booking-reason"
						rows={2}
						value={draft.appointmentReason}
						onChange={(e) => handleReasonChange(e.target.value)}
						placeholder="เช่น นัดฉีดวัคซีนประจำปี หรือ อาเจียน 2 ครั้งซึมลง"
						aria-invalid={Boolean(reasonError)}
						aria-describedby={reasonError ? "booking-reason-error" : undefined}
					/>
					{reasonError ? (
						<AppFieldError id="booking-reason-error">
							{reasonError}
						</AppFieldError>
					) : null}
				</Field>

				<Field className="gap-2">
					<AppFieldLabel htmlFor="booking-internal-notes">
						หมายเหตุภายในคลินิก (ไม่ส่งให้ลูกค้า)
					</AppFieldLabel>
					<Textarea
						id="booking-internal-notes"
						rows={2}
						value={draft.internalNotes}
						onChange={(e) => handleInternalNotesChange(e.target.value)}
						placeholder="เช่น เตรียมกรงขนาดใหญ่ / แจ้งเจ้าของงดน้ำงดอาหาร 8 ชม."
					/>
				</Field>

				{!isEdit ? (
					<Field orientation="horizontal" className="gap-2">
						<Checkbox
							id="booking-confirm-immediately"
							checked={draft.confirmImmediately}
							onCheckedChange={(checked) =>
								handleConfirmImmediatelyChange(checked === true)
							}
						/>
						<div className="flex flex-col gap-2">
							<AppFieldLabel
								htmlFor="booking-confirm-immediately"
								className="text-sm font-medium"
							>
								ยืนยันนัดหมายทันทีหลังบันทึก (Confirmed)
							</AppFieldLabel>
							<AppFieldDescription>
								เหมาะสำหรับนัดที่ลูกค้าตกลงเวลาเรียบร้อยแล้วที่หน้าเคาน์เตอร์หรือทางโทรศัพท์
							</AppFieldDescription>
						</div>
					</Field>
				) : null}
			</FieldGroup>
		</AppFieldSet>
	);
}
