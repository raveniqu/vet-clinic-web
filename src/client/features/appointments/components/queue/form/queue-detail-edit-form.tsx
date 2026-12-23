import { FileEdit } from "lucide-react";
import { useQueueDetailEditForm } from "#/client/features/appointments/hooks/queue/use-queue-detail-edit-form";
import { QUEUE_PRIORITY_OPTIONS } from "#/client/features/appointments/models/queue/queue-forms.model";
import {
	AppFieldLegend,
	AppFieldSet,
} from "#/client/shared/components/app-field";

export function QueueDetailEditForm() {
	const { formId, form, isPending, priorityImpactText, vetOptions } =
		useQueueDetailEditForm();

	return (
		<form
			id={formId}
			className="flex flex-col gap-4"
			onSubmit={(event) => {
				event.preventDefault();
				event.stopPropagation();
				void form.handleSubmit();
			}}
		>
			<AppFieldSet className="gap-4">
				<AppFieldLegend>
					<FileEdit aria-hidden="true" />
					<span>แก้ไขข้อมูลคิวและระดับความเร่งด่วน</span>
				</AppFieldLegend>

				<form.AppField name="priorityLevel">
					{(field) => (
						<field.ToggleGroupField
							label="ระดับความเร่งด่วน"
							disabled={isPending}
							options={QUEUE_PRIORITY_OPTIONS}
							description={priorityImpactText}
						/>
					)}
				</form.AppField>

				<form.AppField name="veterinarianId">
					{(field) => (
						<field.SelectField
							label="สัตวแพทย์ผู้รับผิดชอบ"
							disabled={isPending}
							options={vetOptions}
						/>
					)}
				</form.AppField>

				<form.AppField name="visitReason">
					{(field) => (
						<field.TextareaField
							label="อาการเบื้องต้น / สาเหตุที่มาคลินิก *"
							rows={3}
							disabled={isPending}
							placeholder="ระบุอาการเบื้องต้นหรือรายการตรวจรักษา..."
						/>
					)}
				</form.AppField>

				<form.AppField name="notes">
					{(field) => (
						<field.TextareaField
							label="หมายเหตุเพิ่มเติม"
							rows={3}
							disabled={isPending}
							placeholder="ระบุหมายเหตุสำหรับห้องตรวจหรือจุดคัดกรอง..."
						/>
					)}
				</form.AppField>
			</AppFieldSet>
		</form>
	);
}
