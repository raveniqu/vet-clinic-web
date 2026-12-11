import { CalendarPlus, Clock } from "lucide-react";
import { useAppointmentsHeaderContext } from "#/client/features/appointments/contexts/appointments-header.context";
import { BUTTON_TRANSLUCENT_CLASSNAME } from "#/client/shared/components/app-link";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import {
	Card,
	CardAction,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "#/client/shared/shadcn/components/ui/card";
import { ItemGroup } from "#/client/shared/shadcn/components/ui/item";
import { Separator } from "#/client/shared/shadcn/components/ui/separator";

export function AppointmentSchedule() {
	const { todayFullThaiDate } = useAppointmentsHeaderContext();

	return (
		<Card>
			<CardHeader>
				<CardTitle className="truncate text-sm xl:text-base">
					{todayFullThaiDate}
				</CardTitle>
				<CardDescription className="truncate">
					ทั้งหมด {10} นัดหมายที่แสดงอยู่
				</CardDescription>
				<CardAction>
					<Button
						size="sm"
						variant="ghost"
						className={BUTTON_TRANSLUCENT_CLASSNAME}
					>
						<span>ดูรายชั่วโมง</span>
					</Button>
				</CardAction>
				<Button className="col-span-full" size="sm">
					<CalendarPlus />
					<span>จองนัดหมายวันนี้</span>
				</Button>
			</CardHeader>
			<Separator />
			<CardContent>
				<CardTitle className="flex items-center gap-1 text-muted-foreground">
					<Clock className="size-3" />
					<span className="text-sm">บล็อก / ช่วงเวลาพิเศษของสัตวแพทย์</span>
				</CardTitle>
				<ItemGroup>
					{/* Items From `/src/client/features/appointments-old/components/calendar/calendar-month-split-view.tsx:257:8` */}
				</ItemGroup>
				<ItemGroup>
					{/* Items From `/src/client/features/appointments-old/components/calendar/calendar-month-split-view.tsx:318:8` */}
				</ItemGroup>
			</CardContent>
		</Card>
	);
}
