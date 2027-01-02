import { Stethoscope } from "lucide-react";
import { useWalkInIntakeForm } from "#/client/features/appointments/hooks/appointment/use-walk-in-intake-form";
import { APPOINTMENT_PRIORITY_OPTIONS } from "#/client/features/appointments/models/appointment/appointment-walk-in-form.model";
import { AppAlert } from "#/client/shared/components/app-alert";
import {
	AppFieldLabel,
	AppFieldLegend,
	AppFieldSet,
} from "#/client/shared/components/app-field";
import { BUTTON_TRANSLUCENT_IDLE } from "#/client/shared/components/app-link";
import { Button } from "#/client/shared/shadcn/components/ui/button";

export function AppointmentWalkInIntakeForm() {
	const {
		formId,
		form,
		isDisabled,
		selectedPriority,
		priorityImpactText,
		visitReasonPresets,
		applyVisitReasonPreset,
	} = useWalkInIntakeForm();

	const priorityAlertType =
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
			<AppFieldSet className="gap-6">
				<AppFieldLegend>
					<Stethoscope aria-hidden="true" />
					<span>คัดกรองความเร่งด่วนและอาการเบื้องต้น</span>
				</AppFieldLegend>

				<form.AppField name="priorityLevel">
					{(field) => (
						<field.ToggleGroupField
							label="ระดับความเร่งด่วน"
							disabled={isDisabled}
							options={APPOINTMENT_PRIORITY_OPTIONS}
							description={priorityImpactText}
						/>
					)}
				</form.AppField>

				<AppAlert
					alertType={priorityAlertType}
					title="ระบบจะสร้างนัดหมาย Walk-in ของวันนี้และเปิดเวชระเบียนเข้าตรวจทันที"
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

				<form.AppField name="notes">
					{(field) => (
						<field.TextareaField
							label="หมายเหตุสำหรับห้องตรวจ / เคาน์เตอร์ (ถ้ามี)"
							rows={2}
							disabled={isDisabled}
							placeholder="เช่น เจ้าของขอนั่งรอข้างนอก หรือข้อมูลเพิ่มเติมสำหรับสัตวแพทย์..."
						/>
					)}
				</form.AppField>
			</AppFieldSet>
		</form>
	);
}
