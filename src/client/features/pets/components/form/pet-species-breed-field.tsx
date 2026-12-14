import { cn } from "cn";
import { Dna } from "lucide-react";
import { usePetColorField } from "#/client/features/pets/hooks/use-pet-color-field";
import { PET_COLOR_MAX_LENGTH } from "#/client/features/pets/models/pet-form.model";
import {
	AppFieldDescription,
	AppFieldError,
	AppFieldLabel,
	AppFieldLegend,
	AppFieldSet,
} from "#/client/shared/components/app-field";
import { AppInput } from "#/client/shared/components/app-input-group";
import {
	Field,
	FieldContent,
} from "#/client/shared/shadcn/components/ui/field";
import { PetBreedSelector } from "./pet-breed-selector";
import { PetSpeciesSelector } from "./pet-species-selector";

export function PetSpeciesBreedField() {
	const {
		color,
		colorLength,
		isColorOverLimit,
		colorError,
		handleColorChange,
	} = usePetColorField();

	return (
		<AppFieldSet>
			<AppFieldLegend>
				<Dna aria-hidden="true" />
				<span>สายพันธุ์และลักษณะเด่น</span>
			</AppFieldLegend>
			<FieldContent className="gap-6">
				<PetSpeciesSelector />
				<PetBreedSelector />

				<Field data-invalid={Boolean(colorError)} className="gap-2">
					<AppFieldLabel htmlFor="pet-color">สีขนและตำหนิ (ไม่บังคับ)</AppFieldLabel>
					<AppInput
						id="pet-color"
						value={color}
						onChange={handleColorChange}
						placeholder="เช่น ขาว-ครีม, ดำ-น้ำตาล, ลายสลิดสีน้ำตาล"
						aria-invalid={Boolean(colorError)}
						aria-describedby={
							colorError
								? "pet-color-description pet-color-error"
								: "pet-color-description"
						}
					/>
					<AppFieldDescription
						id="pet-color-description"
						className="flex items-center justify-between gap-2"
					>
						<span>
							ระบุสีขนเด่นหรือลักษณะตำหนิเฉพาะตัว (สูงสุด {PET_COLOR_MAX_LENGTH} ตัวอักษร)
						</span>
						<span
							className={cn(
								"shrink-0 tabular-nums",
								isColorOverLimit
									? "font-medium text-destructive"
									: "text-muted-foreground",
							)}
						>
							{colorLength}/{PET_COLOR_MAX_LENGTH}
						</span>
					</AppFieldDescription>
					{colorError ? (
						<AppFieldError id="pet-color-error">{colorError}</AppFieldError>
					) : null}
				</Field>
			</FieldContent>
		</AppFieldSet>
	);
}
