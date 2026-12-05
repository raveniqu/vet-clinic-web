import { CalendarRange } from "lucide-react";
import { useAppointmentsListToolbar } from "#/client/features/appointments/hooks/use-appointments-list-toolbar";
import { AppCalendar } from "#/client/shared/components/app-calendar";
import {
	AppPopoverContent,
	AppPopoverTrigger,
} from "#/client/shared/components/app-popover";
import { AppToggleGroupItem } from "#/client/shared/components/app-toggle-group";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import {
	Popover,
	PopoverDescription,
	PopoverHeader,
	PopoverTitle,
} from "#/client/shared/shadcn/components/ui/popover";
import { ToggleGroup } from "#/client/shared/shadcn/components/ui/toggle-group";

export function AppointmentsListDatePresets() {
	const {
		datePresets,
		listDatePreset,
		handleDatePresetChange,
		isCustomRangeOpen,
		setIsCustomRangeOpen,
		selectedDateRange,
		handleCustomRangeSelect,
		customRangeSummary,
	} = useAppointmentsListToolbar();

	return (
		<div className="flex flex-wrap items-center gap-2">
			<ToggleGroup
				value={[listDatePreset]}
				onValueChange={handleDatePresetChange}
				aria-label="ช่วงวันที่นัดหมาย"
				spacing={2}
				className="flex-wrap"
			>
				{datePresets.map((preset) => (
					<AppToggleGroupItem key={preset.value} value={preset.value}>
						{preset.label}
					</AppToggleGroupItem>
				))}
			</ToggleGroup>

			{listDatePreset === "CUSTOM" ? (
				<Popover open={isCustomRangeOpen} onOpenChange={setIsCustomRangeOpen}>
					<AppPopoverTrigger
						render={<Button type="button" variant="outline" size="sm" />}
					>
						<CalendarRange data-icon="inline-start" aria-hidden="true" />
						<span className="tabular-nums">{customRangeSummary}</span>
					</AppPopoverTrigger>
					<AppPopoverContent align="start" className="w-auto p-4">
						<PopoverHeader className="gap-2 pb-2">
							<PopoverTitle className="text-sm font-semibold">
								เลือกช่วงวันที่ต้องการดูรายการ
							</PopoverTitle>
							<PopoverDescription className="text-xs leading-relaxed">
								คลิกเลือกวันเริ่มต้นและวันสิ้นสุดที่ต้องการกรอง
							</PopoverDescription>
						</PopoverHeader>
						<AppCalendar
							mode="range"
							selected={selectedDateRange}
							onSelect={handleCustomRangeSelect}
						/>
					</AppPopoverContent>
				</Popover>
			) : null}
		</div>
	);
}
