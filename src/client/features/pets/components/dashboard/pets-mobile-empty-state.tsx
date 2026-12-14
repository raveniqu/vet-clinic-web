import { AlertCircle, PawPrint, Plus, RotateCw, Search } from "lucide-react";
import { usePetsMobile } from "#/client/features/pets/hooks/use-pets-mobile";
import { BUTTON_TRANSLUCENT_HOVER } from "#/client/shared/components/app-link";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import { Card } from "#/client/shared/shadcn/components/ui/card";
import {
	Empty,
	EmptyContent,
	EmptyDescription,
	EmptyHeader,
	EmptyMedia,
	EmptyTitle,
} from "#/client/shared/shadcn/components/ui/empty";
import { Skeleton } from "#/client/shared/shadcn/components/ui/skeleton";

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

	if (isEmptyDataset) {
		return (
			<Card className="col-span-full py-6">
				<Empty>
					<EmptyHeader>
						<EmptyMedia variant="icon">
							<PawPrint aria-hidden="true" />
						</EmptyMedia>
						<EmptyTitle className="text-base">
							ยังไม่มีข้อมูลสัตว์เลี้ยงในระบบ
						</EmptyTitle>
						<EmptyDescription className="text-sm leading-relaxed">
							เริ่มต้นด้วยการลงทะเบียนสัตว์เลี้ยงตัวแรกเข้าสู่ระบบคลินิก
						</EmptyDescription>
					</EmptyHeader>
					<EmptyContent>
						<Button type="button" size="sm" onClick={openCreatePet}>
							<Plus data-icon="inline-start" aria-hidden="true" />
							<span>ลงทะเบียนสัตว์ใหม่</span>
						</Button>
					</EmptyContent>
				</Empty>
			</Card>
		);
	}

	if (isSearchIdle) {
		return (
			<Card className="col-span-full py-6">
				<Empty>
					<EmptyHeader>
						<EmptyMedia variant="icon">
							<Search aria-hidden="true" />
						</EmptyMedia>
						<EmptyTitle className="text-base">ค้นหาเพื่อดูรายชื่อสัตว์เลี้ยง</EmptyTitle>
						<EmptyDescription className="text-sm leading-relaxed">
							พิมพ์ชื่อสัตว์เลี้ยง หรือรหัสสัตว์เลี้ยง (PET-...) ในช่องค้นหาด้านบน
						</EmptyDescription>
					</EmptyHeader>
					<EmptyContent>
						<Button type="button" size="sm" onClick={focusSearchInput}>
							<Search data-icon="inline-start" aria-hidden="true" />
							<span>เริ่มพิมพ์ค้นหา</span>
						</Button>
					</EmptyContent>
				</Empty>
			</Card>
		);
	}

	if (isPending) {
		return (
			<div className="col-span-full flex flex-col gap-4">
				<Skeleton className="h-48 w-full rounded-2xl" />
				<Skeleton className="h-48 w-full rounded-2xl" />
				<Skeleton className="h-48 w-full rounded-2xl" />
			</div>
		);
	}

	if (isError) {
		return (
			<Card className="col-span-full py-6">
				<Empty>
					<EmptyHeader>
						<EmptyMedia variant="icon">
							<AlertCircle aria-hidden="true" />
						</EmptyMedia>
						<EmptyTitle className="text-base">
							ไม่สามารถค้นหาข้อมูลสัตว์เลี้ยงได้
						</EmptyTitle>
						<EmptyDescription className="text-sm leading-relaxed">
							เกิดข้อผิดพลาดระหว่างเชื่อมต่อข้อมูล กรุณาลองใหม่อีกครั้ง
						</EmptyDescription>
					</EmptyHeader>
					<EmptyContent>
						<Button
							type="button"
							size="sm"
							variant="ghost"
							className={BUTTON_TRANSLUCENT_HOVER}
							onClick={retrySearch}
						>
							<RotateCw data-icon="inline-start" aria-hidden="true" />
							<span>ลองใหม่</span>
						</Button>
					</EmptyContent>
				</Empty>
			</Card>
		);
	}

	if (cards.length === 0) {
		return (
			<Card className="col-span-full py-6">
				<Empty>
					<EmptyHeader>
						<EmptyMedia variant="icon">
							<PawPrint aria-hidden="true" />
						</EmptyMedia>
						<EmptyTitle className="text-base">
							ไม่พบข้อมูลสัตว์เลี้ยงที่ตรงกับคำค้นหา
						</EmptyTitle>
						<EmptyDescription className="text-sm leading-relaxed">
							ลองตรวจสอบคำสะกดของชื่อสัตว์เลี้ยง หรือรหัส PET- ในระบบอีกครั้ง
						</EmptyDescription>
					</EmptyHeader>
					<EmptyContent>
						<Button
							type="button"
							size="sm"
							variant="outline"
							onClick={clearSearch}
						>
							ล้างคำค้นหา
						</Button>
					</EmptyContent>
				</Empty>
			</Card>
		);
	}

	return null;
}
