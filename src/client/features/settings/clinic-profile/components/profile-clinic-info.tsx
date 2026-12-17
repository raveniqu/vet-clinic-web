import { Store } from "lucide-react";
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

export function ProfileClinicInfo() {
	return (
		<AppFieldSet className="gap-4">
			<AppFieldLegend>
				<Store />
				<span>ข้อมูลคลีนิก</span>
			</AppFieldLegend>
			<FieldContent className="gap-4">
				<Field className="flex-row">
					<AppFieldLabel className="max-w-32" htmlFor="clinic-number">
						ชื่อคลีนิก
					</AppFieldLabel>
					<AppInput
						value="คลินิกรักษาสัตว์ เว็ทแคร์"
						type="text"
						id="clinic-number"
						disabled
					/>
				</Field>
				<Field className="flex-row">
					<AppFieldLabel className="max-w-32" htmlFor="license-number">
						เลขที่ใบอนุญาต
					</AppFieldLabel>
					<AppInput
						value="12345678910"
						type="text"
						id="license-number"
						disabled
					/>
				</Field>
				<Field className="flex-row">
					<AppFieldLabel className="max-w-32" htmlFor="tax-id">
						เลขประจำตัวผู้เสียภาษี
					</AppFieldLabel>
					<AppInput value="" type="text" id="tax-id" disabled />
				</Field>
			</FieldContent>
		</AppFieldSet>
	);
}
