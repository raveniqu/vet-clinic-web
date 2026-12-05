import { Edit, Trash2 } from "lucide-react";
import { usePetFormContext } from "#/client/features/pets/contexts/pet-form.context";
import { usePetGeneralInfoContext } from "#/client/features/pets/contexts/pet-general-info.context";
import { BUTTON_TRANSLUCENT_CLASSNAME } from "#/client/shared/components/app-link";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import { useIsMobile } from "#/client/shared/shadcn/hooks/use-mobile";

export function PetHeaderActions() {
	const isMobile = useIsMobile();
	const { pet, isDeceased, onDeletePet } = usePetGeneralInfoContext();
	const { openEdit } = usePetFormContext();

	return (
		<>
			<Button
				type="button"
				size={isMobile ? "icon-sm" : "default"}
				variant="destructive"
				className={`${BUTTON_TRANSLUCENT_CLASSNAME} bg-destructive/10 inset-shadow-destructive`}
				onClick={onDeletePet}
			>
				<Trash2 aria-hidden="true" />
				<span className="sr-only md:not-sr-only">ลบข้อมูล</span>
			</Button>
			{!isDeceased ? (
				<Button
					type="button"
					size={isMobile ? "icon-sm" : "default"}
					variant="ghost"
					className={BUTTON_TRANSLUCENT_CLASSNAME}
					onClick={() => openEdit(pet.petId)}
				>
					<Edit aria-hidden="true" />
					<span className="sr-only md:not-sr-only">แก้ไขข้อมูล</span>
				</Button>
			) : null}
		</>
	);
}
