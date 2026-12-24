import { HeartPulse } from "lucide-react";
import { useAnesthesiaLogFormContext } from "#/client/features/encounters/contexts/anesthesia-log-form.context";
import {
	AppFieldLegend,
	AppFieldSet,
} from "#/client/shared/components/app-field";
import { FieldContent } from "#/client/shared/shadcn/components/ui/field";

export function AnesthesiaLogMetricsFieldset() {
	const { form, phaseOptions, isSubmitting } = useAnesthesiaLogFormContext();

	return (
		<AppFieldSet>
			<AppFieldLegend>
				<HeartPulse aria-hidden="true" />
				<span>ช่วงเวลาและสัญญาณชีพที่ตรวจวัด</span>
			</AppFieldLegend>

			<FieldContent className="flex flex-col gap-4">
				<form.AppField name="phase">
					{(field) => (
						<field.SelectField
							label="ช่วงเวลาการเฝ้าระวัง"
							options={phaseOptions}
							disabled={isSubmitting}
						/>
					)}
				</form.AppField>

				<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
					<form.AppField name="heartRateBpm">
						{(field) => (
							<field.TextField
								label="ชีพจร (ครั้ง/นาที)"
								inputMode="numeric"
								placeholder="เช่น 110"
								disabled={isSubmitting}
							/>
						)}
					</form.AppField>

					<form.AppField name="respiratoryRateBpm">
						{(field) => (
							<field.TextField
								label="อัตราหายใจ (ครั้ง/นาที)"
								inputMode="numeric"
								placeholder="เช่น 20"
								disabled={isSubmitting}
							/>
						)}
					</form.AppField>

					<form.AppField name="spo2Percent">
						{(field) => (
							<field.TextField
								label="ค่าความอิ่มตัวออกซิเจน (%)"
								inputMode="numeric"
								placeholder="เช่น 98"
								disabled={isSubmitting}
							/>
						)}
					</form.AppField>

					<form.AppField name="temperatureC">
						{(field) => (
							<field.TextField
								label="อุณหภูมิร่างกาย (°C)"
								inputMode="decimal"
								placeholder="เช่น 38.2"
								disabled={isSubmitting}
							/>
						)}
					</form.AppField>
				</div>

				<form.AppField name="notes">
					{(field) => (
						<field.TextareaField
							label="หมายเหตุหรือการตอบสนองระหว่างเฝ้าระวัง"
							placeholder="เช่น อัตราหยดสารน้ำปกติ ระดับก๊าซสลบคงที่ หรือเริ่มกลืนน้ำลาย"
							rows={3}
							disabled={isSubmitting}
						/>
					)}
				</form.AppField>
			</FieldContent>
		</AppFieldSet>
	);
}
