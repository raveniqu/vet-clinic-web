import { ArrowLeft, FileText } from "lucide-react";
import { useAppointmentNewFieldReason } from "#/client/features/appointments/hooks/appointment/use-appointment-new-field-reason";
import { AppAlert } from "#/client/shared/components/app-alert";
import {
	AppFieldLegend,
	AppFieldSet,
} from "#/client/shared/components/app-field";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import { FieldGroup } from "#/client/shared/shadcn/components/ui/field";

export function AppointmentNewFieldReason() {
	const {
		hasDraft,
		form,
		scheduleConflictError,
		handleJumpToScheduleStep,
		handleClearReasonError,
	} = useAppointmentNewFieldReason();

	if (!hasDraft) return null;

	return (
		<AppFieldSet className="gap-4">
			<AppFieldLegend>
				<FileText />
				<span>เหตุผลการนัดหมาย</span>
			</AppFieldLegend>

			{scheduleConflictError ? (
				<AppAlert
					alertType="negative"
					title="ช่วงเวลาที่เลือกไม่สามารถจองได้แล้ว"
					description={scheduleConflictError}
					actions={
						<Button
							type="button"
							variant="outline"
							size="xs"
							onClick={handleJumpToScheduleStep}
						>
							<ArrowLeft aria-hidden="true" />
							<span>กลับไปปรับเวลา (Step 1)</span>
						</Button>
					}
				/>
			) : null}

			<FieldGroup className="gap-4">
				<form.AppField
					name="appointmentReason"
					listeners={{ onChange: handleClearReasonError }}
				>
					{(field) => (
						<field.TextareaField
							label="เหตุผลการนัดหมาย / อาการเบื้องต้น"
							required
							rows={3}
							placeholder="เช่น นัดฉีดวัคซีนประจำปี หรือ อาเจียน 2 ครั้งซึมลง"
							description="ข้อมูลนี้จะแสดงบนการ์ดนัดหมายและใช้เตรียมความพร้อมก่อนเข้าตรวจ"
						/>
					)}
				</form.AppField>

				<form.AppField name="internalNotes">
					{(field) => (
						<field.TextareaField
							label="หมายเหตุภายในคลินิก (ไม่ส่งให้ลูกค้า)"
							rows={2}
							placeholder="ระบุข้อควรระวังหรือข้อมูลประสานงานสำหรับทีมภายใน..."
						/>
					)}
				</form.AppField>
			</FieldGroup>
		</AppFieldSet>
	);
}
