import { ClipboardPen } from "lucide-react";
import { useDiagnosticResultFormContext } from "#/client/features/encounters/contexts/diagnostic-result-form.context";
import {
	AppFieldError,
	AppFieldLegend,
	AppFieldSet,
} from "#/client/shared/components/app-field";
import { extractFormErrorMessage } from "#/client/shared/components/app-form";
import { AppTextarea } from "#/client/shared/components/app-input-group";
import {
	Field,
	FieldContent,
} from "#/client/shared/shadcn/components/ui/field";

export function DiagnosticResultInterpretationFieldset() {
	const { form, isImagingOrder, isSubmitting } =
		useDiagnosticResultFormContext();

	const legendLabel = isImagingOrder
		? "คำอ่านภาพวินิจฉัยและสรุปผล"
		: "สรุปผลการตรวจและคำอธิบายเพิ่มเติม";

	return (
		<AppFieldSet>
			<AppFieldLegend>
				<ClipboardPen aria-hidden="true" />
				<span>{legendLabel}</span>
			</AppFieldLegend>

			<FieldContent>
				<form.Field name="summaryNotes">
					{(field) => {
						const firstError = extractFormErrorMessage(
							field.state.meta.errors[0],
						);
						const isInvalid = Boolean(firstError);
						return (
							<Field data-invalid={isInvalid}>
								<AppTextarea
									id={field.name}
									name={field.name}
									aria-label={legendLabel}
									rows={3}
									disabled={isSubmitting}
									value={field.state.value}
									aria-invalid={isInvalid}
									placeholder={
										isImagingOrder
											? "เช่น ไม่พบเงาของนิ่วทึบรังสีในกระเพาะปัสสาวะ ผนังลำไส้ปกติ"
											: "เช่น ค่าเอนไซม์ไตสูงกว่าปกติ แนะนำให้สารน้ำและติดตามซ้ำใน 48 ชั่วโมง"
									}
									className="leading-relaxed"
									onBlur={field.handleBlur}
									onChange={(event) => field.handleChange(event.target.value)}
								/>
								{firstError ? (
									<AppFieldError>{firstError}</AppFieldError>
								) : null}
							</Field>
						);
					}}
				</form.Field>
			</FieldContent>
		</AppFieldSet>
	);
}
