import { CalendarCheck, ExternalLink } from "lucide-react";
import { useAppointmentsHeaderContext } from "#/client/features/appointments/contexts/appointments-header.context";
import {
	AppButtonLink,
	BUTTON_TRANSLUCENT_CLASSNAME,
} from "#/client/shared/components/app-link";
import {
	AppSheetContent,
	AppSheetDescription,
	AppSheetHeader,
	AppSheetTitle,
	AppSheetTrigger,
} from "#/client/shared/components/app-sheet";
import { Badge } from "#/client/shared/shadcn/components/ui/badge";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import { Sheet } from "#/client/shared/shadcn/components/ui/sheet";

export function TodayAppointmentSheet() {
	const { setSelectedMode } = useAppointmentsHeaderContext();
	return (
		<Sheet>
			<AppSheetTrigger
				render={
					<Button className={BUTTON_TRANSLUCENT_CLASSNAME} variant="ghost" />
				}
			>
				<CalendarCheck />
				<span>นัดหมายวันนี้</span>
				<Badge variant="secondary">4</Badge>
			</AppSheetTrigger>
			<AppSheetContent showCloseButton={false}>
				<AppSheetHeader>
					<AppSheetTitle icon={CalendarCheck}>นัดหมายวันนี้</AppSheetTitle>
					<AppSheetDescription>
						กด "เช็คอินเข้าคิว" เพื่อออกบัตรคิวเข้าคอลัมน์รอเรียกได้ทันทีในคลิกเดียว
					</AppSheetDescription>
					<AppButtonLink
						to="/appointments"
						search={(prev) => ({
							...prev,
							mode: "appointment",
							range: "today",
						})}
						variant="ghost"
						className={`${BUTTON_TRANSLUCENT_CLASSNAME} absolute right-6`}
						size="sm"
						onClick={() => setSelectedMode("appointment")}
					>
						<ExternalLink />
						<span>ตารางนัดเต็ม</span>
					</AppButtonLink>
				</AppSheetHeader>
			</AppSheetContent>
		</Sheet>
	);
}
