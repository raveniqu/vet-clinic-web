import {
	CalendarCheck,
	CheckCircle2,
	Clock,
	FilterX,
	PauseCircle,
	Stethoscope,
	UserPlus,
} from "lucide-react";
import { useQueueLane } from "#/client/features/queue/hooks/use-queue-lane";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import {
	Empty,
	EmptyContent,
	EmptyDescription,
	EmptyHeader,
	EmptyMedia,
	EmptyTitle,
} from "#/client/shared/shadcn/components/ui/empty";

export function QueueLaneEmpty() {
	const {
		laneId,
		hasActiveFilters,
		clearAllFilters,
		openWalkIn,
		openAppointments,
	} = useQueueLane();

	if (hasActiveFilters) {
		return (
			<Empty className="p-6">
				<EmptyHeader>
					<EmptyMedia variant="icon">
						<FilterX aria-hidden="true" />
					</EmptyMedia>
					<EmptyTitle className="text-sm">ไม่พบคิวที่ตรงกับตัวกรอง</EmptyTitle>
					<EmptyDescription className="text-xs leading-relaxed">
						ลองล้างคำค้นหาหรือปรับตัวกรองด้านบนเพื่อดูคิวทั้งหมดในสถานะนี้
					</EmptyDescription>
				</EmptyHeader>
				<EmptyContent>
					<Button
						type="button"
						variant="outline"
						size="xs"
						onClick={clearAllFilters}
					>
						ล้างตัวกรองทั้งหมด
					</Button>
				</EmptyContent>
			</Empty>
		);
	}

	if (laneId === "WAITING") {
		return (
			<Empty className="p-6">
				<EmptyHeader>
					<EmptyMedia variant="icon">
						<Clock aria-hidden="true" />
					</EmptyMedia>
					<EmptyTitle className="text-sm">ยังไม่มีคิวรอเรียก</EmptyTitle>
					<EmptyDescription className="text-xs leading-relaxed">
						รับลูกค้า Walk-in หรือเช็คอินผู้มาตามนัดหมายวันนี้เข้าสู่คิวได้เลย
					</EmptyDescription>
				</EmptyHeader>
				<EmptyContent className="flex-row flex-wrap justify-center gap-2">
					<Button type="button" size="xs" onClick={openWalkIn}>
						<UserPlus data-icon="inline-start" aria-hidden="true" />
						<span>รับ Walk-in</span>
					</Button>
					<Button
						type="button"
						variant="outline"
						size="xs"
						onClick={openAppointments}
					>
						<CalendarCheck data-icon="inline-start" aria-hidden="true" />
						<span>เช็คอินนัด</span>
					</Button>
				</EmptyContent>
			</Empty>
		);
	}

	if (laneId === "CALLED") {
		return (
			<Empty className="p-6">
				<EmptyHeader>
					<EmptyMedia variant="icon">
						<Clock aria-hidden="true" />
					</EmptyMedia>
					<EmptyTitle className="text-sm">ไม่มีคิวที่กำลังเรียก</EmptyTitle>
					<EmptyDescription className="text-xs leading-relaxed">
						กด "เรียกคิว" หรือลากการ์ดจากคอลัมน์รอเรียกมาที่นี่เมื่อพร้อมตรวจ
					</EmptyDescription>
				</EmptyHeader>
			</Empty>
		);
	}

	if (laneId === "IN_SERVICE") {
		return (
			<Empty className="p-6">
				<EmptyHeader>
					<EmptyMedia variant="icon">
						<Stethoscope aria-hidden="true" />
					</EmptyMedia>
					<EmptyTitle className="text-sm">ยังไม่มีเคสในห้องตรวจ</EmptyTitle>
					<EmptyDescription className="text-xs leading-relaxed">
						ส่งคิวที่กำลังเรียกเข้าสู่ห้องตรวจเพื่อเปิดเวชระเบียนใน Domain 03
					</EmptyDescription>
				</EmptyHeader>
			</Empty>
		);
	}

	if (laneId === "HOLD_OR_SKIPPED") {
		return (
			<Empty className="p-6">
				<EmptyHeader>
					<EmptyMedia variant="icon">
						<PauseCircle aria-hidden="true" />
					</EmptyMedia>
					<EmptyTitle className="text-sm">ไม่มีคิวพักหรือข้ามคิว</EmptyTitle>
					<EmptyDescription className="text-xs leading-relaxed">
						คิวที่พักรอผลตรวจหรือเรียกแล้วไม่ขานรับจะแสดงรวมไว้ที่นี่
					</EmptyDescription>
				</EmptyHeader>
			</Empty>
		);
	}

	return (
		<Empty className="p-6">
			<EmptyHeader>
				<EmptyMedia variant="icon">
					<CheckCircle2 aria-hidden="true" />
				</EmptyMedia>
				<EmptyTitle className="text-sm">ยังไม่มีคิวที่เสร็จสิ้น</EmptyTitle>
				<EmptyDescription className="text-xs leading-relaxed">
					รายการที่ตรวจรักษาและปิดคิวเรียบร้อยแล้วในวันนี้จะแสดงที่นี่
				</EmptyDescription>
			</EmptyHeader>
		</Empty>
	);
}
