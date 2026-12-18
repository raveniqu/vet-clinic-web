import { AppFieldLabel } from "#/client/shared/components/app-field";
import { AppTextarea } from "#/client/shared/components/app-input-group";
import { Field } from "#/client/shared/shadcn/components/ui/field";

export function BusinessClosuresFieldReason() {
	return (
		<Field className="flex-row items-start">
			<AppFieldLabel htmlFor="closure-reason" className="max-w-24">
				หมายเหตุ
			</AppFieldLabel>
			<AppTextarea id="closure-reason" />
		</Field>
	);
}
