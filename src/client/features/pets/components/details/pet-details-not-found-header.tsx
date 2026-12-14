import { Plus } from "lucide-react";
import { usePetDetailsNotFound } from "#/client/features/pets/hooks/use-pet-details-not-found";
import { AppDetailsNotFoundHeader } from "#/client/shared/components/app-details-not-found";

export function PetDetailsNotFoundHeader() {
	const { petIdLabel } = usePetDetailsNotFound();

	return (
		<AppDetailsNotFoundHeader
			listTo="/pets"
			backLabel="กลับไปหน้าสัตว์เลี้ยง"
			backUseGhostStyle
			title="ไม่พบข้อมูลสัตว์เลี้ยง"
			idLabel={petIdLabel}
			entitySubtitle="ประวัติสัตว์เลี้ยง"
			createIcon={Plus}
			createLabel="ลงทะเบียนสัตว์ใหม่"
			createDesktopSize="default"
		/>
	);
}
