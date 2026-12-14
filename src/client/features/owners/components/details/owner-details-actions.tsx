import { Edit, Plus, Trash2 } from "lucide-react";
import { useOwnerAddPetAction } from "#/client/features/owners/hooks/use-owner-add-pet-action";
import { useOwnerDetails } from "#/client/features/owners/hooks/use-owner-details";
import {
	BUTTON_TRANSLUCENT_DESTRUCTIVE_HOVER,
	BUTTON_TRANSLUCENT_HOVER,
} from "#/client/shared/components/app-link";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import { useIsMobile } from "#/client/shared/shadcn/hooks/use-mobile";

export function OwnerDetailsActions() {
	const isMobile = useIsMobile();
	const { handleEditOwner, handleDeleteOwner } = useOwnerDetails();
	const { handleAddPetForOwner } = useOwnerAddPetAction();

	return (
		<>
			<Button
				type="button"
				size={isMobile ? "icon-sm" : "default"}
				variant="destructive"
				className={BUTTON_TRANSLUCENT_DESTRUCTIVE_HOVER}
				onClick={handleDeleteOwner}
			>
				<Trash2 aria-hidden="true" />
				<span className="sr-only md:not-sr-only">ลบข้อมูล</span>
			</Button>
			<Button
				type="button"
				size={isMobile ? "icon-sm" : "default"}
				variant="outline"
				className={BUTTON_TRANSLUCENT_HOVER}
				onClick={handleEditOwner}
			>
				<Edit aria-hidden="true" />
				<span className="sr-only md:not-sr-only">แก้ไขข้อมูล</span>
			</Button>
			<Button
				type="button"
				size={isMobile ? "icon-sm" : "default"}
				onClick={handleAddPetForOwner}
			>
				<Plus aria-hidden="true" />
				<span className="sr-only md:not-sr-only">เพิ่มสัตว์เลี้ยง</span>
			</Button>
		</>
	);
}
