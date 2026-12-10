import { History } from "lucide-react";
import { useQueueDetailAuditSection } from "#/client/features/appointments-old/hooks/use-queue-detail-sections";
import {
	AppFieldLegend,
	AppFieldSet,
} from "#/client/shared/components/app-field";

export function QueueDetailAuditSection() {
	const { isVisible, audit } = useQueueDetailAuditSection();

	if (!isVisible || !audit) {
		return null;
	}

	return (
		<AppFieldSet className="gap-4">
			<AppFieldLegend>
				<History aria-hidden="true" />
				<span>ประวัติการบันทึก</span>
			</AppFieldLegend>

			<dl className="grid grid-cols-1 gap-4 px-2 text-sm sm:grid-cols-2">
				<div className="flex flex-col gap-2">
					<dt className="text-muted-foreground">วันที่รับบริการ / ลำดับคิว</dt>
					<dd className="font-medium text-foreground tabular-nums">
						{audit.queueDateIso} · ลำดับที่ {audit.sequenceNumber}
					</dd>
				</div>

				<div className="flex flex-col gap-2">
					<dt className="text-muted-foreground">ลงทะเบียนคิวเมื่อ</dt>
					<dd className="font-medium text-foreground tabular-nums">
						<time dateTime={audit.createdAt}>{audit.createdAtLabel}</time>
					</dd>
				</div>

				<div className="flex flex-col gap-2">
					<dt className="text-muted-foreground">ผู้ลงทะเบียนคิว</dt>
					<dd className="leading-relaxed font-medium text-foreground">
						{audit.createdByName}
					</dd>
				</div>

				<div className="flex flex-col gap-2">
					<dt className="text-muted-foreground">อัปเดตล่าสุด</dt>
					<dd className="leading-relaxed font-medium text-foreground tabular-nums">
						<time dateTime={audit.updatedAt}>{audit.updatedAtLabel}</time> โดย{" "}
						{audit.updatedByName}
					</dd>
				</div>
			</dl>
		</AppFieldSet>
	);
}
