import {
	AppFieldError,
	AppFieldLabel,
} from "#/client/shared/components/app-field";
import { AppInput } from "#/client/shared/components/app-input-group";
import {
	Field,
	FieldContent,
} from "#/client/shared/shadcn/components/ui/field";
import { CLINIC_CLOSURE_NAME_MAX_LENGTH } from "#/shared/schemas/core/core-enums.schema";
import { useBusinessClosuresForm } from "../hooks/use-business-closures-form";

export function BusinessClosuresFieldName() {
	const { values, errors, isPending, handleClosureNameChange } =
		useBusinessClosuresForm();

	return (
		<Field
			data-invalid={Boolean(errors.closureName)}
			className="flex-col items-stretch gap-2 sm:flex-row sm:items-start sm:gap-4"
		>
			<AppFieldLabel
				htmlFor="closure-name"
				className="sm:w-32 sm:shrink-0 sm:pt-2"
			>
				ชื่อวันหยุด
			</AppFieldLabel>
			<FieldContent className="min-w-0 flex-1 gap-1">
				<AppInput
					id="closure-name"
					value={values.closureName}
					onChange={handleClosureNameChange}
					maxLength={CLINIC_CLOSURE_NAME_MAX_LENGTH}
					disabled={isPending}
					aria-invalid={Boolean(errors.closureName)}
					autoComplete="off"
					placeholder="เช่น วันหยุดสงกรานต์, ปิดบำรุงรักษาเครื่องเอกซเรย์"
				/>
				{errors.closureName && (
					<AppFieldError>{errors.closureName}</AppFieldError>
				)}
			</FieldContent>
		</Field>
	);
}
