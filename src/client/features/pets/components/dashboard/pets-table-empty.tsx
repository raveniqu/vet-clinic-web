import { PawPrint } from "lucide-react";
import { usePetsList } from "#/client/features/pets/hooks/use-pets-list";
import { usePetsSearch } from "#/client/features/pets/hooks/use-pets-search";
import { AppTableEmpty } from "#/client/shared/components/app-table-empty";

export function PetsTableEmpty() {
	const { isEmptyDataset, hasActiveFilter } = usePetsList();
	const { resetFilters } = usePetsSearch();

	return (
		<AppTableEmpty
			icon={PawPrint}
			title={
				isEmptyDataset
					? "ยังไม่มีข้อมูลสัตว์เลี้ยงในระบบ"
					: "ไม่พบข้อมูลสัตว์เลี้ยงที่ตรงกับตัวกรอง"
			}
			description={
				isEmptyDataset
					? "เริ่มต้นด้วยการลงทะเบียนสัตว์เลี้ยงตัวแรกเข้าสู่ระบบคลินิกจากปุ่มด้านบน"
					: "ลองตรวจสอบคำค้นหาชื่อสัตว์เลี้ยงหรือรหัสสัตว์เลี้ยงใหม่อีกครั้ง"
			}
			showResetAction={hasActiveFilter}
			onResetFilters={resetFilters}
		/>
	);
}
