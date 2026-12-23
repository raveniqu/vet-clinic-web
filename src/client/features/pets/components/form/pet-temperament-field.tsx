import {
	OctagonAlert,
	ShieldAlert,
	Smile,
	TriangleAlert,
	Zap,
} from "lucide-react";
import { usePetCautionForm } from "#/client/features/pets/hooks/use-pet-caution-form";
import type { TemperamentAlert } from "#/client/features/pets/models/pet-form.model";
import {
	AppFieldLabel,
	AppFieldLegend,
	AppFieldSet,
} from "#/client/shared/components/app-field";
import {
	AppRadioCard,
	AppRadioGroup,
} from "#/client/shared/components/app-radio-group";
import { Field } from "#/client/shared/shadcn/components/ui/field";

const TEMPERAMENT_OPTIONS: readonly {
	value: TemperamentAlert;
	title: string;
	description: string;
	icon: typeof Smile;
}[] = [
	{
		value: "DOCILE",
		title: "เชื่อง / อ่อนโยน",
		description: "นิสัยเรียบร้อย จับบังคับได้ง่าย",
		icon: Smile,
	},
	{
		value: "NERVOUS",
		title: "ตื่นกลัว / กังวล",
		description: "ขี้กลัว ตกใจง่าย ควรเข้าหาอย่างนุ่มนวล",
		icon: Zap,
	},
	{
		value: "AGGRESSIVE",
		title: "ดุ / ก้าวร้าว",
		description: "อาจกัดหรือข่วนเมื่อตกใจหรือถูกกระตุ้น",
		icon: TriangleAlert,
	},
	{
		value: "NEEDS_MUZZLE",
		title: "ต้องใส่ตะกร้อครอบปาก",
		description: "เพื่อความปลอดภัยขณะตรวจ",
		icon: OctagonAlert,
	},
];

export function PetTemperamentField() {
	const { temperament, handleTemperamentChange } = usePetCautionForm();

	return (
		<AppFieldSet>
			<AppFieldLegend>
				<ShieldAlert aria-hidden="true" />
				<span>นิสัยและข้อควรระวังในการจับบังคับ</span>
			</AppFieldLegend>

			<Field className="gap-2">
				<AppFieldLabel>
					<span>ระดับการแจ้งเตือนความปลอดภัยของเจ้าหน้าที่</span>
					<span className="font-bold text-destructive">*</span>
				</AppFieldLabel>

				<AppRadioGroup
					value={temperament}
					onValueChange={handleTemperamentChange}
				>
					{TEMPERAMENT_OPTIONS.map((option) => (
						<AppRadioCard
							key={option.value}
							value={option.value}
							title={option.title}
							description={option.description}
							icon={option.icon}
						/>
					))}
				</AppRadioGroup>
			</Field>
		</AppFieldSet>
	);
}
