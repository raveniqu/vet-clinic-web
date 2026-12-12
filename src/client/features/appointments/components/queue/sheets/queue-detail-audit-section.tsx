import { History } from "lucide-react";
import { useQueueDetailAudit } from "#/client/features/appointments/hooks/queue/use-queue-detail-audit";
import {
	AppCard,
	AppCardContent,
	AppCardHeader,
	AppCardTitle,
} from "#/client/shared/components/app-card";

export function QueueDetailAuditSection() {
	const {
		hasEntry,
		createdAtLabel,
		createdByName,
		updatedAtLabel,
		updatedByName,
	} = useQueueDetailAudit();

	if (!hasEntry) {
		return null;
	}

	return (
		<AppCard>
			<AppCardHeader>
				<AppCardTitle>
					<History
						className="size-4 shrink-0 stroke-primary"
						aria-hidden="true"
					/>
					<span>ประวัติการบันทึกรายการ</span>
				</AppCardTitle>
			</AppCardHeader>
			<AppCardContent className="gap-2 text-xs text-muted-foreground">
				<div className="flex flex-wrap items-center justify-between gap-2">
					<span>เปิดคิวเมื่อ {createdAtLabel}</span>
					<span>ผู้บันทึก: {createdByName}</span>
				</div>
				<div className="flex flex-wrap items-center justify-between gap-2">
					<span>อัปเดตล่าสุด {updatedAtLabel}</span>
					<span>ผู้แก้ไขล่าสุด: {updatedByName ?? createdByName}</span>
				</div>
			</AppCardContent>
		</AppCard>
	);
}
