import {
	AppFieldError,
	AppFieldLabel,
} from "#/client/shared/components/app-field";
import { AppTextarea } from "#/client/shared/components/app-input-group";
import {
	Field,
	FieldContent,
} from "#/client/shared/shadcn/components/ui/field";
import { CLINIC_CLOSURE_REASON_MAX_LENGTH } from "#/shared/schemas/core/core-enums.schema";
import { useBusinessClosuresForm } from "../hooks/use-business-closures-form";

export function BusinessClosuresFieldReason() {
	const { values, errors, isPending, handleClosureReasonChange } =
		useBusinessClosuresForm();

	return (
		<Field
			data-invalid={Boolean(errors.closureReason)}
			className="flex-col items-stretch gap-2 sm:flex-row sm:items-start sm:gap-4"
		>
			<AppFieldLabel
				htmlFor="closure-reason"
				className="sm:w-32 sm:shrink-0 sm:pt-2"
			>
				หมายเหตุ
			</AppFieldLabel>
			<FieldContent className="min-w-0 flex-1 gap-1">
				<AppTextarea
					id="closure-reason"
					value={values.closureReason}
					onChange={handleClosureReasonChange}
					maxLength={CLINIC_CLOSURE_REASON_MAX_LENGTH}
					rows={2}
					disabled={isPending}
					placeholder="รายละเอียดเพิ่มเติมสำหรับพนักงานหรือหมายเหตุประกาศลูกค้า (ถ้ามี)"
				/>
				{errors.closureReason && (
					<AppFieldError>{errors.closureReason}</AppFieldError>
				)}
			</FieldContent>
		</Field>
	);
}
