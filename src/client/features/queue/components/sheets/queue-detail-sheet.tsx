import {
	AlertTriangle,
	ArrowRight,
	CalendarCheck,
	Clock,
	ExternalLink,
	Footprints,
	Phone,
	Siren,
	Stethoscope,
} from "lucide-react";
import { useQueueDetailSheet } from "#/client/features/queue/hooks/use-queue-detail-sheet";
import {
	GhostBadge,
	InfoBadge,
	NegativeBadge,
	SuccessBadge,
	WarningBadge,
} from "#/client/shared/components/app-badge";
import {
	AppCard,
	AppCardContent,
	AppCardHeader,
	AppCardTitle,
} from "#/client/shared/components/app-card";
import { AppButtonLink } from "#/client/shared/components/app-link";
import {
	AppSelectContent,
	AppSelectTrigger,
} from "#/client/shared/components/app-select";
import { AppSheetContent } from "#/client/shared/components/app-sheet";
import { AppSpeciesIcon } from "#/client/shared/components/app-species-icon";
import { AppToggleGroupItem } from "#/client/shared/components/app-toggle-group";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import {
	Field,
	FieldError,
	FieldGroup,
	FieldLabel,
	FieldLegend,
	FieldSet,
} from "#/client/shared/shadcn/components/ui/field";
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
	SheetFooter,
	SheetHeader,
	SheetTitle,
} from "#/client/shared/shadcn/components/ui/sheet";
import { Textarea } from "#/client/shared/shadcn/components/ui/textarea";
import { ToggleGroup } from "#/client/shared/shadcn/components/ui/toggle-group";

