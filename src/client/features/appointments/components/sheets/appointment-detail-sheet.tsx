import { cn } from "cn";
import {
	AlertTriangle,
	Ban,
	CalendarClock,
	CheckCircle2,
	ClipboardCheck,
	ExternalLink,
	Link2,
	PencilLine,
	Stethoscope,
	UserX,
} from "lucide-react";
import { useAppointmentDetailSheet } from "#/client/features/appointments/hooks/use-appointment-detail-sheet";
import {
	GhostBadge,
	InfoBadge,
	NegativeBadge,
	SuccessBadge,
	WarningBadge,
} from "#/client/shared/components/app-badge";
import { AppFieldLabel } from "#/client/shared/components/app-field";
import { AppButtonLink } from "#/client/shared/components/app-link";
import {
	AppSelectContent,
	AppSelectTrigger,
} from "#/client/shared/components/app-select";
import { AppSheetContent } from "#/client/shared/components/app-sheet";
import { AppSpeciesIcon } from "#/client/shared/components/app-species-icon";
import {
	Alert,
	AlertDescription,
	AlertTitle,
} from "#/client/shared/shadcn/components/ui/alert";
import { Badge } from "#/client/shared/shadcn/components/ui/badge";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import { Field } from "#/client/shared/shadcn/components/ui/field";
import { Input } from "#/client/shared/shadcn/components/ui/input";
import {
	Item,
	ItemContent,
	ItemDescription,
	ItemMedia,
	ItemTitle,
} from "#/client/shared/shadcn/components/ui/item";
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
import { DetailPdpaReminderSection } from "./detail-pdpa-reminder-section";

