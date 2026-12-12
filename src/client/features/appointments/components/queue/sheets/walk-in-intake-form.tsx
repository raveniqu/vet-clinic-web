import { AlertTriangle, Clock, Siren, Stethoscope } from "lucide-react";
import { useWalkInIntakeForm } from "#/client/features/appointments/hooks/queue/use-walk-in-intake-form";
import { AppAlert } from "#/client/shared/components/app-alert";
import {
	AppFieldDescription,
	AppFieldLabel,
	AppFieldLegend,
	AppFieldSet,
} from "#/client/shared/components/app-field";
import { BUTTON_TRANSLUCENT_IDLE } from "#/client/shared/components/app-link";
import { AppToggleGroupItem } from "#/client/shared/components/app-toggle-group";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import { Field } from "#/client/shared/shadcn/components/ui/field";
import { ToggleGroup } from "#/client/shared/shadcn/components/ui/toggle-group";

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
		handlePriorityChange,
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

				<Field className="gap-2">
					<AppFieldLabel>ระดับความเร่งด่วน</AppFieldLabel>
					<ToggleGroup
						multiple={false}
						value={[selectedPriority]}
						onValueChange={(nextValues) => {
							const first = nextValues[0];
							if (
								first === "NORMAL" ||
								first === "URGENT" ||
								first === "EMERGENCY"
							) {
								handlePriorityChange(first);
							}
						}}
						className="flex w-full flex-wrap"
					>
						<AppToggleGroupItem value="NORMAL" disabled={isDisabled}>
							<Clock className="size-4" aria-hidden="true" />
							<span>ปกติ</span>
						</AppToggleGroupItem>
						<AppToggleGroupItem
							value="URGENT"
							disabled={isDisabled}
							className="aria-pressed:bg-warning/15 aria-pressed:text-warning"
						>
							<AlertTriangle className="size-4" aria-hidden="true" />
							<span>เร่งด่วน</span>
						</AppToggleGroupItem>
						<AppToggleGroupItem
							value="EMERGENCY"
							disabled={isDisabled}
							className="aria-pressed:bg-destructive/15 aria-pressed:text-destructive"
						>
							<Siren className="size-4" aria-hidden="true" />
							<span>ฉุกเฉิน</span>
						</AppToggleGroupItem>
					</ToggleGroup>
					<AppFieldDescription>{priorityImpactText}</AppFieldDescription>
				</Field>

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
