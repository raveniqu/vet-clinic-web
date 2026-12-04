import { cn } from "cn";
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
	AppFieldTitle,
} from "#/client/shared/components/app-field";
import { Field } from "#/client/shared/shadcn/components/ui/field";
import {
	RadioGroup,
	RadioGroupItem,
} from "#/client/shared/shadcn/components/ui/radio-group";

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

					<RadioGroup
						value={group.value}
						onValueChange={group.onValueChange}
						className="grid grid-cols-1 gap-2 sm:grid-cols-3"
					>
						{group.options.map((option) => {
							const isSelected = group.value === option.value;
							const IconComponent = option.icon;

							return (
								<AppFieldLabel
									key={option.value}
									htmlFor={option.id}
									className="min-h-16 cursor-pointer justify-center"
								>
									<Field
										orientation="horizontal"
										className="min-h-11 w-full items-center justify-between gap-2 px-4! py-2!"
									>
										<div className="flex min-w-0 items-center gap-2">
											<div
												className={cn(
													"flex size-8 shrink-0 items-center justify-center rounded-full transition-colors",
													isSelected
														? "bg-primary text-primary-foreground"
														: "bg-muted text-muted-foreground",
												)}
											>
												<IconComponent className="size-4" aria-hidden="true" />
											</div>
											<AppFieldTitle className="text-sm leading-relaxed font-medium text-foreground">
												{option.label}
											</AppFieldTitle>
										</div>
										<RadioGroupItem value={option.value} id={option.id} />
									</Field>
								</AppFieldLabel>
							);
						})}
					</RadioGroup>
				</Field>
			))}
		</AppFieldSet>
	);
}
