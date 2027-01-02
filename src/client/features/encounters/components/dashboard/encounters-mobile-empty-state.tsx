import { RefreshCw, Stethoscope } from "lucide-react";
import { useEncountersDashboardContext } from "#/client/features/encounters/contexts/encounters-dashboard.context";
import { useEncountersOverlayContext } from "#/client/features/encounters/contexts/encounters-overlay.context";
import { useEncountersMobile } from "#/client/features/encounters/hooks/use-encounters-mobile";
import { useEncountersScreen } from "#/client/features/encounters/hooks/use-encounters-screen";
import { AppMobileEmptyState } from "#/client/shared/components/app-mobile-empty-state";

export function EncountersMobileEmptyState() {
	const {
		cards,
		isLoading,
		isError,
		hasActiveFilters,
		clearAllFilters,
		refetch,
	} = useEncountersMobile();
	const { focusSearchInput } = useEncountersDashboardContext();
	const { openReceiveFromQueue } = useEncountersOverlayContext();
	const { permissions } = useEncountersScreen();

	const isEmptyDataset = !hasActiveFilters && cards.length === 0;
	const isEmptyResults = hasActiveFilters && cards.length === 0;

	return (
		<AppMobileEmptyState
			isEmptyDataset={isEmptyDataset}
			isSearchIdle={false}
			isPending={isLoading}
			isError={isError}
			isEmptyResults={isEmptyResults}
			skeletonClassName="h-44 w-full rounded-2xl"
			emptyDataset={{
				icon: Stethoscope,
				title: "ยังไม่มีเคสตรวจรักษาในระบบ",
				description:
					"เริ่มต้นด้วยการรับเคสจากนัดหมายวันนี้ หรือเปิดเคสฉุกเฉินตรงเมื่อมีสัตว์ป่วยวิกฤต",
				actionIcon: permissions.canReceiveFromQueue ? Stethoscope : RefreshCw,
				actionLabel: permissions.canReceiveFromQueue
					? "รับเคสจากนัดหมายวันนี้"
					: "โหลดข้อมูลใหม่",
				onAction: permissions.canReceiveFromQueue
					? openReceiveFromQueue
					: refetch,
			}}
			searchIdle={{
				title: "ค้นหาเคสตรวจรักษา",
				description: "พิมพ์เลขเคส ชื่อสัตว์ หรือชื่อเจ้าของในช่องค้นหาด้านบน",
				onFocusSearch: focusSearchInput,
			}}
			errorState={{
				title: "ไม่สามารถโหลดรายการเคสตรวจรักษาได้",
				description: "เกิดข้อผิดพลาดระหว่างเชื่อมต่อข้อมูล กรุณาลองใหม่อีกครั้ง",
				onRetry: refetch,
				useGhostRetry: true,
			}}
			emptyResults={{
				icon: Stethoscope,
				title: "ไม่พบเคสตรวจรักษาที่ตรงกับตัวกรอง",
				description: "ลองล้างตัวกรองทั้งหมดหรือลองใช้คำค้นหาอื่น",
				onClear: clearAllFilters,
			}}
		/>
	);
}
