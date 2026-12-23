import { CalendarRange } from "lucide-react";
import { useVaccinationPlanFormContext } from "#/client/features/encounters/contexts/vaccination-plan-form.context";
import {
	AppFieldLegend,
	AppFieldSet,
} from "#/client/shared/components/app-field";
import { FieldContent } from "#/client/shared/shadcn/components/ui/field";

export function VaccinationPlanWindowFieldset() {
	const { form, isSubmitting } = useVaccinationPlanFormContext();

	return (
		<AppFieldSet>
			<AppFieldLegend>
				<CalendarRange aria-hidden="true" />
				<span>ช่วงเวลาที่อนุญาตให้ฉีดได้ (ไม่บังคับ)</span>
			</AppFieldLegend>

			<FieldContent className="flex flex-col gap-4">
				<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
					<form.AppField name="earliestValidDate">
						{(field) => (
							<field.DateField
								label="เริ่มฉีดได้เร็วสุด"
								disabled={isSubmitting}
								description="ต้องไม่เกินวันครบกำหนดที่ตั้งไว้"
							/>
						)}
					</form.AppField>

					<form.AppField name="latestValidDate">
						{(field) => (
							<field.DateField
								label="ควรฉีดไม่เกินวันที่"
								disabled={isSubmitting}
								description="ต้องไม่น้อยกว่าวันครบกำหนดที่ตั้งไว้"
							/>
						)}
					</form.AppField>
				</div>
			</FieldContent>
		</AppFieldSet>
	);
}
