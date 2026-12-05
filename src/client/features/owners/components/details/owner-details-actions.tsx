import { Edit, Plus, Trash2 } from "lucide-react";
import { useOwnerDetails } from "#/client/features/owners/hooks/use-owner-details";
import { BUTTON_TRANSLUCENT_CLASSNAME } from "#/client/shared/components/app-link";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import { useIsMobile } from "#/client/shared/shadcn/hooks/use-mobile";

export function OwnerDetailsActions() {
	const isMobile = useIsMobile();
	const { handleEditOwner, handleDeleteOwner, handleAddPetComingSoon } =
		useOwnerDetails();

	return (
		<>
			<Button
				type="button"
				size={isMobile ? "icon-sm" : "default"}
				variant="destructive"
				className={`${BUTTON_TRANSLUCENT_CLASSNAME} bg-destructive/10 inset-shadow-destructive`}
				onClick={handleDeleteOwner}
			>
				<Trash2 aria-hidden="true" />
				<span className="sr-only md:not-sr-only">ลบข้อมูล</span>
			</Button>
			<Button
				type="button"
				size={isMobile ? "icon-sm" : "default"}
				variant="ghost"
				className={BUTTON_TRANSLUCENT_CLASSNAME}
				onClick={handleEditOwner}
			>
				<Edit aria-hidden="true" />
				<span className="sr-only md:not-sr-only">แก้ไขข้อมูล</span>
			</Button>
			<Button
				type="button"
				size={isMobile ? "icon-sm" : "default"}
				onClick={handleAddPetComingSoon}
			>
				<Plus aria-hidden="true" />
				<span className="sr-only md:not-sr-only">เพิ่มสัตว์เลี้ยง</span>
			</Button>
		</>
	);
}