export function QueueDetailSheet() {
	const {
		isOpen,
		handleOpenChange,
		entry,
		priorityLevel,
		handlePriorityChange,
		veterinarianId,
		setVeterinarianId,
		vetSelectItems,
		visitReason,
		setVisitReason,
		reasonError,
		reasonTextareaRef,
		notes,
		setNotes,
		primaryAction,
		secondaryTransitions,
		handleSaveDetails,
		handleTriggerTransition,
		handleOpenEncounterMock,
	} = useQueueDetailSheet();

	return (
		<Sheet open={isOpen} onOpenChange={handleOpenChange}>
			<AppSheetContent className="flex h-full w-full! flex-col gap-0 p-0">
				<SheetHeader className="p-6 pb-4 text-left">
					<div className="flex flex-wrap items-center gap-2 pr-8">
						<SheetTitle className="font-mono text-base tabular-nums sm:text-lg">
							{entry?.queueNumber ?? "รายละเอียดคิว"}
						</SheetTitle>

						{entry?.queueStatus === "WAITING" ||
						entry?.queueStatus === "ON_HOLD" ? (
							<WarningBadge>{entry.statusLabel}</WarningBadge>
						) : null}
						{entry?.queueStatus === "CALLED" ||
						entry?.queueStatus === "IN_SERVICE" ? (
							<InfoBadge>{entry.statusLabel}</InfoBadge>
						) : null}
						{entry?.queueStatus === "COMPLETED" ? (
							<SuccessBadge>{entry.statusLabel}</SuccessBadge>
						) : null}
						{entry?.queueStatus === "SKIPPED" ? (
							<GhostBadge>{entry.statusLabel}</GhostBadge>
						) : null}
						{entry?.queueStatus === "CANCELLED" ? (
							<NegativeBadge>{entry.statusLabel}</NegativeBadge>
						) : null}

						{entry?.entryType === "APPOINTMENT" ? (
							<InfoBadge>
								<CalendarCheck aria-hidden="true" />
								<span>{entry.entryTypeLabel}</span>
							</InfoBadge>
						) : entry ? (
							<GhostBadge>
								<Footprints aria-hidden="true" />
								<span>{entry.entryTypeLabel}</span>
							</GhostBadge>
						) : null}
					</div>

					<SheetDescription className="text-xs leading-relaxed">
						{entry
							? `${entry.petName} (${entry.speciesName} · ${entry.breedName}) — เจ้าของ: ${entry.ownerName}`
							: "ตรวจสอบและจัดการข้อมูลคิวตรวจ"}
					</SheetDescription>
				</SheetHeader>

				{entry ? (
					<form className="contents" noValidate onSubmit={handleSaveDetails}>
						<Separator />

						<div className="flex flex-1 flex-col gap-5 overflow-y-auto p-6">
							<AppCard>
								<AppCardHeader className="px-4 py-3">
									<AppCardTitle className="justify-between">
										<span className="inline-flex items-center gap-2">
											<AppSpeciesIcon
												code={entry.speciesGroup}
												className="size-4 text-primary"
											/>
											<span>ข้อมูลการเข้ารับบริการและช่วงเวลา</span>
										</span>
										{entry.petId !== null ? (
											<AppButtonLink
												to="/pets/$petId"
												params={{ petId: String(entry.petId) }}
												variant="ghost"
												size="xs"
											>
												<span>โปรไฟล์สัตว์เลี้ยง</span>
												<ExternalLink
													data-icon="inline-end"
													aria-hidden="true"
												/>
											</AppButtonLink>
										) : null}
									</AppCardTitle>
								</AppCardHeader>
								<AppCardContent className="gap-3 p-4">
									<dl className="grid grid-cols-2 gap-x-4 gap-y-2.5 text-xs sm:grid-cols-3">
										<div className="flex flex-col gap-0.5">
											<dt className="text-muted-foreground">เบอร์ติดต่อ</dt>
											<dd className="inline-flex items-center gap-1 font-mono font-medium tabular-nums">
												<Phone className="size-3" aria-hidden="true" />
												<span>{entry.formattedPhone}</span>
											</dd>
										</div>
										<div className="flex flex-col gap-0.5">
											<dt className="text-muted-foreground">รหัสนัดหมาย</dt>
											<dd className="font-mono font-medium">
												{entry.appointmentNumber ?? "— (Walk-in)"}
											</dd>
										</div>
										<div className="flex flex-col gap-0.5">
											<dt className="text-muted-foreground">เวลารอรวม</dt>
											<dd className="inline-flex items-center gap-1 font-medium tabular-nums">
												<Clock className="size-3" aria-hidden="true" />
												<span>{entry.waitElapsedLabel}</span>
											</dd>
										</div>
										<div className="flex flex-col gap-0.5">
											<dt className="text-muted-foreground">มาถึงคลินิก</dt>
											<dd className="font-mono tabular-nums">
												<time dateTime={entry.arrivedAt}>
													{entry.arrivedLabel}
												</time>
											</dd>
										</div>
										<div className="flex flex-col gap-0.5">
											<dt className="text-muted-foreground">เรียกคิว</dt>
											<dd className="font-mono tabular-nums">
												<time dateTime={entry.calledAt ?? undefined}>
													{entry.calledLabel}
												</time>
											</dd>
										</div>
										<div className="flex flex-col gap-0.5">
											<dt className="text-muted-foreground">เข้าห้องตรวจ</dt>
											<dd className="font-mono tabular-nums">
												<time dateTime={entry.serviceStartedAt ?? undefined}>
													{entry.serviceStartedLabel}
												</time>
											</dd>
										</div>
									</dl>

									{entry.appointmentTypeLabel ? (
										<p className="text-xs text-muted-foreground">
											ประเภทการนัดหมาย:{" "}
											<span className="font-medium text-foreground">
												{entry.appointmentTypeLabel}
											</span>
										</p>
									) : null}
								</AppCardContent>
							</AppCard>

							<div className="flex flex-col gap-2">
								<span className="text-sm font-medium">ดำเนินการสถานะคิว</span>
								<div className="flex flex-wrap gap-2">
									{primaryAction ? (
										<Button
											type="button"
											size="sm"
											onClick={() =>
												handleTriggerTransition(primaryAction.targetStatus)
											}
										>
											<span>{primaryAction.label}</span>
											<ArrowRight data-icon="inline-end" aria-hidden="true" />
										</Button>
									) : null}

									<Button
										type="button"
										size="sm"
										variant="outline"
										onClick={handleOpenEncounterMock}
									>
										<Stethoscope data-icon="inline-start" aria-hidden="true" />
										<span>ส่งเปิดเวชระเบียน OPD</span>
									</Button>

									{secondaryTransitions.map((item) => (
										<Button
											key={item.status}
											type="button"
											size="sm"
											variant={item.isDestructive ? "destructive" : "outline"}
											onClick={() => handleTriggerTransition(item.status)}
										>
											{item.label}
										</Button>
									))}
								</div>
							</div>

							<Separator />

							<FieldGroup className="gap-4">
								<FieldSet>
									<FieldLegend variant="label" id="detail-priority-legend">
										ปรับระดับความเร่งด่วน
									</FieldLegend>
									<ToggleGroup
										aria-labelledby="detail-priority-legend"
										value={[priorityLevel]}
										onValueChange={handlePriorityChange}
										spacing={2}
										className="flex-wrap"
										size="sm"
									>
										<AppToggleGroupItem value="NORMAL">
											<Footprints aria-hidden="true" />
											<span>ปกติ</span>
										</AppToggleGroupItem>
										<AppToggleGroupItem value="URGENT">
											<AlertTriangle aria-hidden="true" />
											<span>เร่งด่วน</span>
										</AppToggleGroupItem>
										<AppToggleGroupItem value="EMERGENCY">
											<Siren aria-hidden="true" />
											<span>ฉุกเฉิน</span>
										</AppToggleGroupItem>
									</ToggleGroup>
								</FieldSet>

								<Field>
									<FieldLabel htmlFor="detail-vet-select">
										สัตวแพทย์ผู้รับเคส
									</FieldLabel>
									<Select
										items={vetSelectItems}
										value={veterinarianId}
										onValueChange={(value) =>
											setVeterinarianId(value ?? "UNASSIGNED")
										}
									>
										<AppSelectTrigger id="detail-vet-select" className="w-full">
											<SelectValue />
										</AppSelectTrigger>
										<AppSelectContent align="start">
											<SelectGroup>
												{vetSelectItems.map((vet) => (
													<SelectItem key={vet.value} value={vet.value}>
														{vet.label}
													</SelectItem>
												))}
											</SelectGroup>
										</AppSelectContent>
									</Select>
								</Field>

								<Field data-invalid={Boolean(reasonError)}>
									<FieldLabel htmlFor="detail-visit-reason">
										อาการเบื้องต้น / เหตุผลที่มาคลินิก *
									</FieldLabel>
									<Textarea
										id="detail-visit-reason"
										ref={reasonTextareaRef}
										value={visitReason}
										aria-invalid={Boolean(reasonError)}
										aria-describedby={
											reasonError ? "detail-visit-reason-error" : undefined
										}
										onChange={(event) => setVisitReason(event.target.value)}
									/>
									{reasonError ? (
										<FieldError id="detail-visit-reason-error">
											{reasonError}
										</FieldError>
									) : null}
								</Field>

								<Field>
									<FieldLabel htmlFor="detail-notes">
										หมายเหตุภายในคลินิก
									</FieldLabel>
									<Textarea
										id="detail-notes"
										value={notes}
										placeholder="บันทึกเพิ่มเติม..."
										onChange={(event) => setNotes(event.target.value)}
									/>
								</Field>
							</FieldGroup>
						</div>

						<Separator />

						<SheetFooter className="flex-row items-center justify-end gap-2 p-4">
							<Button
								type="button"
								variant="outline"
								onClick={() => handleOpenChange(false)}
							>
								ปิดหน้าต่าง
							</Button>
							<Button type="submit">บันทึกการแก้ไข</Button>
						</SheetFooter>
					</form>
				) : null}
			</AppSheetContent>
		</Sheet>
	);
}
