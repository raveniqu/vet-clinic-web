import { cn } from "cn";
import { ChevronDown, RotateCcw, Stethoscope } from "lucide-react";
import { useAppointmentFilterByVets } from "#/client/features/appointments/hooks/appointment/use-appointment-filter-by-vets";
import { BUTTON_TRANSLUCENT_HOVER } from "#/client/shared/components/app-link";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import {
	DropdownMenu,
	DropdownMenuCheckboxItem,
	DropdownMenuContent,
	DropdownMenuGroup,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from "#/client/shared/shadcn/components/ui/dropdown-menu";

export function AppointmentFilterByVets() {
	const {
		allVetsSelected,
		visibleCount,
		totalSources,
		totalActiveOnDate,
		triggerSummaryLabel,
		vetOptions,
		toggleVisibleVetKey,
		selectAllVets,
	} = useAppointmentFilterByVets();

	return (
		<div className="flex shrink-0 items-center gap-2">
			<DropdownMenu>
				<DropdownMenuTrigger
					render={
						<Button
							type="button"
							variant="ghost"
							size="sm"
							aria-label="กรองคอลัมน์ตามสัตวแพทย์"
							className={cn(
								BUTTON_TRANSLUCENT_HOVER,
								"gap-2",
								!allVetsSelected &&
									"bg-primary/10 text-primary inset-shadow-primary",
							)}
						/>
					}
				>
					<Stethoscope
						data-icon="inline-start"
						className={cn(
							"shrink-0",
							allVetsSelected ? "text-muted-foreground" : "text-primary",
						)}
						aria-hidden="true"
					/>
					<span className="text-muted-foreground">สัตวแพทย์:</span>
					<span
						className={cn(
							"font-medium",
							allVetsSelected ? "text-foreground" : "text-primary",
						)}
					>
						{triggerSummaryLabel}
					</span>
					<span className="text-xs text-muted-foreground tabular-nums">
						({totalActiveOnDate})
					</span>
					<ChevronDown
						data-icon="inline-end"
						className="text-muted-foreground"
						aria-hidden="true"
					/>
				</DropdownMenuTrigger>

				<DropdownMenuContent side="top" align="start" className="w-64">
					<DropdownMenuGroup>
						<DropdownMenuLabel>แสดงคอลัมน์สัตวแพทย์</DropdownMenuLabel>
						{vetOptions.map((option) => (
							<DropdownMenuCheckboxItem
								key={String(option.key)}
								checked={option.selected}
								closeOnClick={false}
								className="gap-2"
								onCheckedChange={() => toggleVisibleVetKey(option.key)}
							>
								<span className="flex w-full items-center justify-between gap-2">
									<span>{option.label}</span>
									<span className="text-xs text-muted-foreground tabular-nums">
										{option.countOnDate}
									</span>
								</span>
							</DropdownMenuCheckboxItem>
						))}
					</DropdownMenuGroup>

					<DropdownMenuSeparator />

					<DropdownMenuGroup>
						<DropdownMenuItem
							disabled={allVetsSelected}
							closeOnClick={false}
							className="justify-between gap-2"
							onClick={selectAllVets}
						>
							<span className="flex items-center gap-2">
								<RotateCcw aria-hidden="true" />
								<span>แสดงสัตวแพทย์ทั้งหมด</span>
							</span>
							<span className="text-xs text-muted-foreground tabular-nums">
								{totalActiveOnDate}
							</span>
						</DropdownMenuItem>
					</DropdownMenuGroup>
				</DropdownMenuContent>
			</DropdownMenu>

			{!allVetsSelected ? (
				<Button
					type="button"
					variant="ghost"
					size="xs"
					onClick={selectAllVets}
					className="gap-1 text-muted-foreground"
				>
					<RotateCcw data-icon="inline-start" aria-hidden="true" />
					<span>
						รีเซ็ต ({visibleCount}/{totalSources})
					</span>
				</Button>
			) : null}
		</div>
	);
}
