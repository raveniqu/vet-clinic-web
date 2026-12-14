import { cn } from "cn";
import { CalendarClock, ChevronRight } from "lucide-react";
import { useQueueSummaryBodyWaitingList } from "#/client/features/appointments/hooks/queue/use-queue-summary-body-waiting-list";
import { Badge } from "#/client/shared/shadcn/components/ui/badge";
import {
	Item,
	ItemActions,
	ItemContent,
	ItemDescription,
	ItemTitle,
} from "#/client/shared/shadcn/components/ui/item";

export function QueueSummaryBodyWaitingList() {
	const {
		pendingAppointmentsCount,
		appointmentsAriaLabel,
		openAppointmentsDrawer,
	} = useQueueSummaryBodyWaitingList();

	return (
		<Item
			variant={pendingAppointmentsCount > 0 ? "outline" : "muted"}
			render={
				<button
					type="button"
					aria-label={appointmentsAriaLabel}
					onClick={openAppointmentsDrawer}
				/>
			}
			className={cn(
				"flex-nowrap items-center justify-between gap-3 rounded-xl p-3 text-left transition-colors duration-150 motion-reduce:transition-none",
				"@xl:grid @xl:w-52 @xl:shrink-0 @xl:grid-cols-[1fr_auto] @xl:content-between @2xl:w-64 @3xl:w-72",
				pendingAppointmentsCount > 0
					? "border-0 bg-primary/5 ring ring-primary/20 hover:bg-primary/10"
					: "bg-muted/50 hover:bg-muted",
			)}
		>
			<span
				aria-hidden="true"
				className="flex shrink-0 items-center justify-center rounded-lg bg-primary/10 p-2 text-primary @xl:col-start-1 @xl:row-start-1 @xl:justify-self-start"
			>
				<CalendarClock className="size-4" />
			</span>

			<ItemContent className="min-w-0 gap-0 @xl:col-span-full @xl:row-start-2">
				<ItemTitle className="line-clamp-none text-sm font-semibold text-foreground">
					นัดหมายวันนี้รอเช็คอิน
				</ItemTitle>
				<ItemDescription
					className={cn(
						"text-xs leading-relaxed",
						pendingAppointmentsCount > 0
							? "font-medium text-primary"
							: "text-muted-foreground",
					)}
				>
					{pendingAppointmentsCount > 0
						? "แตะเพื่อดูรายการและเช็คอิน"
						: "เช็คอินครบแล้ว · ดูรายการทั้งหมด"}
				</ItemDescription>
			</ItemContent>

			<ItemActions className="shrink-0 gap-2 @xl:col-start-2 @xl:row-start-1 @xl:self-center">
				<Badge
					variant={pendingAppointmentsCount > 0 ? "default" : "secondary"}
					className="tabular-nums"
				>
					{pendingAppointmentsCount}
				</Badge>
				<ChevronRight
					className="size-4 text-muted-foreground"
					aria-hidden="true"
				/>
			</ItemActions>
		</Item>
	);
}
