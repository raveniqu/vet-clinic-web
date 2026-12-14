import {
	AlertCircle,
	RotateCw,
	Search,
	UserRoundPlus,
	UsersRound,
} from "lucide-react";
import { useOwnersMobile } from "#/client/features/owners/hooks/use-owners-mobile";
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

	if (isEmptyDataset) {
		return (
			<Card className="col-span-full py-6">
				<Empty>
					<EmptyHeader>
						<EmptyMedia variant="icon">
							<UsersRound aria-hidden="true" />
						</EmptyMedia>
						<EmptyTitle className="text-base">
							ยังไม่มีข้อมูลเจ้าของสัตว์เลี้ยงในระบบ
						</EmptyTitle>
						<EmptyDescription className="text-sm leading-relaxed">
							เริ่มต้นด้วยการลงทะเบียนเจ้าของสัตว์เลี้ยงรายแรกเข้าสู่ระบบคลินิก
						</EmptyDescription>
					</EmptyHeader>
					<EmptyContent>
						<Button type="button" size="sm" onClick={openCreateOwner}>
							<UserRoundPlus data-icon="inline-start" aria-hidden="true" />
							<span>เพิ่มเจ้าของใหม่</span>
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
						<EmptyTitle className="text-base">ค้นหาเพื่อดูรายชื่อเจ้าของ</EmptyTitle>
						<EmptyDescription className="text-sm leading-relaxed">
							พิมพ์ชื่อ-นามสกุล, รหัสลูกค้า (OWN-...), เบอร์โทรศัพท์ หรือเลขประจำตัวผู้เสียภาษี
							13 หลัก ในช่องค้นหาด้านบน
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
				<Skeleton className="h-44 w-full rounded-2xl" />
				<Skeleton className="h-44 w-full rounded-2xl" />
				<Skeleton className="h-44 w-full rounded-2xl" />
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
							ไม่สามารถค้นหาข้อมูลเจ้าของสัตว์เลี้ยงได้
						</EmptyTitle>
						<EmptyDescription className="text-sm leading-relaxed">
							เกิดข้อผิดพลาดระหว่างเชื่อมต่อข้อมูล กรุณาลองใหม่อีกครั้ง
						</EmptyDescription>
					</EmptyHeader>
					<EmptyContent>
						<Button
							type="button"
							size="sm"
							variant="outline"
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
							<UsersRound aria-hidden="true" />
						</EmptyMedia>
						<EmptyTitle className="text-base">
							ไม่พบข้อมูลเจ้าของสัตว์เลี้ยงที่ตรงกับคำค้นหา
						</EmptyTitle>
						<EmptyDescription className="text-sm leading-relaxed">
							ลองตรวจสอบคำสะกด รหัสลูกค้า หรือเปลี่ยนไปค้นหาด้วยเบอร์โทรศัพท์แทน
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
