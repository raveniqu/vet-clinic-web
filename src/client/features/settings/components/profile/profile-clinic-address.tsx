import { LocationEdit } from "lucide-react";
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

export function ProfileClinicAddress() {
	return (
		<AppFieldSet>
			<AppFieldLegend>
				<LocationEdit />
				<span>ที่อยู่คลีนิก</span>
			</AppFieldLegend>
			<FieldContent className="gap-4">
				<Field className="flex-row">
					<AppFieldLabel className="max-w-32" htmlFor="address-line">
						ที่อยู่
					</AppFieldLabel>
					<AppInput value="123 หมู่ 1" type="text" id="address-line" disabled />
				</Field>
				<Field className="flex-row">
					<AppFieldLabel className="max-w-32" htmlFor="line-oa-id">
						ตำบล
					</AppFieldLabel>
					<AppInput value="ศิลา" type="text" id="line-oa-id" disabled />
				</Field>
				<Field className="flex-row">
					<AppFieldLabel className="max-w-32" htmlFor="line-oa-id">
						อำเภอ
					</AppFieldLabel>
					<AppInput value="เมืองขอนแก่น" type="text" id="line-oa-id" disabled />
				</Field>
				<Field className="flex-row">
					<AppFieldLabel className="max-w-32" htmlFor="line-oa-id">
						จังหวัด
					</AppFieldLabel>
					<AppInput value="เมืองขอนแก่น" type="text" id="line-oa-id" disabled />
				</Field>
				<Field className="flex-row">
					<AppFieldLabel className="max-w-32" htmlFor="line-oa-id">
						รหัสไปรษณีย์
					</AppFieldLabel>
					<AppInput value="เมืองขอนแก่น" type="text" id="line-oa-id" disabled />
				</Field>
			</FieldContent>
		</AppFieldSet>
	);
}
