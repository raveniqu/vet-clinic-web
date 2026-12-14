import { cn } from "cn";
import type { QueueSummaryTileTone } from "#/client/features/appointments/hooks/queue/use-queue-summary-body-filter-group";
import { useQueueSummaryBodyFilterGroup } from "#/client/features/appointments/hooks/queue/use-queue-summary-body-filter-group";
import { Item, ItemGroup } from "#/client/shared/shadcn/components/ui/item";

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

export function QueueSummaryBodyFilterGroup() {
	const { isMobile, groupAriaLabel, laneTiles } =
		useQueueSummaryBodyFilterGroup();

	return (
		<ItemGroup
			role="group"
			aria-label={groupAriaLabel}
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
										tile.isActive ? toneClasses.activeBar : "bg-transparent",
									)}
								/>
							) : null}
						</div>
					</Item>
				);
			})}
		</ItemGroup>
	);
}
