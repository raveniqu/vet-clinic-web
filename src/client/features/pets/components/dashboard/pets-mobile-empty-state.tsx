import { PawPrint, Plus } from "lucide-react";
import { usePetsMobile } from "#/client/features/pets/hooks/use-pets-mobile";
import { AppMobileEmptyState } from "#/client/shared/components/app-mobile-empty-state";

export function PetsMobileEmptyState() {
	const {
		cards,
		isSearchIdle,
		isEmptyDataset,
		isPending,
		isError,
		retrySearch,
		clearSearch,
		focusSearchInput,
		openCreatePet,
	} = usePetsMobile();

	return (
		<AppMobileEmptyState
			isEmptyDataset={isEmptyDataset}
			isSearchIdle={isSearchIdle}
			isPending={isPending}
			isError={isError}
			isEmptyResults={cards.length === 0}
			skeletonClassName="h-48 w-full rounded-2xl"
			emptyDataset={{
				icon: PawPrint,
				title: "ยังไม่มีข้อมูลสัตว์เลี้ยงในระบบ",
				description: "เริ่มต้นด้วยการลงทะเบียนสัตว์เลี้ยงตัวแรกเข้าสู่ระบบคลินิก",
				actionIcon: Plus,
				actionLabel: "ลงทะเบียนสัตว์ใหม่",
				onAction: openCreatePet,
			}}
			searchIdle={{
				title: "ค้นหาเพื่อดูรายชื่อสัตว์เลี้ยง",
				description: "พิมพ์ชื่อสัตว์เลี้ยง หรือรหัสสัตว์เลี้ยง (PET-...) ในช่องค้นหาด้านบน",
				onFocusSearch: focusSearchInput,
			}}
			errorState={{
				title: "ไม่สามารถค้นหาข้อมูลสัตว์เลี้ยงได้",
				description: "เกิดข้อผิดพลาดระหว่างเชื่อมต่อข้อมูล กรุณาลองใหม่อีกครั้ง",
				onRetry: retrySearch,
				useGhostRetry: true,
			}}
			emptyResults={{
				icon: PawPrint,
				title: "ไม่พบข้อมูลสัตว์เลี้ยงที่ตรงกับคำค้นหา",
				description: "ลองตรวจสอบคำสะกดของชื่อสัตว์เลี้ยง หรือรหัส PET- ในระบบอีกครั้ง",
				onClear: clearSearch,
			}}
		/>
	);
}
