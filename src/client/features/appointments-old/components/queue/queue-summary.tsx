import { cn } from "cn";
import {
	AlertTriangle,
	CalendarClock,
	ChevronRight,
	Siren,
} from "lucide-react";
import type { QueueSummaryTileTone } from "#/client/features/appointments-old/hooks/use-queue-summary";
import { useQueueSummary } from "#/client/features/appointments-old/hooks/use-queue-summary";
import {
	NegativeBadge,
	WarningBadge,
} from "#/client/shared/components/app-badge";
import {
	AppCard,
	AppCardContent,
	AppCardHeader,
} from "#/client/shared/components/app-card";
import { Badge } from "#/client/shared/shadcn/components/ui/badge";
import {
	Item,
	ItemActions,
	ItemContent,
	ItemDescription,
	ItemTitle,
} from "#/client/shared/shadcn/components/ui/item";
import { Separator } from "#/client/shared/shadcn/components/ui/separator";

const TILE_TONE_CLASSES: Record<
	QueueSummaryTileTone,
	{
		dot: string;
		activeSurface: string;
		kanbanSurface: string;
		count: string;
		activeBar: string;
	}
> = {
	warning: {
		dot: "bg-warning",
		activeSurface:
			"bg-warning/10 border-0 ring ring-warning/30 shadow-xs hover:bg-warning/15",
		kanbanSurface:
			"bg-warning/5 border-0 ring ring-warning/20 hover:bg-warning/10",
		count: "text-amber-700 dark:text-amber-400",
		activeBar: "bg-warning",
	},
	info: {
		dot: "bg-info",
		activeSurface:
			"bg-info/10 border-0 ring ring-info/30 shadow-xs hover:bg-info/15",
		kanbanSurface: "bg-info/5 border-0 ring ring-info/20 hover:bg-info/10",
		count: "text-info",
		activeBar: "bg-info",
	},
	neutral: {
		dot: "bg-muted-foreground/50",
		activeSurface: "bg-secondary shadow-xs hover:bg-secondary/80",
		kanbanSurface: "bg-muted/40 hover:bg-muted/70",
		count: "text-foreground",
		activeBar: "bg-foreground/70",
	},
};

export function QueueSummary() {
	const {
		isMobile,
		activeTotalCount,
		emergencyActiveCount,
		urgentActiveCount,
		waitingCount,
		inServiceCount,
		holdOrSkippedCount,
		pendingAppointmentsCount,
		laneTiles,
		appointmentsAriaLabel,
		openAppointmentsDrawer,
	} = useQueueSummary();

	const proportionSegments = [
		{ key: "waiting", count: waitingCount, barClassName: "bg-warning" },
		{ key: "in-service", count: inServiceCount, barClassName: "bg-info" },
		{
			key: "hold-or-skipped",
			count: holdOrSkippedCount,
			barClassName: "bg-muted-foreground/50",
		},
	].filter((segment) => segment.count > 0);

	return (
		<AppCard className="@container col-span-full">
			<AppCardHeader className="gap-3 p-4">
				<div className="flex flex-wrap items-center justify-between gap-2">
					<h2 className="flex items-baseline gap-2">
						<span className="text-2xl leading-none font-bold tracking-tight text-foreground tabular-nums">
							{activeTotalCount}
						</span>
						<span className="text-sm font-medium text-muted-foreground">
							{activeTotalCount > 0 ? "คิวที่กำลังดูแล" : "ยังไม่มีคิวที่กำลังดูแล"}
						</span>
					</h2>

					{emergencyActiveCount > 0 || urgentActiveCount > 0 ? (
						<div className="flex flex-wrap items-center gap-2">
							{emergencyActiveCount > 0 ? (
								<NegativeBadge className="tabular-nums">
									<Siren aria-hidden="true" />
									<span>ฉุกเฉิน {emergencyActiveCount}</span>
								</NegativeBadge>
							) : null}
							{urgentActiveCount > 0 ? (
								<WarningBadge className="tabular-nums">
									<AlertTriangle aria-hidden="true" />
									<span>เร่งด่วน {urgentActiveCount}</span>
								</WarningBadge>
							) : null}
						</div>
					) : null}
				</div>

				<div
					aria-hidden="true"
					className={cn(
						"flex h-2 w-full gap-1 overflow-hidden rounded-full",
						activeTotalCount > 0 ? "bg-transparent" : "bg-muted",
					)}
				>
					{proportionSegments.map((segment) => (
						<span
							key={segment.key}
							style={{ flexGrow: segment.count }}
							className={cn(
								"h-full min-w-2 rounded-full transition-all duration-200 ease-out motion-reduce:transition-none",
								segment.barClassName,
							)}
						/>
					))}
				</div>
			</AppCardHeader>

			<AppCardContent className="p-3 @sm:p-4">
				<div className="flex flex-col gap-3 @xl:flex-row @xl:items-stretch">
					<fieldset
						aria-label={
							isMobile ? "สลับดูรายการตามสถานะคิว" : "เลื่อนไปยังคอลัมน์สถานะคิวบนกระดาน"
						}
						className="grid min-w-0 grid-cols-3 gap-2 @xl:flex-1 @xl:gap-3"
					>
						{laneTiles.map((tile) => {
							const toneClasses = TILE_TONE_CLASSES[tile.tone];
							const surfaceClassName = isMobile
								? tile.isActive
									? toneClasses.activeSurface
									: "bg-muted/50 hover:bg-muted"
								: toneClasses.kanbanSurface;

							return (
								<Item
									key={tile.id}
									variant={!isMobile || tile.isActive ? "outline" : "muted"}
									render={
										<button
											type="button"
											aria-pressed={tile.ariaPressed}
											aria-label={tile.ariaLabel}
											onClick={tile.onSelect}
										/>
									}
									className={cn(
										"h-full flex-col flex-nowrap items-stretch justify-between gap-2 rounded-xl p-2 text-left transition-colors duration-150 motion-reduce:transition-none @sm:p-3",
										surfaceClassName,
									)}
								>
									<div className="flex flex-col gap-1">
										<span className="flex items-center gap-1 text-xs font-medium text-foreground @sm:gap-2 @sm:text-sm">
											<span
												aria-hidden="true"
												className={cn(
													"size-2 shrink-0 rounded-full",
													toneClasses.dot,
												)}
											/>
											<span>{tile.label}</span>
										</span>
										<span
											className={cn(
												"text-xl leading-none font-bold tracking-tight tabular-nums @sm:text-2xl",
												toneClasses.count,
											)}
										>
											{tile.count}
										</span>
									</div>

									<div className="flex flex-col gap-2">
										<span className="text-xs leading-relaxed text-muted-foreground tabular-nums">
											{tile.sublabel}
										</span>
										{isMobile ? (
											<span
												aria-hidden="true"
												className={cn(
													"h-1 w-full rounded-full transition-colors duration-150 motion-reduce:transition-none",
													tile.isActive
														? toneClasses.activeBar
														: "bg-transparent",
												)}
											/>
										) : null}
									</div>
								</Item>
							);
						})}
					</fieldset>

					<Separator orientation="vertical" className="hidden @xl:block" />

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
				</div>
			</AppCardContent>
		</AppCard>
	);
}
