import { Edit, Trash2 } from "lucide-react";
import { usePetGeneralInfoContext } from "#/client/features/pets/contexts/pet-general-info.context";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import { useIsMobile } from "#/client/shared/shadcn/hooks/use-mobile";

export function PetHeaderActions() {
	const isMobile = useIsMobile();
	const { onEditPet, onDeletePet } = usePetGeneralInfoContext();

	return (
		<>
			<Button
				type="button"
				size={isMobile ? "icon-sm" : "sm"}
				variant="destructive"
				onClick={onDeletePet}
			>
				<Trash2 aria-hidden="true" />
				<span className="sr-only md:not-sr-only">ลบข้อมูล</span>
			</Button>
			<Button
				type="button"
				size={isMobile ? "icon-sm" : "sm"}
				variant="outline"
				onClick={onEditPet}
			>
				<Edit aria-hidden="true" />
				<span className="sr-only md:not-sr-only">แก้ไขข้อมูล</span>
			</Button>
		</>
	);
}
