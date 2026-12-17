import { AppFieldLabel } from "#/client/shared/components/app-field";
import { AppInput } from "#/client/shared/components/app-input-group";
import { Field } from "#/client/shared/shadcn/components/ui/field";

export function BusinessClosuresFieldName() {
	return (
		<Field className="flex-row">
			<AppFieldLabel htmlFor="closure-name" className="max-w-24">
				ชื่อวันหยุด
			</AppFieldLabel>
			<AppInput id="closure-name" placeholder="ป้อนชื่อวันหยุด เช่น วันสงกรานต์" />
		</Field>
	);
}
