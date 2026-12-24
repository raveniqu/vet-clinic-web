import { CalendarClock } from "lucide-react";
import { useCostEstimateFormContext } from "#/client/features/encounters/contexts/cost-estimate-form.context";
import {
	AppFieldLegend,
	AppFieldSet,
} from "#/client/shared/components/app-field";
import { FieldContent } from "#/client/shared/shadcn/components/ui/field";

export function CostEstimateSummaryFieldset() {
	const { form, statusOptions, isSubmitting } = useCostEstimateFormContext();

	return (
		<AppFieldSet>
			<AppFieldLegend>
				<CalendarClock aria-hidden="true" />
				<span>สถานะใบประเมินและวันหมดอายุ</span>
			</AppFieldLegend>

			<FieldContent className="flex flex-col gap-4">
				<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
					<form.AppField name="initialStatus">
						{(field) => (
							<field.SelectField
								label="สถานะเริ่มต้นของใบประเมิน"
								options={statusOptions}
								disabled={isSubmitting}
							/>
						)}
					</form.AppField>

					<form.AppField name="validUntil">
						{(field) => (
							<field.DateField label="ยืนราคาจนถึงวันที่" disabled={isSubmitting} />
						)}
					</form.AppField>
				</div>

				<form.AppField name="notes">
					{(field) => (
						<field.TextareaField
							label="หมายเหตุและเงื่อนไขประกอบประมาณการ"
							placeholder="เช่น ราคายังไม่รวมค่ายาเพิ่มเติมหากพบภาวะแทรกซ้อนระหว่างผ่าตัด"
							rows={2}
							disabled={isSubmitting}
						/>
					)}
				</form.AppField>
			</FieldContent>
		</AppFieldSet>
	);
}
