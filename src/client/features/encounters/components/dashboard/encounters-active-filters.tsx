import { RotateCcw, X } from "lucide-react";
import { useEncountersActiveFilters } from "#/client/features/encounters/hooks/use-encounters-active-filters";
import { Badge } from "#/client/shared/shadcn/components/ui/badge";
import { Button } from "#/client/shared/shadcn/components/ui/button";

export function EncountersActiveFilters() {
	const { chips, hasActiveFilters, clearAllFilters } =
		useEncountersActiveFilters();

	if (!hasActiveFilters || chips.length === 0) {
		return null;
	}

	return (
		<div className="flex flex-wrap items-center gap-2 pt-1">
			<span className="text-xs font-medium text-muted-foreground">
				ตัวกรองที่ใช้งาน:
			</span>
			{chips.map((chip) => (
				<Badge
					key={chip.id}
					variant="secondary"
					className="gap-1 pr-1 text-xs font-normal"
				>
					<span className="max-w-52 truncate">{chip.label}</span>
					<button
						type="button"
						onClick={chip.onRemove}
						aria-label={`ลบตัวกรอง ${chip.label}`}
						className="inline-flex size-4 items-center justify-center rounded-full text-muted-foreground hover:bg-background hover:text-foreground"
					>
						<X className="size-3" aria-hidden="true" />
					</button>
				</Badge>
			))}
			<Button
				type="button"
				variant="ghost"
				size="xs"
				onClick={clearAllFilters}
				className="gap-1 text-xs text-muted-foreground hover:text-foreground"
			>
				<RotateCcw className="size-3" aria-hidden="true" />
				<span>ล้างทั้งหมด</span>
			</Button>
		</div>
	);
}
