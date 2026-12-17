import { AppFieldLabel } from "#/client/shared/components/app-field";
import {
	AppSelectContent,
	AppSelectTrigger,
} from "#/client/shared/components/app-select";
import { Field } from "#/client/shared/shadcn/components/ui/field";
import {
	Select,
	SelectItem,
	SelectValue,
} from "#/client/shared/shadcn/components/ui/select";

const MOCK_CLOSURE_TYPE_ITEMS = [
	{ value: "PUBLIC_HOLIDAY", label: "วันหยุดนักขัตฤกษ์" },
	{ value: "ANNUAL_HOLIDAY", label: "วันหยุดประจำปี" },
	{ value: "MAINTENANCE", label: "ปิดปรับปรุง" },
	{ value: "EMERGENCY", label: "ปิดฉุกเฉิน" },
	{ value: "SPECIAL_CLOSURE", label: "ปิดกรณีพิเศษ" },
];

export function BusinessClosuresFieldTypes() {
	return (
		<Field className="flex-row">
			<AppFieldLabel htmlFor="closure-type" className="max-w-24">
				ประเภท
			</AppFieldLabel>
			<Select
				items={MOCK_CLOSURE_TYPE_ITEMS}
				defaultValue={MOCK_CLOSURE_TYPE_ITEMS[0].value}
				id="closure-type"
			>
				<AppSelectTrigger className="w-full">
					<SelectValue />
				</AppSelectTrigger>
				<AppSelectContent align="start">
					{MOCK_CLOSURE_TYPE_ITEMS.map((item) => (
						<SelectItem key={item.value} value={item.value}>
							{item.label}
						</SelectItem>
					))}
				</AppSelectContent>
			</Select>
		</Field>
	);
}
