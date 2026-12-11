import { UsersRound } from "lucide-react";
import { useOwnersList } from "#/client/features/owners/hooks/use-owners-list";
import { useOwnersSearch } from "#/client/features/owners/hooks/use-owners-search";
import { BUTTON_TRANSLUCENT_CLASSNAME } from "#/client/shared/components/app-link";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import {
	Empty,
	EmptyContent,
	EmptyDescription,
	EmptyHeader,
	EmptyMedia,
	EmptyTitle,
} from "#/client/shared/shadcn/components/ui/empty";

export function OwnersTableEmpty() {
	const { isEmptyDataset, hasActiveFilter } = useOwnersList();
	const { resetFilters } = useOwnersSearch();

	return (
		<Empty className="px-6 py-10">
			<EmptyHeader>
				<EmptyMedia variant="icon">
					<UsersRound aria-hidden="true" />
				</EmptyMedia>
				<EmptyTitle className="text-base">
					{isEmptyDataset
						? "ยังไม่มีข้อมูลเจ้าของสัตว์เลี้ยงในระบบ"
						: "ไม่พบข้อมูลเจ้าของสัตว์เลี้ยงที่ตรงกับตัวกรอง"}
				</EmptyTitle>
				<EmptyDescription className="text-sm leading-relaxed">
					{isEmptyDataset
						? "เริ่มต้นด้วยการลงทะเบียนเจ้าของสัตว์เลี้ยงใหม่จากปุ่มด้านบน"
						: "ลองปรับคำค้นหา ประเภทลูกค้า หรือช่องทางที่รู้จักใหม่อีกครั้ง"}
				</EmptyDescription>
			</EmptyHeader>
			{hasActiveFilter ? (
				<EmptyContent>
					<Button
						type="button"
						variant="ghost"
						className={BUTTON_TRANSLUCENT_CLASSNAME}
						onClick={resetFilters}
					>
						ล้างคำค้นหา
					</Button>
				</EmptyContent>
			) : null}
		</Empty>
	);
}
