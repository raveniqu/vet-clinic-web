import { CalendarDays, CalendarOff, CalendarPlus, Clock } from "lucide-react";
import { AppointmentEventProvider } from "#/client/features/appointments/contexts/appointment/appointment-event.context";
import { useAppointmentSchedule } from "#/client/features/appointments/hooks/appointment/use-appointment-schedule";
import { BUTTON_TRANSLUCENT_HOVER } from "#/client/shared/components/app-link";
import {
	Alert,
	AlertDescription,
	AlertTitle,
} from "#/client/shared/shadcn/components/ui/alert";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import {
	Card,
	CardAction,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "#/client/shared/shadcn/components/ui/card";
import {
	Empty,
	EmptyContent,
	EmptyDescription,
	EmptyHeader,
	EmptyMedia,
	EmptyTitle,
} from "#/client/shared/shadcn/components/ui/empty";
import {
	Item,
	ItemContent,
	ItemDescription,
	ItemGroup,
	ItemTitle,
} from "#/client/shared/shadcn/components/ui/item";
import { Separator } from "#/client/shared/shadcn/components/ui/separator";
import { AppointmentEventBlock } from "../content/appointment-event-block";

export function AppointmentSchedule() {
	const {
		selectedDateHeading,
		selectedDateClosure,
		selectedDateAppointments,
		selectedDateScheduleBlocks,
		switchSelectedDateToDayView,
		createOnSelectedDate,
	} = useAppointmentSchedule();

	return (
		<Card>
			<CardHeader>
				<CardTitle className="truncate text-sm xl:text-base">
					{selectedDateHeading}
				</CardTitle>
				<CardDescription className="truncate tabular-nums">
					ทั้งหมด {selectedDateAppointments.length} นัดหมายที่แสดงอยู่
				</CardDescription>
				<CardAction>
					<Button
						type="button"
						size="sm"
						variant="ghost"
						className={BUTTON_TRANSLUCENT_HOVER}
						onClick={switchSelectedDateToDayView}
					>
						<span>ดูรายชั่วโมง</span>
					</Button>
				</CardAction>
				<Button
					type="button"
					className="col-span-full"
					size="sm"
					onClick={createOnSelectedDate}
				>
					<CalendarPlus data-icon="inline-start" aria-hidden="true" />
					<span>จองนัดหมายวันนี้</span>
				</Button>
			</CardHeader>
			<Separator />
			<CardContent className="flex flex-col gap-4">
				{selectedDateClosure ? (
					<Alert variant="destructive" className="gap-2 has-[>svg]:gap-x-4">
						<CalendarOff className="size-4" aria-hidden="true" />
						<AlertTitle className="text-sm font-semibold">
							คลินิกปิดทำการ: {selectedDateClosure.closureName}
						</AlertTitle>
						<AlertDescription className="text-sm leading-relaxed">
							{selectedDateClosure.closureReason ?? "งดรับนัดหมายปกติในวันนี้"}
						</AlertDescription>
					</Alert>
				) : null}

				{selectedDateScheduleBlocks.length > 0 ? (
					<div className="flex flex-col gap-2">
						<CardTitle className="flex items-center gap-2 text-muted-foreground">
							<Clock className="size-4 shrink-0" aria-hidden="true" />
							<span className="text-sm">บล็อก / ช่วงเวลาพิเศษของสัตวแพทย์</span>
						</CardTitle>
						<ItemGroup className="gap-2">
							{selectedDateScheduleBlocks.map((block) => (
								<Item key={block.key} variant="muted" className="p-2">
									<ItemContent className="gap-2">
										<ItemTitle className="text-sm font-medium">
											{block.title}
										</ItemTitle>
										<ItemDescription className="text-xs leading-relaxed tabular-nums">
											{block.description}
										</ItemDescription>
									</ItemContent>
								</Item>
							))}
						</ItemGroup>
					</div>
				) : null}

				<ItemGroup className="gap-2">
					{selectedDateAppointments.length === 0 ? (
						<Empty className="py-8">
							<EmptyHeader>
								<EmptyMedia variant="icon">
									<CalendarDays aria-hidden="true" />
								</EmptyMedia>
								<EmptyTitle className="text-sm font-semibold">
									ไม่มีนัดหมายในวันที่เลือก
								</EmptyTitle>
								<EmptyDescription className="text-sm leading-relaxed">
									กดปุ่ม “จองนัดหมายวันนี้”
									หรือสลับไปมุมมองรายชั่วโมงเพื่อดูตารางเวรของสัตวแพทย์
								</EmptyDescription>
							</EmptyHeader>
							<EmptyContent className="flex-row flex-wrap justify-center gap-2">
								<Button type="button" size="sm" onClick={createOnSelectedDate}>
									<CalendarPlus data-icon="inline-start" aria-hidden="true" />
									<span>จองนัดหมายวันนี้</span>
								</Button>
								<Button
									type="button"
									variant="ghost"
									className={`shrink-0 ${BUTTON_TRANSLUCENT_HOVER}`}
									size="sm"
									onClick={switchSelectedDateToDayView}
								>
									เปิดมุมมองรายวัน
								</Button>
							</EmptyContent>
						</Empty>
					) : (
						selectedDateAppointments.map((appointment) => (
							<AppointmentEventProvider
								key={appointment.appointmentId}
								value={{
									appointment,
									layoutMode: "agenda",
									startMinute: 0,
									endMinute: 0,
									columnIndex: 0,
									columnCount: 1,
									showVetName: true,
								}}
							>
								<AppointmentEventBlock />
							</AppointmentEventProvider>
						))
					)}
				</ItemGroup>
			</CardContent>
		</Card>
	);
}
