import { AlertTriangle, Clock, FileEdit, Siren } from "lucide-react";
import { useQueueDetailEditForm } from "#/client/features/appointments/hooks/queue/use-queue-detail-edit-form";
import {
	AppFieldDescription,
	AppFieldLabel,
	AppFieldLegend,
	AppFieldSet,
} from "#/client/shared/components/app-field";
import { AppToggleGroupItem } from "#/client/shared/components/app-toggle-group";
import { Field } from "#/client/shared/shadcn/components/ui/field";
import { ToggleGroup } from "#/client/shared/shadcn/components/ui/toggle-group";

export function QueueDetailEditForm() {
	const {
		formId,
		form,
		isPending,
		selectedPriority,
		priorityImpactText,
		vetOptions,
		handlePriorityChange,
	} = useQueueDetailEditForm();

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
						<AppToggleGroupItem value="NORMAL" disabled={isPending}>
							<Clock className="size-4" aria-hidden="true" />
							<span>ปกติ</span>
						</AppToggleGroupItem>
						<AppToggleGroupItem
							value="URGENT"
							disabled={isPending}
							className="aria-pressed:bg-warning/15 aria-pressed:text-warning"
						>
							<AlertTriangle className="size-4" aria-hidden="true" />
							<span>เร่งด่วน</span>
						</AppToggleGroupItem>
						<AppToggleGroupItem
							value="EMERGENCY"
							disabled={isPending}
							className="aria-pressed:bg-destructive/15 aria-pressed:text-destructive"
						>
							<Siren className="size-4" aria-hidden="true" />
							<span>ฉุกเฉิน</span>
						</AppToggleGroupItem>
					</ToggleGroup>
					<AppFieldDescription>{priorityImpactText}</AppFieldDescription>
				</Field>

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