export function AppointmentDetailSheet() {
	const {
		isOpen,
		closeSheet,
		appointment,
		permissions,
		typeLabel,
		typeMeta,
		bookingMeta,
		bookingChannelLabel,
		dateHeading,
		timeRangeLabel,
		vetDisplayName,
		formattedPhone,
		temperamentCaution,
		cancellationTypeLabel,
		handleConfirmBooking,
		handleCheckIn,
		handleEditBooking,
		handleMarkNoShow,
		handleCancelBooking,
		openLinkedAppointment,
		isRescheduleEditorOpen,
		setIsRescheduleEditorOpen,
		rescheduleDate,
		setRescheduleDate,
		rescheduleStartMin,
		setRescheduleStartMin,
		rescheduleVetId,
		setRescheduleVetId,
		rescheduleTimeOptions,
		rescheduleVetOptions,
		rescheduleEvaluation,
		handleSubmitReschedulePreview,
	} = useAppointmentDetailSheet();

	return (
		<Sheet
			open={isOpen}
			onOpenChange={(nextOpen) => {
				if (!nextOpen) closeSheet();
			}}
		>
			<AppSheetContent className="flex h-full w-full! flex-col gap-0 p-0 sm:max-w-xl">
				<SheetHeader className="gap-2 px-4 pt-6 pr-12 pb-4 text-left sm:px-6 sm:pr-16">
					<div className="flex flex-wrap items-center gap-2">
						<Badge variant="outline" className="font-mono text-xs">
							{appointment?.appointmentNumber ?? "—"}
						</Badge>
						{bookingMeta ? (
							bookingMeta.tone === "warning" ? (
								<WarningBadge>{bookingMeta.label}</WarningBadge>
							) : bookingMeta.tone === "info" ? (
								<InfoBadge>{bookingMeta.label}</InfoBadge>
							) : bookingMeta.tone === "success" ? (
								<SuccessBadge>{bookingMeta.label}</SuccessBadge>
							) : bookingMeta.tone === "negative" ? (
								<NegativeBadge>{bookingMeta.label}</NegativeBadge>
							) : (
								<GhostBadge>{bookingMeta.label}</GhostBadge>
							)
						) : null}
						{appointment?.linkedQueueNumber ? (
							<InfoBadge className="font-mono">
								คิว {appointment.linkedQueueNumber}
							</InfoBadge>
						) : null}
					</div>
					<SheetTitle className="text-base sm:text-lg">
						{appointment?.petName} — รายละเอียดนัดหมาย
					</SheetTitle>
					<SheetDescription className="text-sm leading-relaxed">
						{dateHeading} ·{" "}
						<span className="font-semibold text-foreground tabular-nums">
							{timeRangeLabel}
						</span>{" "}
						(จองผ่าน{bookingChannelLabel})
					</SheetDescription>
					{appointment?.linkedQueueNumber ? (
						<div className="pt-2">
							<AppButtonLink to="/queue" variant="outline" size="sm">
								<ExternalLink data-icon="inline-start" aria-hidden="true" />
								<span>เปิดบอร์ดจัดการคิว ({appointment.linkedQueueNumber})</span>
							</AppButtonLink>
						</div>
					) : null}
				</SheetHeader>

				<Separator />

				{appointment ? (
					<div className="flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto px-4 py-4 sm:px-6">
						{appointment.rescheduledFromAppointmentId ||
						appointment.rescheduledToAppointmentId ? (
							<Alert className="gap-2 has-[>svg]:gap-x-4">
								<Link2 className="size-4" aria-hidden="true" />
								<AlertTitle className="text-sm font-semibold">
									ประวัติการเลื่อนนัดที่เชื่อมโยง
								</AlertTitle>
								<AlertDescription className="flex flex-wrap items-center gap-2 text-sm leading-relaxed">
									{appointment.rescheduledFromAppointmentId ? (
										<Button
											type="button"
											variant="link"
											size="sm"
											className="h-auto p-0 font-mono"
											onClick={() => {
												if (appointment.rescheduledFromAppointmentId) {
													openLinkedAppointment(
														appointment.rescheduledFromAppointmentId,
													);
												}
											}}
										>
											เลื่อนมาจาก {appointment.rescheduledFromAppointmentNumber}
										</Button>
									) : null}
									{appointment.rescheduledToAppointmentId ? (
										<Button
											type="button"
											variant="link"
											size="sm"
											className="h-auto p-0 font-mono"
											onClick={() => {
												if (appointment.rescheduledToAppointmentId) {
													openLinkedAppointment(
														appointment.rescheduledToAppointmentId,
													);
												}
											}}
										>
											เลื่อนไปยัง {appointment.rescheduledToAppointmentNumber}
										</Button>
									) : null}
								</AlertDescription>
							</Alert>
						) : null}

						{appointment.cancellationReason ? (
							<Alert variant="destructive" className="gap-2 has-[>svg]:gap-x-4">
								<Ban className="size-4" aria-hidden="true" />
								<AlertTitle className="text-sm font-semibold">
									ยกเลิกนัด ({cancellationTypeLabel})
								</AlertTitle>
								<AlertDescription className="text-sm leading-relaxed">
									{appointment.cancellationReason}
								</AlertDescription>
							</Alert>
						) : null}

						{appointment.noShowNotes ? (
							<Alert variant="destructive" className="gap-2 has-[>svg]:gap-x-4">
								<UserX className="size-4" aria-hidden="true" />
								<AlertTitle className="text-sm font-semibold">
									บันทึกไม่มาตามนัด
								</AlertTitle>
								<AlertDescription className="text-sm leading-relaxed">
									{appointment.noShowNotes}
								</AlertDescription>
							</Alert>
						) : null}

						<Item variant="outline" className="gap-4 p-4">
							<ItemMedia variant="icon">
								<AppSpeciesIcon
									code={appointment.speciesGroup}
									className="size-5 text-primary"
								/>
							</ItemMedia>
							<ItemContent className="gap-2">
								<ItemTitle className="flex flex-wrap items-center gap-2 text-sm font-semibold">
									<span>{appointment.petName}</span>
									<Badge variant="outline" className="font-mono text-xs">
										{appointment.petCode}
									</Badge>
									{temperamentCaution ? (
										<WarningBadge>{temperamentCaution}</WarningBadge>
									) : null}
								</ItemTitle>
								<ItemDescription className="text-sm leading-relaxed">
									{appointment.speciesName} · {appointment.breedName} · อายุ{" "}
									{appointment.petAgeLabel}
									<br />
									เจ้าของ: {appointment.ownerName} (
									<span className="font-mono tabular-nums">
										{formattedPhone}
									</span>
									)
								</ItemDescription>
							</ItemContent>
						</Item>

						<Item variant="muted" className="p-4">
							<ItemContent className="gap-2">
								<ItemTitle className="flex flex-wrap items-center gap-2 text-sm font-semibold">
									{typeMeta ? (
										<span
											className={cn(
												"size-2 shrink-0 rounded-full",
												typeMeta.badgeDotClass,
											)}
											aria-hidden="true"
										/>
									) : null}
									<span>{typeLabel}</span>
									<span>·</span>
									<Stethoscope
										className="size-4 text-muted-foreground"
										aria-hidden="true"
									/>
									<span>{vetDisplayName}</span>
								</ItemTitle>
								<ItemDescription className="flex flex-col gap-2 text-sm leading-relaxed">
									<span>
										บริการ:{" "}
										{appointment.services
											.map(
												(srv) =>
													`${srv.serviceNameSnapshot} (${srv.durationMinutes} น.)`,
											)
											.join(", ")}
									</span>
									<span className="text-foreground">
										อาการ/เหตุผล: {appointment.appointmentReason}
									</span>
									{appointment.internalNotes ? (
										<span>หมายเหตุภายใน: {appointment.internalNotes}</span>
									) : null}
								</ItemDescription>
							</ItemContent>
						</Item>

						{permissions?.canReschedule ? (
							<div className="flex flex-col gap-4 rounded-xl bg-muted/40 p-4">
								<div className="flex flex-wrap items-center justify-between gap-2">
									<span className="flex items-center gap-2 text-sm font-semibold text-foreground">
										<CalendarClock
											className="size-4 text-primary"
											aria-hidden="true"
										/>
										<span>เลื่อนนัด / เปลี่ยนสัตวแพทย์</span>
									</span>
									<Button
										type="button"
										variant="outline"
										size="sm"
										onClick={() =>
											setIsRescheduleEditorOpen(!isRescheduleEditorOpen)
										}
									>
										{isRescheduleEditorOpen ? "ซ่อน" : "เลือกวัน-เวลาใหม่"}
									</Button>
								</div>

								{isRescheduleEditorOpen ? (
									<div className="flex flex-col gap-4">
										<div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
											<Field className="gap-2">
												<AppFieldLabel htmlFor="detail-reschedule-date">
													วันที่ใหม่
												</AppFieldLabel>
												<Input
													id="detail-reschedule-date"
													type="date"
													value={rescheduleDate}
													onChange={(e) => setRescheduleDate(e.target.value)}
												/>
											</Field>

											<Field className="gap-2">
												<AppFieldLabel htmlFor="detail-reschedule-time">
													เวลาเริ่มต้น
												</AppFieldLabel>
												<Select
													items={rescheduleTimeOptions}
													value={String(rescheduleStartMin)}
													onValueChange={(val) => {
														if (val) setRescheduleStartMin(Number(val));
													}}
												>
													<AppSelectTrigger
														id="detail-reschedule-time"
														className="w-full"
													>
														<SelectValue />
													</AppSelectTrigger>
													<AppSelectContent>
														<SelectGroup>
															{rescheduleTimeOptions.map((opt) => (
																<SelectItem key={opt.value} value={opt.value}>
																	{opt.label}
																</SelectItem>
															))}
														</SelectGroup>
													</AppSelectContent>
												</Select>
											</Field>

											<Field className="gap-2">
												<AppFieldLabel htmlFor="detail-reschedule-vet">
													สัตวแพทย์
												</AppFieldLabel>
												<Select
													items={rescheduleVetOptions}
													value={
														rescheduleVetId === null
															? "UNASSIGNED"
															: String(rescheduleVetId)
													}
													onValueChange={(val) => {
														if (val) {
															setRescheduleVetId(
																val === "UNASSIGNED" ? null : Number(val),
															);
														}
													}}
												>
													<AppSelectTrigger
														id="detail-reschedule-vet"
														className="w-full"
													>
														<SelectValue />
													</AppSelectTrigger>
													<AppSelectContent>
														<SelectGroup>
															{rescheduleVetOptions.map((opt) => (
																<SelectItem key={opt.value} value={opt.value}>
																	{opt.label}
																</SelectItem>
															))}
														</SelectGroup>
													</AppSelectContent>
												</Select>
											</Field>
										</div>

										{rescheduleEvaluation &&
										!rescheduleEvaluation.isAvailable ? (
											<Alert
												variant="destructive"
												className="gap-2 has-[>svg]:gap-x-4"
											>
												<AlertTriangle className="size-4" aria-hidden="true" />
												<AlertTitle className="text-sm font-semibold">
													ช่วงเวลาใหม่ไม่พร้อมรับนัด
												</AlertTitle>
												<AlertDescription className="text-sm leading-relaxed">
													{rescheduleEvaluation.hardConflicts[0]?.message}
												</AlertDescription>
											</Alert>
										) : null}

										<div className="flex justify-end">
											<Button
												type="button"
												size="sm"
												disabled={!rescheduleEvaluation?.isAvailable}
												onClick={handleSubmitReschedulePreview}
											>
												ดำเนินการยืนยันเลื่อนนัด
											</Button>
										</div>
									</div>
								) : null}
							</div>
						) : null}

						<Separator />

						<DetailPdpaReminderSection />
					</div>
				) : null}

				<Separator />

				<div className="flex flex-wrap items-center justify-between gap-2 px-4 py-4 sm:px-6">
					<div className="flex flex-wrap items-center gap-2">
						{permissions?.canCancel ? (
							<Button
								type="button"
								variant="outline"
								size="sm"
								onClick={handleCancelBooking}
							>
								<Ban data-icon="inline-start" aria-hidden="true" />
								<span>ยกเลิกนัด</span>
							</Button>
						) : null}
						{permissions?.canMarkNoShow ? (
							<Button
								type="button"
								variant="outline"
								size="sm"
								onClick={handleMarkNoShow}
							>
								<UserX data-icon="inline-start" aria-hidden="true" />
								<span>ไม่มาตามนัด</span>
							</Button>
						) : null}
						{permissions?.canEditDetails ? (
							<Button
								type="button"
								variant="outline"
								size="sm"
								onClick={handleEditBooking}
							>
								<PencilLine data-icon="inline-start" aria-hidden="true" />
								<span>แก้ไข</span>
							</Button>
						) : null}
					</div>

					<div className="flex flex-wrap items-center gap-2">
						{permissions?.canConfirmBooking ? (
							<Button
								type="button"
								variant="outline"
								size="sm"
								onClick={handleConfirmBooking}
							>
								<CheckCircle2 data-icon="inline-start" aria-hidden="true" />
								<span>ยืนยันนัด</span>
							</Button>
						) : null}
						{permissions?.canCheckIn ? (
							<Button type="button" size="sm" onClick={handleCheckIn}>
								<ClipboardCheck data-icon="inline-start" aria-hidden="true" />
								<span>เช็คอินเข้าคิว</span>
							</Button>
						) : (
							<Button type="button" variant="secondary" onClick={closeSheet}>
								ปิด
							</Button>
						)}
					</div>
				</div>
			</AppSheetContent>
		</Sheet>
	);
}
