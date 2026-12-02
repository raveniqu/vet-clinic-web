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
		value: "Male",
		id: "sex-male",
		label: "เพศผู้",
		icon: Mars,
	},
	{
		value: "Female",
		id: "sex-female",
		label: "เพศเมีย",
		icon: Venus,
	},
	{
		value: "Unknown",
		id: "sex-unknown",
		label: "ไม่ระบุ",
		icon: CircleHelp,
	},
] as const;

const REPRODUCTIVE_STATUS_OPTIONS = [
	{
		value: "Neutered",
		id: "rep-neutered",
		label: "ทำหมันแล้ว",
		icon: Scissors,
	},
	{
		value: "Intact",
		id: "rep-intact",
		label: "ยังไม่ทำหมัน",
		icon: Sparkles,
	},
	{
		value: "Unknown",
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
				<Field key={group.key}>
					<AppFieldLabel>{group.label}</AppFieldLabel>

					<RadioGroup
						value={group.value}
						onValueChange={group.onValueChange}
						className="grid grid-cols-1 gap-2.5 sm:grid-cols-3"
					>
						{group.options.map((option) => {
							const isSelected = group.value === option.value;
							const IconComponent = option.icon;

							return (
								<AppFieldLabel
									key={option.value}
									htmlFor={option.id}
									className="cursor-pointer"
								>
									<Field
										orientation="horizontal"
										className="min-h-11 w-full items-center justify-between gap-2 px-3! py-2.5!"
									>
										<div className="flex min-w-0 items-center gap-2">
											<div
												className={cn(
													"flex size-7 shrink-0 items-center justify-center rounded-full transition-colors",
													isSelected
														? "bg-primary text-primary-foreground"
														: "bg-muted text-muted-foreground",
												)}
											>
												<IconComponent
													className="size-3.5"
													aria-hidden="true"
												/>
											</div>
											<AppFieldTitle className="text-xs leading-relaxed font-medium text-foreground md:text-sm">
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
