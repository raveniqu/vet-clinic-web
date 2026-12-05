import { Calendar } from "lucide-react";
import { useCalendarSidebar } from "#/client/features/appointments/hooks/use-calendar-sidebar";
import { AppCalendar } from "#/client/shared/components/app-calendar";
import { AppSheetContent } from "#/client/shared/components/app-sheet";
import { Badge } from "#/client/shared/shadcn/components/ui/badge";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import { Checkbox } from "#/client/shared/shadcn/components/ui/checkbox";
import {
	Field,
	FieldGroup,
	FieldLabel,
} from "#/client/shared/shadcn/components/ui/field";
import { Separator } from "#/client/shared/shadcn/components/ui/separator";
import {
	Sheet,
	SheetDescription,
	SheetHeader,
	SheetTitle,
} from "#/client/shared/shadcn/components/ui/sheet";
import { Switch } from "#/client/shared/shadcn/components/ui/switch";

export function CalendarMobileSidebarSheet() {
	const {
		selectedDateObj,
		handleMiniCalendarSelect,
		appointmentDates,
		closureDates,
		vetItems,
		toggleVisibleVetKey,
		selectAllVets,
		clearAllVets,
		allVetsSelected,
		showScheduleOverlays,
		setShowScheduleOverlays,
		showInactiveAppointments,
		setShowInactiveAppointments,
		isMobileSidebarOpen,
		setIsMobileSidebarOpen,
	} = useCalendarSidebar();

	return (
		<Sheet open={isMobileSidebarOpen} onOpenChange={setIsMobileSidebarOpen}>
			<AppSheetContent side="left" className="flex flex-col gap-0 p-0">
				<SheetHeader className="gap-2 p-6 pb-4 text-left">
					<SheetTitle className="flex items-center gap-2 text-base">
						<Calendar className="size-4 text-primary" aria-hidden="true" />
						<span>ปฏิทินและตัวกรองสัตวแพทย์</span>
					</SheetTitle>
					<SheetDescription className="text-sm leading-relaxed">
						เลือกวันที่ สัตวแพทย์ที่ต้องการแสดง และชั้นข้อมูลบนปฏิทิน
					</SheetDescription>
				</SheetHeader>

				<Separator />

				<div className="flex flex-1 flex-col gap-6 overflow-y-auto p-6">
					<AppCalendar
						mode="single"
						selected={selectedDateObj}
						onSelect={(date) => {
							handleMiniCalendarSelect(date);
							if (date) setIsMobileSidebarOpen(false);
						}}
						modifiers={{
							hasAppointment: appointmentDates,
							clinicClosed: closureDates,
						}}
						modifiersClassNames={{
							hasAppointment:
								"font-semibold underline underline-offset-4 decoration-primary",
							clinicClosed: "text-destructive line-through opacity-75",
						}}
						className="w-full p-0"
					/>

					<Separator />

					<div className="flex flex-col gap-4">
						<div className="flex items-center justify-between gap-2">
							<h3 className="text-sm font-semibold text-foreground">
								ตารางสัตวแพทย์
							</h3>
							<div className="flex items-center gap-2">
								<Button
									type="button"
									variant="ghost"
									size="sm"
									disabled={allVetsSelected}
									onClick={selectAllVets}
								>
									ทั้งหมด
								</Button>
								<Button
									type="button"
									variant="ghost"
									size="sm"
									onClick={clearAllVets}
								>
									ซ่อน
								</Button>
							</div>
						</div>

						<FieldGroup className="gap-2">
							{vetItems.map((vet) => {
								const checkboxId = `mobile-vet-toggle-${String(vet.key)}`;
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
										<Badge
											variant="secondary"
											className="shrink-0 tabular-nums"
										>
											{vet.countToday}
										</Badge>
									</Field>
								);
							})}
						</FieldGroup>
					</div>

					<Separator />

					<FieldGroup className="gap-4">
						<Field
							orientation="horizontal"
							className="items-center justify-between gap-2"
						>
							<FieldLabel
								htmlFor="mobile-toggle-overlays"
								className="text-sm font-normal text-foreground"
							>
								แสดงเวร/บล็อกเวลาหมอ
							</FieldLabel>
							<Switch
								id="mobile-toggle-overlays"
								checked={showScheduleOverlays}
								onCheckedChange={setShowScheduleOverlays}
							/>
						</Field>
						<Field
							orientation="horizontal"
							className="items-center justify-between gap-2"
						>
							<FieldLabel
								htmlFor="mobile-toggle-inactive"
								className="text-sm font-normal text-foreground"
							>
								แสดงรายการยกเลิก/เลื่อน
							</FieldLabel>
							<Switch
								id="mobile-toggle-inactive"
								checked={showInactiveAppointments}
								onCheckedChange={setShowInactiveAppointments}
							/>
						</Field>
					</FieldGroup>
				</div>
			</AppSheetContent>
		</Sheet>
	);
}
