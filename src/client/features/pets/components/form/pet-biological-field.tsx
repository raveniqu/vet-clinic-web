import {
	CircleHelp,
	Mars,
	Scissors,
	Sparkles,
	Venus,
	VenusAndMars,
} from "lucide-react";
import { usePetBiologicalForm } from "#/client/features/pets/hooks/use-pet-biological-form";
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

const PET_SEX_OPTIONS = [
	{
		value: "MALE",
		id: "sex-male",
		label: "เพศผู้",
		icon: Mars,
	},
	{
		value: "FEMALE",
		id: "sex-female",
		label: "เพศเมีย",
		icon: Venus,
	},
	{
		value: "UNKNOWN",
		id: "sex-unknown",
		label: "ไม่ระบุ",
		icon: CircleHelp,
	},
] as const;

const REPRODUCTIVE_STATUS_OPTIONS = [
	{
		value: "NEUTERED",
		id: "rep-neutered",
		label: "ทำหมันแล้ว",
		icon: Scissors,
	},
	{
		value: "INTACT",
		id: "rep-intact",
		label: "ยังไม่ทำหมัน",
		icon: Sparkles,
	},
	{
		value: "UNKNOWN",
		id: "rep-unknown",
		label: "ไม่ทราบ",
		icon: CircleHelp,
	},
] as const;

export function PetBiologicalField() {
	const {
		sex,
		handleSexChange,
		reproductiveStatus,
		handleReproductiveStatusChange,
	} = usePetBiologicalForm();

	const radioFieldConfigs = [
		{
			key: "sex",
			label: "เพศ",
			value: sex,
			onValueChange: handleSexChange,
			options: PET_SEX_OPTIONS,
		},
		{
			key: "reproductiveStatus",
			label: "สถานะการทำหมัน",
			value: reproductiveStatus,
			onValueChange: handleReproductiveStatusChange,
			options: REPRODUCTIVE_STATUS_OPTIONS,
		},
	];

	return (
		<AppFieldSet>
			<AppFieldLegend>
				<VenusAndMars aria-hidden="true" />
				<span>เพศและสถานะทำหมัน</span>
			</AppFieldLegend>

			{radioFieldConfigs.map((group) => (
				<Field key={group.key} className="gap-2">
					<AppFieldLabel>{group.label}</AppFieldLabel>

					<AppRadioGroup
						columns={1}
						value={group.value}
						onValueChange={group.onValueChange}
						className="sm:grid-cols-3"
					>
						{group.options.map((option) => (
							<AppRadioCard
								key={option.value}
								id={option.id}
								value={option.value}
								title={option.label}
								icon={option.icon}
								className="min-h-16"
							/>
						))}
					</AppRadioGroup>
				</Field>
			))}
		</AppFieldSet>
	);
}
