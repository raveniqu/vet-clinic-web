import { cn } from "cn";
import { useCalendarServiceLegend } from "#/client/features/appointments-old/hooks/use-calendar-service-legend";

export function CalendarServiceLegend() {
	const { legendItems } = useCalendarServiceLegend();

	return (
		<ul
			aria-label="ความหมายสีตามประเภทบริการ"
			className="hidden flex-wrap items-center justify-end gap-x-3 gap-y-1 xl:flex"
		>
			{legendItems.map((item) => (
				<li key={item.type} className="flex items-center gap-1">
					<span
						className={cn("size-2 shrink-0 rounded-full", item.badgeDotClass)}
						aria-hidden="true"
					/>
					<span className="text-xs whitespace-nowrap text-muted-foreground">
						{item.label}
					</span>
				</li>
			))}
		</ul>
	);
}
