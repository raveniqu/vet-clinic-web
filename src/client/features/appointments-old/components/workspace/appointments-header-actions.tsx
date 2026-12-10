import { BellRing, CalendarPlus, ClockAlert, RotateCcw } from "lucide-react";
import { QueueAppointmentsTrigger } from "#/client/features/appointments-old/components/queue/queue-appointments-trigger";
import { QueueWalkInTrigger } from "#/client/features/appointments-old/components/queue/queue-walk-in-trigger";
import { AppointmentsQuickSearch } from "#/client/features/appointments-old/components/workspace/appointments-quick-search";
import { useAppointmentsHeader } from "#/client/features/appointments-old/hooks/use-appointments-header";
import { BUTTON_TRANSLUCENT_CLASSNAME } from "#/client/shared/components/app-link";
import { Badge } from "#/client/shared/shadcn/components/ui/badge";
import { Button } from "#/client/shared/shadcn/components/ui/button";

export function AppointmentsHeaderActions() {
	const {
		activeTab,
		recallBadgeCount,
		handleOpenRecall,
		handleOpenExceptions,
		handleOpenCreateBooking,
		handleResetMockData,
	} = useAppointmentsHeader();

	return (
		<div className="flex flex-wrap items-center gap-2">
			<Button
				type="button"
				variant="ghost"
				size="sm"
				onClick={handleResetMockData}
			>
				<RotateCcw data-icon="inline-start" aria-hidden="true" />
				<span>รีเซ็ตข้อมูลทดลอง</span>
			</Button>

			<AppointmentsQuickSearch />

			{activeTab === "today" ? (
				<>
					<QueueAppointmentsTrigger />
					<QueueWalkInTrigger />
				</>
			) : (
				<>
					<Button
						type="button"
						variant="ghost"
						className={BUTTON_TRANSLUCENT_CLASSNAME}
						onClick={handleOpenRecall}
					>
						<BellRing data-icon="inline-start" aria-hidden="true" />
						<span>คิวติดตามนัดซ้ำ & วัคซีน</span>
						{recallBadgeCount > 0 ? (
							<Badge variant="secondary" className="tabular-nums">
								{recallBadgeCount}
							</Badge>
						) : null}
					</Button>

					<Button
						type="button"
						variant="ghost"
						className={BUTTON_TRANSLUCENT_CLASSNAME}
						onClick={handleOpenExceptions}
					>
						<ClockAlert data-icon="inline-start" aria-hidden="true" />
						<span>บล็อกเวลาสัตวแพทย์</span>
					</Button>

					<Button type="button" onClick={handleOpenCreateBooking}>
						<CalendarPlus data-icon="inline-start" aria-hidden="true" />
						<span>สร้างนัดหมาย</span>
					</Button>
				</>
			)}
		</div>
	);
}
