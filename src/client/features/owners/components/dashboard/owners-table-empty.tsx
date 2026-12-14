import { UsersRound } from "lucide-react";
import { useOwnersList } from "#/client/features/owners/hooks/use-owners-list";
import { useOwnersSearch } from "#/client/features/owners/hooks/use-owners-search";
import { AppTableEmpty } from "#/client/shared/components/app-table-empty";

export function OwnersTableEmpty() {
	const { isEmptyDataset, hasActiveFilter } = useOwnersList();
	const { resetFilters } = useOwnersSearch();

	return (
		<AppTableEmpty
			icon={UsersRound}
			title={
				isEmptyDataset
					? "ยังไม่มีข้อมูลเจ้าของสัตว์เลี้ยงในระบบ"
					: "ไม่พบข้อมูลเจ้าของสัตว์เลี้ยงที่ตรงกับตัวกรอง"
			}
			description={
				isEmptyDataset
					? "เริ่มต้นด้วยการลงทะเบียนเจ้าของสัตว์เลี้ยงใหม่จากปุ่มด้านบน"
					: "ลองปรับคำค้นหา ประเภทลูกค้า หรือช่องทางที่รู้จักใหม่อีกครั้ง"
			}
			showResetAction={hasActiveFilter}
			onResetFilters={resetFilters}
		/>
	);
}
