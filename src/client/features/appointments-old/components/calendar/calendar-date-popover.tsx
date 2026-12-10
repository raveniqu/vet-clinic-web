import { CalendarDays, ChevronDown } from "lucide-react";
import { useCalendarDatePopover } from "#/client/features/appointments-old/hooks/use-calendar-date-popover";
import { AppCalendar } from "#/client/shared/components/app-calendar";
import { AppPopoverContent } from "#/client/shared/components/app-popover";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import {
	Popover,
	PopoverTrigger,
} from "#/client/shared/shadcn/components/ui/popover";
import { Separator } from "#/client/shared/shadcn/components/ui/separator";

export function CalendarDatePopover() {
	const {
		isOpen,
		setIsOpen,
		selectedDate,
		isViewingToday,
		periodHeading,
		selectedDateObj,
		appointmentDates,
		closureDates,
		handleDateSelect,
		handleJumpToToday,
	} = useCalendarDatePopover();

	return (
		<Popover open={isOpen} onOpenChange={setIsOpen}>
			<PopoverTrigger
				render={
					<Button
						type="button"
						variant="ghost"
						size="sm"
						aria-label="เลือกวันที่จากปฏิทิน"
						className="gap-2 text-base font-semibold text-foreground sm:text-lg"
					/>
				}
			>
				<CalendarDays
					className="size-4 shrink-0 text-primary"
					aria-hidden="true"
				/>
				<time dateTime={selectedDate}>{periodHeading}</time>
				<ChevronDown
					className="size-4 shrink-0 text-muted-foreground"
					aria-hidden="true"
				/>
			</PopoverTrigger>

			<AppPopoverContent align="start" className="w-auto p-4">
				<div className="flex flex-col gap-3">
					<AppCalendar
						mode="single"
						selected={selectedDateObj}
						onSelect={handleDateSelect}
						modifiers={{
							hasAppointment: appointmentDates,
							clinicClosed: closureDates,
						}}
						modifiersClassNames={{
							hasAppointment:
								"font-semibold underline underline-offset-4 decoration-primary",
							clinicClosed: "text-destructive line-through opacity-75",
						}}
						className="w-full p-0 **:data-[selected=true]:rounded-full"
					/>

					<Separator />

					<div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
						<span>ขีดเส้นใต้ = มีนัดหมาย</span>
						<Button
							type="button"
							variant="outline"
							size="xs"
							disabled={isViewingToday}
							onClick={handleJumpToToday}
						>
							กลับไปวันนี้
						</Button>
					</div>
				</div>
			</AppPopoverContent>
		</Popover>
	);
}
