import { RotateCcw } from "lucide-react";
import { useAppointmentsListToolbar } from "#/client/features/appointments/hooks/use-appointments-list-toolbar";
import { AppToggleGroupItem } from "#/client/shared/components/app-toggle-group";
import { Badge } from "#/client/shared/shadcn/components/ui/badge";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import { ToggleGroup } from "#/client/shared/shadcn/components/ui/toggle-group";

export function AppointmentsListQuickFilters() {
	const {
		quickFilterItems,
		listQuickFilters,
		handleQuickFiltersChange,
		hasActiveFilter,
		clearAllListFilters,
	} = useAppointmentsListToolbar();

	return (
		<div className="flex flex-wrap items-center justify-between gap-4">
			<ToggleGroup
				multiple
				value={listQuickFilters}
				onValueChange={handleQuickFiltersChange}
				aria-label="ตัวกรองด่วนรายการนัดหมาย"
				spacing={2}
				className="flex-wrap"
			>
				{quickFilterItems.map((item) => (
					<AppToggleGroupItem key={item.key} value={item.key}>
						<span>{item.label}</span>
						<Badge variant="secondary" className="tabular-nums">
							{item.count}
						</Badge>
					</AppToggleGroupItem>
				))}
			</ToggleGroup>

			{hasActiveFilter ? (
				<Button
					type="button"
					variant="ghost"
					size="sm"
					onClick={clearAllListFilters}
				>
					<RotateCcw data-icon="inline-start" aria-hidden="true" />
					<span>ล้างตัวกรองทั้งหมด</span>
				</Button>
			) : null}
		</div>
	);
}
