import { EncounterRowProvider } from "#/client/features/encounters/contexts/encounter-row.context";
import { useEncountersMobile } from "#/client/features/encounters/hooks/use-encounters-mobile";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import { Skeleton } from "#/client/shared/shadcn/components/ui/skeleton";
import { EncountersCardItem } from "./encounters-card-item";
import { EncountersMobileEmptyState } from "./encounters-mobile-empty-state";

export function EncountersCardView() {
	const {
		cards,
		totalItems,
		isLoading,
		isError,
		hasNextPage,
		isFetchingNextPage,
		fetchNextPage,
	} = useEncountersMobile();

	if (isLoading) {
		return (
			<div className="col-span-full flex flex-col gap-3">
				<Skeleton className="h-44 w-full rounded-2xl" />
				<Skeleton className="h-44 w-full rounded-2xl" />
				<Skeleton className="h-44 w-full rounded-2xl" />
			</div>
		);
	}

	if (isError || cards.length === 0) {
		return (
			<div className="col-span-full">
				<EncountersMobileEmptyState />
			</div>
		);
	}

	return (
		<div className="col-span-full flex flex-col gap-3">
			<p className="text-xs font-medium text-muted-foreground tabular-nums">
				กำลังแสดง {cards.length} จาก {totalItems} รายการ
			</p>
			<div className="flex flex-col gap-3">
				{cards.map((card) => (
					<EncounterRowProvider
						key={card.encounterId}
						encounter={card.encounter}
					>
						<EncountersCardItem />
					</EncounterRowProvider>
				))}
			</div>
			{hasNextPage ? (
				<Button
					type="button"
					variant="outline"
					size="sm"
					disabled={isFetchingNextPage}
					onClick={fetchNextPage}
					className="w-full"
				>
					{isFetchingNextPage ? "กำลังโหลดเพิ่มเติม..." : "โหลดเพิ่มเติม"}
				</Button>
			) : null}
		</div>
	);
}
