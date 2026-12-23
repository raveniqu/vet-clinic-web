import { Stethoscope } from "lucide-react";
import { useWalkInIntakeForm } from "#/client/features/appointments/hooks/queue/use-walk-in-intake-form";
import { QUEUE_PRIORITY_OPTIONS } from "#/client/features/appointments/models/queue/queue-forms.model";
import { AppAlert } from "#/client/shared/components/app-alert";
import {
	AppFieldLabel,
	AppFieldLegend,
	AppFieldSet,
} from "#/client/shared/components/app-field";
import { BUTTON_TRANSLUCENT_IDLE } from "#/client/shared/components/app-link";
import { Button } from "#/client/shared/shadcn/components/ui/button";

export function WalkInIntakeForm() {
	const {
		formId,
		form,
		isDisabled,
		selectedPriority,
		priorityImpactText,
		positionEstimate,
		vetOptions,
		visitReasonPresets,
		applyVisitReasonPreset,
	} = useWalkInIntakeForm();

	const positionAlertType =
		selectedPriority === "EMERGENCY"
			? "negative"
			: selectedPriority === "URGENT"
				? "warning"
				: "info";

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
			<AppFieldSet className="gap-8">
				<AppFieldLegend>
					<Stethoscope aria-hidden="true" />
					<span>คัดกรองความเร่งด่วนและอาการเบื้องต้น</span>
				</AppFieldLegend>

				<form.AppField name="priorityLevel">
					{(field) => (
						<field.ToggleGroupField
							label="ระดับความเร่งด่วน"
							disabled={isDisabled}
							options={QUEUE_PRIORITY_OPTIONS}
							description={priorityImpactText}
						/>
					)}
				</form.AppField>

				<AppAlert
					alertType={positionAlertType}
					title={`ประมาณการลำดับคิวในกลุ่มรอเรียก: คิวที่ ${positionEstimate.waitingRank} จากทั้งหมด ${positionEstimate.totalWaitingAfterAdd} คิว`}
					description={priorityImpactText}
				/>

				<div className="flex flex-col gap-2">
					<AppFieldLabel>อาการหรือสาเหตุที่พบบ่อย</AppFieldLabel>
					<div className="flex flex-wrap gap-2">
						{visitReasonPresets.map((preset) => (
							<Button
								key={preset}
								type="button"
								variant="ghost"
								className={BUTTON_TRANSLUCENT_IDLE}
								size="sm"
								disabled={isDisabled}
								onClick={() => applyVisitReasonPreset(preset)}
							>
								{preset}
							</Button>
						))}
					</div>
				</div>

				<form.AppField name="visitReason">
					{(field) => (
						<field.TextareaField
							label="อาการเบื้องต้น / สาเหตุที่มาคลินิก *"
							rows={3}
							disabled={isDisabled}
							placeholder="ระบุอาการที่สังเกตได้ ระยะเวลา หรือความต้องการรับบริการ..."
						/>
					)}
				</form.AppField>

				<form.AppField name="veterinarianId">
					{(field) => (
						<field.SelectField
							label="มอบหมายสัตวแพทย์ผู้ตรวจ"
							disabled={isDisabled}
							options={vetOptions}
						/>
					)}
				</form.AppField>

				<form.AppField name="notes">
					{(field) => (
						<field.TextareaField
							label="หมายเหตุสำหรับห้องตรวจ / เคาน์เตอร์ (ถ้ามี)"
							rows={2}
							disabled={isDisabled}
							placeholder="เช่น เจ้าของขอนั่งรอข้างนอก โทรเรียกเมื่อถึงคิว..."
						/>
					)}
				</form.AppField>
			</AppFieldSet>
		</form>
	);
}
