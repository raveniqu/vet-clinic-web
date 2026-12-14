import { useAppointmentMonthView } from "#/client/features/appointments/hooks/appointment/use-appointment-month-view";
import { AppointmentByMonthDesktop } from "./appointment-by-month-desktop";

import { AppointmentByMonthMobile } from "./appointment-by-month-mobile";

export function AppointmentByMonth() {
	const { weekdayHeaders } = useAppointmentMonthView();

	return (
		<div className="flex flex-1 flex-col gap-1 p-2 md:gap-2 md:p-4">
			<div className="grid shrink-0 grid-cols-7 gap-1 md:gap-2">
				{weekdayHeaders.map((header) => (
					<div
						key={header}
						className="py-2 text-center text-xs font-semibold text-muted-foreground"
					>
						{header}
					</div>
				))}
			</div>

			{/* Compact iOS-style Month Grid on Mobile & Tablet (< xl) */}
			<AppointmentByMonthMobile />

			{/* Rich Multi-pill Month Grid on Desktop (xl:+) */}
			<AppointmentByMonthDesktop />
		</div>
	);
}
