import { Syringe } from "lucide-react";
import { useSurgeryRecordFormContext } from "#/client/features/encounters/contexts/surgery-record-form.context";
import {
	AppFieldLegend,
	AppFieldSet,
} from "#/client/shared/components/app-field";
import { FieldContent } from "#/client/shared/shadcn/components/ui/field";

export function SurgeryRecordTeamAnesthesiaFieldset() {
	const { form, isEditMode, anesthesiaOptions, isSubmitting } =
		useSurgeryRecordFormContext();

	return (
		<AppFieldSet>
			<AppFieldLegend>
				<Syringe aria-hidden="true" />
				<span>การระงับความรู้สึก</span>
			</AppFieldLegend>

			<FieldContent className="flex flex-col gap-4">
				<form.AppField name="anesthesiaType">
					{(field) => (
						<field.SelectField
							label="รูปแบบการระงับความรู้สึก"
							options={anesthesiaOptions}
							disabled={isSubmitting || isEditMode}
						/>
					)}
				</form.AppField>

				<form.AppField name="anestheticAgentsUsed">
					{(field) => (
						<field.TextareaField
							label="ยาและสารที่ใช้ในการระงับความรู้สึก"
							placeholder="ระบุชื่อยา ขนาดยาที่ใช้ หรือความเข้มข้นก๊าซดมสลบ"
							rows={2}
							disabled={isSubmitting}
						/>
					)}
				</form.AppField>
			</FieldContent>
		</AppFieldSet>
	);
}
