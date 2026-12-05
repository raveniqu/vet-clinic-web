import {
	AlertTriangle,
	Calendar,
	ClockAlert,
	Plus,
	Trash2,
} from "lucide-react";
import { useScheduleExceptionsSheet } from "#/client/features/appointments/hooks/use-schedule-exceptions-sheet";
import { AppCalendar } from "#/client/shared/components/app-calendar";
import {
	AppFieldError,
	AppFieldLabel,
	AppFieldLegend,
	AppFieldSet,
} from "#/client/shared/components/app-field";
import {
	AppPopoverContent,
	AppPopoverTrigger,
} from "#/client/shared/components/app-popover";
import {
	AppSelectContent,
	AppSelectTrigger,
} from "#/client/shared/components/app-select";
import { AppSheetContent } from "#/client/shared/components/app-sheet";
import { formatThaiShortDate } from "#/client/shared/helpers/formatters";
import {
	Alert,
	AlertDescription,
	AlertTitle,
} from "#/client/shared/shadcn/components/ui/alert";
import { Badge } from "#/client/shared/shadcn/components/ui/badge";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import { Field, FieldGroup } from "#/client/shared/shadcn/components/ui/field";
import {
	Item,
	ItemActions,
	ItemContent,
	ItemDescription,
	ItemTitle,
} from "#/client/shared/shadcn/components/ui/item";
import { Popover } from "#/client/shared/shadcn/components/ui/popover";
import {
	Select,
	SelectGroup,
	SelectItem,
	SelectValue,
} from "#/client/shared/shadcn/components/ui/select";
import { Separator } from "#/client/shared/shadcn/components/ui/separator";
import {
	Sheet,
	SheetDescription,
	SheetHeader,
	SheetTitle,
} from "#/client/shared/shadcn/components/ui/sheet";
import { Textarea } from "#/client/shared/shadcn/components/ui/textarea";

