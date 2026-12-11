import { PawPrint } from "lucide-react";
import { usePetsList } from "#/client/features/pets/hooks/use-pets-list";
import { usePetsSearch } from "#/client/features/pets/hooks/use-pets-search";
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

export function PetsTableEmpty() {
	const { isEmptyDataset, hasActiveFilter } = usePetsList();
	const { resetFilters } = usePetsSearch();

	return (
		<Empty className="px-6 py-10">
			<EmptyHeader>
				<EmptyMedia variant="icon">
					<PawPrint aria-hidden="true" />
				</EmptyMedia>
				<EmptyTitle className="text-base">
					{isEmptyDataset
						? "ยังไม่มีข้อมูลสัตว์เลี้ยงในระบบ"
						: "ไม่พบข้อมูลสัตว์เลี้ยงที่ตรงกับตัวกรอง"}
				</EmptyTitle>
				<EmptyDescription className="text-sm leading-relaxed">
					{isEmptyDataset
						? "เริ่มต้นด้วยการลงทะเบียนสัตว์เลี้ยงตัวแรกเข้าสู่ระบบคลินิกจากปุ่มด้านบน"
						: "ลองตรวจสอบคำค้นหาชื่อสัตว์เลี้ยงหรือรหัสสัตว์เลี้ยงใหม่อีกครั้ง"}
				</EmptyDescription>
			</EmptyHeader>
			{hasActiveFilter ? (
				<EmptyContent>
					<Button
						type="button"
						size="sm"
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
