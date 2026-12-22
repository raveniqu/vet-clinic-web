import { Stethoscope } from "lucide-react";
import { useEncountersSearch } from "#/client/features/encounters/hooks/use-encounters-search";
import { AppTableEmpty } from "#/client/shared/components/app-table-empty";

export function EncountersTableEmpty() {
	const { hasActiveFilters, clearAllFilters } = useEncountersSearch();

	return (
		<AppTableEmpty
			icon={Stethoscope}
			title={
				hasActiveFilters
					? "ไม่พบเคสตรวจรักษาที่ตรงกับตัวกรอง"
					: "ยังไม่มีเคสตรวจรักษาในระบบ"
			}
			description={
				hasActiveFilters
					? "ลองปรับเงื่อนไขคำค้นหา สถานะ หรือตัวกรองหัวตารางใหม่อีกครั้ง"
					: "เริ่มต้นโดยกดปุ่ม รับเคสจากคิวรอตรวจ หรือ เปิดเคสฉุกเฉินตรง ด้านบน"
			}
			showResetAction={hasActiveFilters}
			onResetFilters={clearAllFilters}
			resetLabel="ล้างตัวกรองทั้งหมด"
		/>
	);
}
