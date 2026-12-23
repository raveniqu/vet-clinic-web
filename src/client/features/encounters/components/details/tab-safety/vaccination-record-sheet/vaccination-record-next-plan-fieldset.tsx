import { CalendarPlus } from "lucide-react";
import { useVaccinationRecordFormContext } from "#/client/features/encounters/contexts/vaccination-record-form.context";
import {
	AppFieldDescription,
	AppFieldLabel,
	AppFieldLegend,
	AppFieldSet,
	AppFieldTitle,
} from "#/client/shared/components/app-field";
import {
	Field,
	FieldContent,
} from "#/client/shared/shadcn/components/ui/field";
import { Switch } from "#/client/shared/shadcn/components/ui/switch";

export function VaccinationRecordNextPlanFieldset() {
	const { form, createNextPlan, clearSubmitError, isSubmitting } =
		useVaccinationRecordFormContext();

	return (
		<AppFieldSet>
			<AppFieldLegend>
				<CalendarPlus aria-hidden="true" />
				<span>การวางแผนเข็มถัดไปและหมายเหตุ</span>
			</AppFieldLegend>

			<FieldContent className="flex flex-col gap-5">
				<form.Field name="createNextPlan">
					{(field) => (
						<AppFieldLabel htmlFor={field.name} className="cursor-pointer">
							<Field
								orientation="horizontal"
								data-disabled={isSubmitting}
								className="items-center justify-between gap-4"
							>
								<FieldContent className="gap-1">
									<AppFieldTitle>
										วางแผนวัคซีนเข็มถัดไปและส่งเข้าตารางนัดติดตามทันที
									</AppFieldTitle>
									<AppFieldDescription>
										เปิดเพื่อให้ระบบสร้างแผนในสมุดวัคซีนและกระดานติดตามนัดหมายอัตโนมัติ
									</AppFieldDescription>
								</FieldContent>
								<Switch
									id={field.name}
									checked={field.state.value}
									disabled={isSubmitting}
									onCheckedChange={(checked) => {
										clearSubmitError();
										field.handleChange(checked);
									}}
								/>
							</Field>
						</AppFieldLabel>
					)}
				</form.Field>

				<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
					<form.AppField name="nextDueDate">
						{(field) => (
							<field.DateField
								label="วันครบกำหนดครั้งถัดไป"
								required={createNextPlan}
								disabled={isSubmitting}
							/>
						)}
					</form.AppField>

					{createNextPlan ? (
						<form.AppField name="nextPlanDoseSequence">
							{(field) => (
								<field.TextField
									label="ชื่อรอบหรือลำดับเข็มถัดไป"
									disabled={isSubmitting}
									placeholder="เช่น เข็มที่ 3, กระตุ้นประจำปี"
								/>
							)}
						</form.AppField>
					) : null}
				</div>

				<form.AppField name="notes">
					{(field) => (
						<field.TextareaField
							label="หมายเหตุหลังให้วัคซีน (ถ้ามี)"
							rows={2}
							disabled={isSubmitting}
							placeholder="เช่น สัตว์เลี้ยงปกติหลังเฝ้าระวัง 15 นาที..."
							className="leading-relaxed"
						/>
					)}
				</form.AppField>
			</FieldContent>
		</AppFieldSet>
	);
}
