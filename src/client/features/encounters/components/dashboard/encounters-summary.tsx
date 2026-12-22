import { cn } from "cn";
import {
	CheckCircle2,
	ClipboardList,
	FileCheck2,
	Hourglass,
} from "lucide-react";
import type {
	EncounterKpiCardKey,
	EncounterKpiCardTone,
} from "#/client/features/encounters/hooks/use-encounters-summary";
import { useEncountersSummary } from "#/client/features/encounters/hooks/use-encounters-summary";
import {
	Item,
	ItemActions,
	ItemContent,
	ItemDescription,
	ItemGroup,
	ItemTitle,
} from "#/client/shared/shadcn/components/ui/item";
import { Skeleton } from "#/client/shared/shadcn/components/ui/skeleton";

const CARD_TONE_CLASS_MAP: Record<
	EncounterKpiCardTone,
	{
		readonly card: string;
		readonly activeCard: string;
		readonly value: string;
		readonly iconWrap: string;
	}
> = {
	warning: {
		card: "bg-warning/10 hover:bg-warning/15",
		activeCard: "bg-warning/20",
		value: "text-warning",
		iconWrap: "bg-warning/15 text-warning",
	},
	info: {
		card: "bg-info/10 hover:bg-info/15",
		activeCard: "bg-info/20",
		value: "text-info",
		iconWrap: "bg-info/15 text-info",
	},
	negative: {
		card: "bg-destructive/10 hover:bg-destructive/15",
		activeCard: "bg-destructive/20",
		value: "text-destructive",
		iconWrap: "bg-destructive/15 text-destructive",
	},
	success: {
		card: "bg-success/10 hover:bg-success/15",
		activeCard: "bg-success/20",
		value: "text-success",
		iconWrap: "bg-success/15 text-success",
	},
};

const CARD_ICON_MAP: Record<EncounterKpiCardKey, typeof Hourglass> = {
	IN_PROGRESS: Hourglass,
	WAITING_RESULTS: ClipboardList,
	READY_FOR_DISCHARGE: FileCheck2,
	CLOSED_TODAY: CheckCircle2,
};

export function EncountersSummary() {
	const { cards, isLoading } = useEncountersSummary();

	return (
		<ItemGroup className="col-span-full grid grid-cols-2 gap-4 lg:grid-cols-4">
			{cards.map((card) => {
				const toneStyles = CARD_TONE_CLASS_MAP[card.tone];
				const Icon = CARD_ICON_MAP[card.key];

				return (
					<Item
						key={card.key}
						variant={card.isActive ? "outline" : "default"}
						size="sm"
						className={cn(
							"cursor-pointer gap-4 text-left transition-colors motion-reduce:transition-none",
							card.isActive ? toneStyles.activeCard : toneStyles.card,
						)}
						render={
							<button
								type="button"
								aria-pressed={card.isActive}
								onClick={card.onToggle}
							/>
						}
					>
						<ItemContent className="gap-2">
							<ItemDescription className="text-sm font-medium text-foreground">
								{card.title}
							</ItemDescription>
							{isLoading ? (
								<Skeleton className="h-8 w-16 rounded-md" />
							) : (
								<ItemTitle
									className={cn(
										"text-xl font-bold tabular-nums md:text-2xl",
										toneStyles.value,
									)}
								>
									{card.count}
								</ItemTitle>
							)}
						</ItemContent>
						<ItemActions>
							<span className={cn("rounded-full p-2", toneStyles.iconWrap)}>
								<Icon className="size-5" aria-hidden="true" />
							</span>
						</ItemActions>
					</Item>
				);
			})}
		</ItemGroup>
	);
}
