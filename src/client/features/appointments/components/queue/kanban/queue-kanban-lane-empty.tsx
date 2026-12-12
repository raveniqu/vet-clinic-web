import { ClipboardList, SearchX } from "lucide-react";
import { useQueueKanbanLane } from "#/client/features/appointments/hooks/queue/use-queue-kanban-lane";
import {
	Empty,
	EmptyDescription,
	EmptyHeader,
	EmptyMedia,
	EmptyTitle,
} from "#/client/shared/shadcn/components/ui/empty";

export function QueueKanbanLaneEmpty() {
	const { hasActiveFilters } = useQueueKanbanLane();

	return (
		<Empty className="gap-3 p-6">
			<EmptyHeader>
				<EmptyMedia variant="icon">
					{hasActiveFilters ? (
						<SearchX aria-hidden="true" />
					) : (
						<ClipboardList aria-hidden="true" />
					)}
				</EmptyMedia>
				<EmptyTitle className="text-sm font-medium">
					{hasActiveFilters ? "ไม่พบคิวตามตัวกรอง" : "ยังไม่มีคิวในสถานะนี้"}
				</EmptyTitle>
				<EmptyDescription className="text-xs leading-relaxed">
					{hasActiveFilters
						? "ลองปรับคำค้นหาหรือตัวกรองเพื่อดูรายการคิวอื่น"
						: "ลากการ์ดคิวมาวาง หรือใช้เมนูเปลี่ยนสถานะเพื่อย้ายคิวเข้ามา"}
				</EmptyDescription>
			</EmptyHeader>
		</Empty>
	);
}