export function ScheduleExceptionsSheet() {
	const {
		isOpen,
		closeSheet,
		vetOptions,
		veterinarianId,
		setVeterinarianId,
		exceptionTypeOptions,
		exceptionType,
		setExceptionType,
		exceptionDate,
		exceptionDateObj,
		isDatePopoverOpen,
		setIsDatePopoverOpen,
		handleDateSelect,
		timeOptions,
		startMinuteOfDay,
		setStartMinuteOfDay,
		endMinuteOfDay,
		setEndMinuteOfDay,
		reason,
		setReason,
		formError,
		impactedAppointments,
		activeExceptions,
		handleSubmit,
		cancelScheduleException,
		openDetailSheet,
	} = useScheduleExceptionsSheet();

	return (
		<Sheet
			open={isOpen}
			onOpenChange={(nextOpen) => {
				if (!nextOpen) closeSheet();
			}}
		>
			<AppSheetContent className="flex h-full w-full! flex-col gap-0 p-0 sm:max-w-xl">
				<SheetHeader className="gap-2 px-4 pt-6 pr-12 pb-4 text-left sm:px-6 sm:pr-16">
					<SheetTitle className="flex items-center gap-2 text-base sm:text-lg">
						<ClockAlert className="size-5 text-primary" aria-hidden="true" />
						<span>จัดการบล็อกเวลา / เปิดรับนัดพิเศษ</span>
					</SheetTitle>
					<SheetDescription className="text-sm leading-relaxed">
						กำหนดข้อยกเว้นตารางเวรสัตวแพทย์รายวัน เช่น กันเวลาผ่าตัด พักเที่ยง
						หรือเปิดรับนัดเพิ่มพิเศษนอกเวลาเวรปกติ
					</SheetDescription>
				</SheetHeader>

				<Separator />

				<div className="flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto px-4 py-4 sm:px-6">
					<AppFieldSet className="gap-4">
						<AppFieldLegend>เพิ่มช่วงเวลาพิเศษใหม่</AppFieldLegend>

						<FieldGroup className="gap-4">
							<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
								<Field className="gap-2">
									<AppFieldLabel htmlFor="exc-vet">สัตวแพทย์</AppFieldLabel>
									<Select
										items={vetOptions}
										value={String(veterinarianId)}
										onValueChange={setVeterinarianId}
									>
										<AppSelectTrigger id="exc-vet" className="w-full">
											<SelectValue />
										</AppSelectTrigger>
										<AppSelectContent>
											<SelectGroup>
												{vetOptions.map((option) => (
													<SelectItem key={option.value} value={option.value}>
														{option.label}
													</SelectItem>
												))}
											</SelectGroup>
										</AppSelectContent>
									</Select>
								</Field>

								<Field className="gap-2">
									<AppFieldLabel htmlFor="exc-type">ประเภท</AppFieldLabel>
									<Select
										items={exceptionTypeOptions}
										value={exceptionType}
										onValueChange={setExceptionType}
									>
										<AppSelectTrigger id="exc-type" className="w-full">
											<SelectValue />
										</AppSelectTrigger>
										<AppSelectContent>
											<SelectGroup>
												{exceptionTypeOptions.map((option) => (
													<SelectItem key={option.value} value={option.value}>
														{option.label}
													</SelectItem>
												))}
											</SelectGroup>
										</AppSelectContent>
									</Select>
								</Field>
							</div>

							<div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
								<Field className="gap-2">
									<AppFieldLabel>วันที่</AppFieldLabel>
									<Popover
										open={isDatePopoverOpen}
										onOpenChange={setIsDatePopoverOpen}
									>
										<AppPopoverTrigger
											render={
												<Button
													type="button"
													variant="outline"
													className="justify-start tabular-nums"
												/>
											}
										>
											<Calendar data-icon="inline-start" aria-hidden="true" />
											<span>{formatThaiShortDate(exceptionDate)}</span>
										</AppPopoverTrigger>
										<AppPopoverContent align="start" className="w-auto p-4">
											<AppCalendar
												mode="single"
												selected={exceptionDateObj}
												onSelect={handleDateSelect}
											/>
										</AppPopoverContent>
									</Popover>
								</Field>

								<Field className="gap-2">
									<AppFieldLabel htmlFor="exc-start">เริ่มเวลา</AppFieldLabel>
									<Select
										items={timeOptions}
										value={String(startMinuteOfDay)}
										onValueChange={setStartMinuteOfDay}
									>
										<AppSelectTrigger id="exc-start" className="w-full">
											<SelectValue />
										</AppSelectTrigger>
										<AppSelectContent>
											<SelectGroup>
												{timeOptions.map((option) => (
													<SelectItem key={option.value} value={option.value}>
														{option.label}
													</SelectItem>
												))}
											</SelectGroup>
										</AppSelectContent>
									</Select>
								</Field>

								<Field className="gap-2">
									<AppFieldLabel htmlFor="exc-end">ถึงเวลา</AppFieldLabel>
									<Select
										items={timeOptions}
										value={String(endMinuteOfDay)}
										onValueChange={setEndMinuteOfDay}
									>
										<AppSelectTrigger id="exc-end" className="w-full">
											<SelectValue />
										</AppSelectTrigger>
										<AppSelectContent>
											<SelectGroup>
												{timeOptions.map((option) => (
													<SelectItem key={option.value} value={option.value}>
														{option.label}
													</SelectItem>
												))}
											</SelectGroup>
										</AppSelectContent>
									</Select>
								</Field>
							</div>

							{formError ? <AppFieldError>{formError}</AppFieldError> : null}

							{impactedAppointments.length > 0 ? (
								<Alert
									variant="destructive"
									className="gap-2 has-[>svg]:gap-x-4"
								>
									<AlertTriangle className="size-4" aria-hidden="true" />
									<AlertTitle className="text-sm font-semibold">
										พบ {impactedAppointments.length} นัดหมายที่ทับซ้อนช่วงเวลานี้
									</AlertTitle>
									<AlertDescription className="flex flex-col gap-2 text-sm leading-relaxed">
										<span>กรุณาติดต่อลูกค้าเพื่อเลื่อนนัดหากยืนยันบล็อกช่วงเวลา:</span>
										<div className="flex flex-wrap gap-2">
											{impactedAppointments.map((apt) => (
												<Button
													key={apt.appointmentId}
													type="button"
													variant="outline"
													size="sm"
													onClick={() => openDetailSheet(apt.appointmentId)}
												>
													{apt.appointmentNumber} ({apt.petName})
												</Button>
											))}
										</div>
									</AlertDescription>
								</Alert>
							) : null}

							<Field className="gap-2">
								<AppFieldLabel htmlFor="exc-reason">
									เหตุผล / รายละเอียด
								</AppFieldLabel>
								<Textarea
									id="exc-reason"
									rows={2}
									value={reason}
									onChange={(e) => setReason(e.target.value)}
									placeholder="เช่น ประชุมเคสศัลยกรรม หรือ เปิดคลินิกเสริมช่วงเย็น"
								/>
							</Field>

							<div className="flex justify-end">
								<Button type="button" onClick={handleSubmit}>
									<Plus data-icon="inline-start" aria-hidden="true" />
									<span>บันทึกช่วงเวลาพิเศษ</span>
								</Button>
							</div>
						</FieldGroup>
					</AppFieldSet>

					<Separator />

					<div className="flex flex-col gap-4">
						<span className="text-sm font-semibold text-foreground">
							รายการที่ใช้งานอยู่ ({activeExceptions.length})
						</span>
						{activeExceptions.map((exc) => (
							<Item
								key={exc.scheduleExceptionId}
								variant="outline"
								className="p-4"
							>
								<ItemContent className="gap-2">
									<ItemTitle className="flex flex-wrap items-center gap-2 text-sm font-semibold">
										<span>{exc.vetShortName}</span>
										<Badge
											variant={
												exc.exceptionType === "EXTRA_OPEN_SLOT"
													? "default"
													: "secondary"
											}
										>
											{exc.typeLabel}
										</Badge>
										{exc.impactedCount > 0 ? (
											<Badge variant="destructive" className="tabular-nums">
												ทับซ้อน {exc.impactedCount} นัด
											</Badge>
										) : null}
									</ItemTitle>
									<ItemDescription className="text-sm leading-relaxed tabular-nums">
										{exc.dateLabel} · {exc.timeRangeLabel}
										{exc.reason ? ` — ${exc.reason}` : ""}
									</ItemDescription>
								</ItemContent>
								<ItemActions>
									<Button
										type="button"
										variant="ghost"
										size="icon-sm"
										aria-label="ยกเลิกรายการบล็อกเวลา"
										onClick={() =>
											cancelScheduleException(exc.scheduleExceptionId)
										}
									>
										<Trash2 className="text-destructive" aria-hidden="true" />
									</Button>
								</ItemActions>
							</Item>
						))}
					</div>
				</div>
			</AppSheetContent>
		</Sheet>
	);
}
