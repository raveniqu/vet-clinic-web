import { useAppointmentRangeSelector } from "#/client/features/appointments/hooks/appointment/use-appointment-range-selector";
import { BUTTON_TRANSLUCENT_HOVER } from "#/client/shared/components/app-link";
import { AppSelectContent } from "#/client/shared/components/app-select";
import {
	Field,
	FieldGroup,
	FieldLabel,
} from "#/client/shared/shadcn/components/ui/field";
import {
	Select,
	SelectItem,
	SelectSeparator,
	SelectTrigger,
	SelectValue,
} from "#/client/shared/shadcn/components/ui/select";
import { Switch } from "#/client/shared/shadcn/components/ui/switch";
import type { AppointmentsRange } from "#/shared/schemas/appointments/appointment-enums.schema";

export function AppointmentRangeSelector() {
	const {
		selectItems,
		selectedRange,
		setSelectedRange,
		showWeeklyHolidays,
		setShowWeeklyHolidays,
		showScheduleOverlays,
		setShowScheduleOverlays,
		showInactiveAppointments,
		setShowInactiveAppointments,
	} = useAppointmentRangeSelector();

	return (
		<Select
			items={selectItems}
			value={selectedRange}
			onValueChange={(value) => setSelectedRange(value as AppointmentsRange)}
		>
			<SelectTrigger
				className={`h-8! min-w-20! bg-transparent text-xs font-semibold md:h-9! md:min-w-24 md:text-sm ${BUTTON_TRANSLUCENT_HOVER}`}
			>
				<SelectValue />
			</SelectTrigger>
			<AppSelectContent className="min-w-64">
				{selectItems.map((item) => (
					<SelectItem
						className="rounded-full!"
						key={item.value}
						value={item.value}
					>
						{item.label}
					</SelectItem>
				))}
				<SelectSeparator />
				<FieldGroup
					className="gap-3 p-2"
					onPointerDown={(e) => e.stopPropagation()}
					onClick={(e) => e.stopPropagation()}
				>
					<Field
						orientation="horizontal"
						className="items-center justify-between gap-2"
					>
						<FieldLabel
							htmlFor="appointment-toggle-weekly-holidays"
							className="text-sm font-normal text-foreground"
						>
							แสดงวันหยุดประจำสัปดาห์
						</FieldLabel>
						<Switch
							id="appointment-toggle-weekly-holidays"
							checked={showWeeklyHolidays}
							onCheckedChange={setShowWeeklyHolidays}
						/>
					</Field>
					<Field
						orientation="horizontal"
						className="items-center justify-between gap-2"
					>
						<FieldLabel
							htmlFor="appointment-toggle-overlays"
							className="text-sm font-normal text-foreground"
						>
							แสดงเวร / บล็อกเวลาหมอ
						</FieldLabel>
						<Switch
							id="appointment-toggle-overlays"
							checked={showScheduleOverlays}
							onCheckedChange={setShowScheduleOverlays}
						/>
					</Field>
					<Field
						orientation="horizontal"
						className="items-center justify-between gap-2"
					>
						<FieldLabel
							htmlFor="appointment-toggle-inactive"
							className="text-sm font-normal text-foreground"
						>
							แสดงรายการยกเลิก / เลื่อน
						</FieldLabel>
						<Switch
							id="appointment-toggle-inactive"
							checked={showInactiveAppointments}
							onCheckedChange={setShowInactiveAppointments}
						/>
					</Field>
				</FieldGroup>
			</AppSelectContent>
		</Select>
	);
}
