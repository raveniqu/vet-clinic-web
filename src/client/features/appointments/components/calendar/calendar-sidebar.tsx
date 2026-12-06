import { cn } from "cn";
import { Calendar, Layers, Stethoscope } from "lucide-react";
import { useCalendarSidebar } from "#/client/features/appointments/hooks/use-calendar-sidebar";
import { AppCalendar } from "#/client/shared/components/app-calendar";
import {
	AppCard,
	AppCardContent,
	AppCardHeader,
	AppCardTitle,
} from "#/client/shared/components/app-card";
import { Badge } from "#/client/shared/shadcn/components/ui/badge";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import { Checkbox } from "#/client/shared/shadcn/components/ui/checkbox";
import {
	Field,
	FieldGroup,
	FieldLabel,
} from "#/client/shared/shadcn/components/ui/field";
import {
	Item,
	ItemContent,
	ItemDescription,
	ItemTitle,
} from "#/client/shared/shadcn/components/ui/item";
import { Separator } from "#/client/shared/shadcn/components/ui/separator";
import { Switch } from "#/client/shared/shadcn/components/ui/switch";

export function CalendarSidebar() {
	const {
		selectedDateObj,
		handleMiniCalendarSelect,
		appointmentDates,
		closureDates,
		dayMetrics,
		vetItems,
		toggleVisibleVetKey,
		selectAllVets,
		clearAllVets,
		allVetsSelected,
		showScheduleOverlays,
		setShowScheduleOverlays,
		showInactiveAppointments,
		setShowInactiveAppointments,
		legendItems,
	} = useCalendarSidebar();

	return (
		<aside
			aria-label="แถบควบคุมปฏิทินและสัตวแพทย์"
			className="hidden w-80 shrink-0 flex-col gap-6 @6xl/appointments:flex"
		>
			<AppCard>
				<AppCardHeader>
					<AppCardTitle>
						<Calendar className="size-4 text-primary" aria-hidden="true" />
						<span>ปฏิทินเลือกวัน</span>
					</AppCardTitle>
				</AppCardHeader>
				<AppCardContent className="gap-4 p-4">
					<AppCalendar
						mode="single"
						selected={selectedDateObj}
						onSelect={handleMiniCalendarSelect}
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

					<div className="grid grid-cols-3 gap-2">
						<Item className="flex-col items-start gap-2 p-2">
							<ItemContent className="w-full flex-row items-center justify-between gap-2">
								<ItemDescription className="text-xs">ทั้งหมด</ItemDescription>
								<ItemTitle className="text-sm font-semibold tabular-nums">
									{dayMetrics.totalActive}
								</ItemTitle>
							</ItemContent>
						</Item>
						<Item className="flex-col items-start gap-2 p-2">
							<ItemContent className="w-full flex-row items-center justify-between gap-2">
								<ItemDescription className="text-xs">รอยืนยัน</ItemDescription>
								<ItemTitle className="text-sm font-semibold text-warning tabular-nums">
									{dayMetrics.pendingConfirmCount}
								</ItemTitle>
							</ItemContent>
						</Item>
						<Item className="flex-col items-start gap-2 p-2">
							<ItemContent className="w-full flex-row items-center justify-between gap-2">
								<ItemDescription className="text-xs">มาถึงแล้ว</ItemDescription>
								<ItemTitle className="text-sm font-semibold text-primary tabular-nums">
									{dayMetrics.checkedInOrServiceCount}
								</ItemTitle>
							</ItemContent>
						</Item>
					</div>
				</AppCardContent>
			</AppCard>

			<AppCard>
				<AppCardHeader>
					<AppCardTitle>
						<Stethoscope className="size-4 text-primary" aria-hidden="true" />
						<span>ตารางสัตวแพทย์</span>
					</AppCardTitle>
				</AppCardHeader>
				<AppCardContent className="gap-4 p-4">
					<div className="flex items-center justify-between gap-2">
						<Button
							type="button"
							variant="ghost"
							size="sm"
							disabled={allVetsSelected}
							onClick={selectAllVets}
						>
							เลือกทั้งหมด
						</Button>
						<Button
							type="button"
							variant="ghost"
							size="sm"
							onClick={clearAllVets}
						>
							ซ่อนทั้งหมด
						</Button>
					</div>

					<FieldGroup className="gap-2">
						{vetItems.map((vet) => {
							const checkboxId = `calendar-vet-toggle-${String(vet.key)}`;
							return (
								<Field
									key={String(vet.key)}
									orientation="horizontal"
									className="items-center justify-between gap-2"
								>
									<div className="flex min-w-0 items-center gap-2">
										<Checkbox
											id={checkboxId}
											checked={vet.checked}
											onCheckedChange={() => toggleVisibleVetKey(vet.key)}
										/>
										<FieldLabel
											htmlFor={checkboxId}
											className="truncate text-sm font-normal text-foreground"
										>
											{vet.label}
										</FieldLabel>
									</div>
									<Badge variant="secondary" className="shrink-0 tabular-nums">
										{vet.countToday}
									</Badge>
								</Field>
							);
						})}
					</FieldGroup>
				</AppCardContent>
			</AppCard>

			<AppCard>
				<AppCardHeader>
					<AppCardTitle>
						<Layers className="size-4 text-primary" aria-hidden="true" />
						<span>ชั้นข้อมูล & สีบริการ</span>
					</AppCardTitle>
				</AppCardHeader>
				<AppCardContent className="gap-4 p-4">
					<FieldGroup className="gap-4">
						<Field
							orientation="horizontal"
							className="items-center justify-between gap-2"
						>
							<FieldLabel
								htmlFor="toggle-schedule-overlays"
								className="text-sm font-normal text-foreground"
							>
								แสดงเวร/บล็อกเวลาหมอ
							</FieldLabel>
							<Switch
								id="toggle-schedule-overlays"
								checked={showScheduleOverlays}
								onCheckedChange={setShowScheduleOverlays}
							/>
						</Field>
						<Field
							orientation="horizontal"
							className="items-center justify-between gap-2"
						>
							<FieldLabel
								htmlFor="toggle-inactive-apts"
								className="text-sm font-normal text-foreground"
							>
								แสดงรายการยกเลิก/เลื่อน
							</FieldLabel>
							<Switch
								id="toggle-inactive-apts"
								checked={showInactiveAppointments}
								onCheckedChange={setShowInactiveAppointments}
							/>
						</Field>
					</FieldGroup>

					<Separator />

					<div className="flex flex-col gap-2">
						{legendItems.map((item) => (
							<div key={item.type} className="flex items-center gap-2 text-sm">
								<span
									className={cn(
										"size-2 shrink-0 rounded-full",
										item.badgeDotClass,
									)}
									aria-hidden="true"
								/>
								<span className="truncate text-muted-foreground">
									{item.label}
								</span>
							</div>
						))}
					</div>
				</AppCardContent>
			</AppCard>
		</aside>
	);
}
