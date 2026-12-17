import { PhoneCall } from "lucide-react";
import {
	AppFieldLabel,
	AppFieldLegend,
	AppFieldSet,
} from "#/client/shared/components/app-field";
import { AppInput } from "#/client/shared/components/app-input-group";
import {
	Field,
	FieldContent,
} from "#/client/shared/shadcn/components/ui/field";

export function ProfileClinicContact() {
	return (
		<AppFieldSet>
			<AppFieldLegend>
				<PhoneCall />
				<span>ช่องทางติดต่อ</span>
			</AppFieldLegend>
			<FieldContent className="gap-4">
				<Field className="flex-row">
					<AppFieldLabel className="max-w-32" htmlFor="phone-number">
						หมายเลขโทรศัพท์
					</AppFieldLabel>
					<AppInput
						value="0922222222"
						type="number"
						id="phone-number"
						disabled
					/>
				</Field>
				<Field className="flex-row">
					<AppFieldLabel className="max-w-32" htmlFor="line-oa-id">
						LINE OA ID
					</AppFieldLabel>
					<AppInput value="@vet-clinic" type="text" id="line-oa-id" disabled />
				</Field>
			</FieldContent>
		</AppFieldSet>
	);
}
