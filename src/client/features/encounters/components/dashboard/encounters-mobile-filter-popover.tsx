import { ChevronDown, ListFilter } from "lucide-react";
import { useId } from "react";
import { useEncountersMobileFilterPopover } from "#/client/features/encounters/hooks/use-encounters-mobile-filter-popover";
import { AppPopoverContent } from "#/client/shared/components/app-popover";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import { Checkbox } from "#/client/shared/shadcn/components/ui/checkbox";
import { InputGroupButton } from "#/client/shared/shadcn/components/ui/input-group";
import {
	Popover,
	PopoverTrigger,
} from "#/client/shared/shadcn/components/ui/popover";
import { Separator } from "#/client/shared/shadcn/components/ui/separator";

export function EncountersMobileFilterPopover() {
	const baseId = useId();
	const {
		activeFilterCount,
		typeOptions,
		vetOptions,
		statusOptions,
		toggleEncounterTypeFilter,
		toggleVetFilter,
		toggleStatusFilter,
		clearAllFilters,
	} = useEncountersMobileFilterPopover();

	return (
		<Popover>
			<PopoverTrigger
				render={
					<InputGroupButton
						type="button"
						variant={activeFilterCount > 0 ? "secondary" : "ghost"}
						size="xs"
						className="shrink-0 gap-1 px-2 md:hidden"
						aria-label={
							activeFilterCount > 0
								? `ตัวกรองเคส (เลือกอยู่ ${activeFilterCount} รายการ)`
								: "ตัวกรองเคส"
						}
					/>
				}
			>
				<ListFilter data-icon="inline-start" aria-hidden="true" />
				<span>ตัวกรอง</span>
				{activeFilterCount > 0 ? (
					<span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-xs font-semibold text-primary-foreground tabular-nums">
						{activeFilterCount}
					</span>
				) : null}
				<ChevronDown data-icon="inline-end" aria-hidden="true" />
			</PopoverTrigger>
			<AppPopoverContent align="end" className="w-72 p-3">
				<div className="flex items-center justify-between gap-2 pb-2">
					<span className="text-sm font-semibold">ตัวกรองรายการเคส</span>
					{activeFilterCount > 0 ? (
						<Button
							type="button"
							variant="ghost"
							size="xs"
							onClick={clearAllFilters}
						>
							ล้างทั้งหมด
						</Button>
					) : null}
				</div>
				<Separator />
				<div className="flex max-h-80 flex-col gap-3 overflow-y-auto pt-3">
					<div className="flex flex-col gap-1">
						<span className="px-1 text-xs font-semibold text-muted-foreground">
							สถานะเคส
						</span>
						{statusOptions.map((option) => {
							const id = `${baseId}-status-${option.value}`;
							return (
								<label
									key={option.value}
									htmlFor={id}
									className="flex cursor-pointer items-center gap-2 rounded-md px-2 py-1 text-sm hover:bg-accent"
								>
									<Checkbox
										id={id}
										checked={option.checked}
										onCheckedChange={() => toggleStatusFilter(option.value)}
									/>
									<span className="min-w-0 flex-1 truncate">
										{option.label}
									</span>
								</label>
							);
						})}
					</div>

					<Separator />

					<div className="flex flex-col gap-1">
						<span className="px-1 text-xs font-semibold text-muted-foreground">
							ประเภทเคส
						</span>
						{typeOptions.map((option) => {
							const id = `${baseId}-type-${option.value}`;
							return (
								<label
									key={option.value}
									htmlFor={id}
									className="flex cursor-pointer items-center gap-2 rounded-md px-2 py-1 text-sm hover:bg-accent"
								>
									<Checkbox
										id={id}
										checked={option.checked}
										onCheckedChange={() =>
											toggleEncounterTypeFilter(option.value)
										}
									/>
									<span className="min-w-0 flex-1 truncate">
										{option.label}
									</span>
								</label>
							);
						})}
					</div>

					<Separator />

					<div className="flex flex-col gap-1">
						<span className="px-1 text-xs font-semibold text-muted-foreground">
							สัตวแพทย์
						</span>
						{vetOptions.map((option) => {
							const id = `${baseId}-vet-${option.value}`;
							return (
								<label
									key={option.value}
									htmlFor={id}
									className="flex cursor-pointer items-center gap-2 rounded-md px-2 py-1 text-sm hover:bg-accent"
								>
									<Checkbox
										id={id}
										checked={option.checked}
										onCheckedChange={() => toggleVetFilter(option.value)}
									/>
									<span className="min-w-0 flex-1 truncate">
										{option.label}
									</span>
								</label>
							);
						})}
					</div>
				</div>
			</AppPopoverContent>
		</Popover>
	);
}
