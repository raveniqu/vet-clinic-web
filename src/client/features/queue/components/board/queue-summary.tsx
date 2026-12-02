import { CalendarClock, Clock, PauseCircle, Stethoscope } from "lucide-react";
import { useQueueSummary } from "#/client/features/queue/hooks/use-queue-summary";
import {
	Item,
	ItemActions,
	ItemContent,
	ItemDescription,
	ItemGroup,
	ItemTitle,
} from "#/client/shared/shadcn/components/ui/item";

export function QueueSummary() {
	const {
		waitingCount,
		priorityWaitingCount,
		activeCareCount,
		calledCount,
		inServiceCount,
		holdOrSkippedCount,
		pendingAppointmentsCount,
		openAppointmentsDrawer,
	} = useQueueSummary();

	return (
		<ItemGroup className="col-span-full grid grid-cols-2 lg:grid-cols-4">
			<Item className="bg-warning/10 text-warning" size="sm">
				<ItemContent>
					<ItemDescription>รอเรียกคิว</ItemDescription>
					<ItemTitle className="text-xl tabular-nums md:text-2xl">
						{waitingCount}
					</ItemTitle>
					<ItemDescription className="text-xs">
						{priorityWaitingCount > 0
							? `ด่วน/ฉุกเฉิน ${priorityWaitingCount} เคส`
							: "คิวปกติทั้งหมด"}
					</ItemDescription>
				</ItemContent>
				<ItemActions>
					<span className="rounded-full bg-warning/10 p-2 text-warning">
						<Clock className="size-5" aria-hidden="true" />
					</span>
				</ItemActions>
			</Item>

			<Item className="bg-info/10 text-info" size="sm">
				<ItemContent>
					<ItemDescription>กำลังเรียก / กำลังตรวจ</ItemDescription>
					<ItemTitle className="text-xl tabular-nums md:text-2xl">
						{activeCareCount}
					</ItemTitle>
					<ItemDescription className="text-xs tabular-nums">
						เรียก {calledCount} · ตรวจ {inServiceCount}
					</ItemDescription>
				</ItemContent>
				<ItemActions>
					<span className="rounded-full bg-info/10 p-2 text-info">
						<Stethoscope className="size-5" aria-hidden="true" />
					</span>
				</ItemActions>
			</Item>

			<Item variant="muted" size="sm">
				<ItemContent>
					<ItemDescription>พัก / ข้ามคิว</ItemDescription>
					<ItemTitle className="text-xl tabular-nums md:text-2xl">
						{holdOrSkippedCount}
					</ItemTitle>
					<ItemDescription className="text-xs">
						รอเรียกซ้ำหรือรอผลตรวจ
					</ItemDescription>
				</ItemContent>
				<ItemActions>
					<span className="rounded-full bg-secondary p-2 text-muted-foreground">
						<PauseCircle className="size-5" aria-hidden="true" />
					</span>
				</ItemActions>
			</Item>

			<Item
				variant="outline"
				size="sm"
				render={<button type="button" onClick={openAppointmentsDrawer} />}
				className="cursor-pointer text-left hover:bg-muted/60"
			>
				<ItemContent>
					<ItemDescription>นัดหมายวันนี้รอเช็คอิน</ItemDescription>
					<ItemTitle className="text-xl tabular-nums md:text-2xl">
						{pendingAppointmentsCount}
					</ItemTitle>
					<ItemDescription className="text-xs text-primary">
						คลิกเพื่อดูและเช็คอิน
					</ItemDescription>
				</ItemContent>
				<ItemActions>
					<span className="rounded-full bg-primary/10 p-2 text-primary">
						<CalendarClock className="size-5" aria-hidden="true" />
					</span>
				</ItemActions>
			</Item>
		</ItemGroup>
	);
}
