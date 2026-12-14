import { UserRoundPlus, UsersRound } from "lucide-react";
import { useOwnersMobile } from "#/client/features/owners/hooks/use-owners-mobile";
import { AppMobileEmptyState } from "#/client/shared/components/app-mobile-empty-state";

export function OwnersMobileEmptyState() {
	const {
		cards,
		isSearchIdle,
		isEmptyDataset,
		isPending,
		isError,
		retrySearch,
		clearSearch,
		focusSearchInput,
		openCreateOwner,
	} = useOwnersMobile();

	return (
		<AppMobileEmptyState
			isEmptyDataset={isEmptyDataset}
			isSearchIdle={isSearchIdle}
			isPending={isPending}
			isError={isError}
			isEmptyResults={cards.length === 0}
			skeletonClassName="h-44 w-full rounded-2xl"
			emptyDataset={{
				icon: UsersRound,
				title: "ยังไม่มีข้อมูลเจ้าของสัตว์เลี้ยงในระบบ",
				description: "เริ่มต้นด้วยการลงทะเบียนเจ้าของสัตว์เลี้ยงรายแรกเข้าสู่ระบบคลินิก",
				actionIcon: UserRoundPlus,
				actionLabel: "เพิ่มเจ้าของใหม่",
				onAction: openCreateOwner,
			}}
			searchIdle={{
				title: "ค้นหาเพื่อดูรายชื่อเจ้าของ",
				description:
					"พิมพ์ชื่อ-นามสกุล, รหัสลูกค้า (OWN-...), เบอร์โทรศัพท์ หรือเลขประจำตัวผู้เสียภาษี 13 หลัก ในช่องค้นหาด้านบน",
				onFocusSearch: focusSearchInput,
			}}
			errorState={{
				title: "ไม่สามารถค้นหาข้อมูลเจ้าของสัตว์เลี้ยงได้",
				description: "เกิดข้อผิดพลาดระหว่างเชื่อมต่อข้อมูล กรุณาลองใหม่อีกครั้ง",
				onRetry: retrySearch,
			}}
			emptyResults={{
				icon: UsersRound,
				title: "ไม่พบข้อมูลเจ้าของสัตว์เลี้ยงที่ตรงกับคำค้นหา",
				description: "ลองตรวจสอบคำสะกด รหัสลูกค้า หรือเปลี่ยนไปค้นหาด้วยเบอร์โทรศัพท์แทน",
				onClear: clearSearch,
			}}
		/>
	);
}
