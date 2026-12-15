import { cn } from "cn";
import {
	CalendarCheck,
	Check,
	CheckCircle2,
	Clock,
	Copy,
	ExternalLink,
	MoreHorizontal,
	Phone,
	Stethoscope,
	UserCheck,
	UserX,
} from "lucide-react";
import { useQueueTodayAppointmentCard } from "#/client/features/appointments/hooks/queue/use-queue-today-appointment-card";
import {
	GhostBadge,
	InfoBadge,
	NegativeBadge,
	SuccessBadge,
	WarningBadge,
} from "#/client/shared/components/app-badge";
import { AppDropdownMenuContent } from "#/client/shared/components/app-dropdown-menu";
import { AppSpeciesIcon } from "#/client/shared/components/app-species-icon";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardFooter,
	CardHeader,
	CardTitle,
} from "#/client/shared/shadcn/components/ui/card";
import {
	DropdownMenu,
	DropdownMenuGroup,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from "#/client/shared/shadcn/components/ui/dropdown-menu";
import { Separator } from "#/client/shared/shadcn/components/ui/separator";

export function QueueTodayAppointmentCard() {
	const {
		appointmentNumber,
		startTimeLabel,
		endTimeLabel,
		isOverdue,
		isDueNow,
		timeBadgeLabel,
		petName,
		hasKnownPetProfile,
		speciesName,
		speciesGroup,
		breedName,
		ownerName,
		hasValidPhone,
		formattedPhone,
		isPhoneCopied,
		appointmentTypeLabel,
		bookingChannelLabel,
		badgeMode,
		bookingStatus,
		bookingStatusLabel,
		confirmationStatus,
		confirmationStatusLabel,
		vetDisplayName,
		hasUnassignedVet,
		appointmentReason,
		internalNotes,
		noShowNotes,
		canCheckIn,
		linkedQueueNumber,
		isBusy,
		handleCopyPhone,
		handleCopyAppointmentNumber,
		handleOneClickCheckIn,
		handleOpenNoShow,
		handleViewLinkedQueue,
		handleViewAppointmentDetail,
		handleOpenPetProfile,
	} = useQueueTodayAppointmentCard();

	return (
		<Card
			size="sm"
			className="gap-0 overflow-hidden rounded-4xl py-0 shadow-sm ring-0 inset-shadow-xs"
		>
			<div className="flex flex-col sm:flex-row sm:items-stretch">
				<div className="flex min-w-0 flex-1 flex-col justify-between gap-4 p-4 sm:p-6">
					<CardHeader className="gap-2 p-0">
						<div className="flex flex-wrap items-center gap-2 text-sm">
							<span className="inline-flex items-center gap-2 font-semibold text-foreground">
								<Clock
									className="size-4 text-muted-foreground"
									aria-hidden="true"
								/>
								<time className="tabular-nums">
									{startTimeLabel}–{endTimeLabel} น.
								</time>
							</span>

							{isOverdue ? (
								<span className="font-medium text-destructive">
									· {timeBadgeLabel ?? "เลยเวลานัด"}
								</span>
							) : isDueNow && timeBadgeLabel ? (
								<span className="font-medium text-primary">
									· {timeBadgeLabel}
								</span>
							) : null}
						</div>

						<div className="flex flex-col gap-2">
							<CardTitle className="flex flex-wrap items-center gap-2 text-lg font-bold tracking-tight">
								<span className="inline-flex items-center gap-2">
									<AppSpeciesIcon
										code={speciesGroup}
										className="size-4 shrink-0 text-primary"
									/>
									<span>{petName}</span>
								</span>
								<span className="text-sm font-normal text-muted-foreground">
									{speciesName} · {breedName}
								</span>
							</CardTitle>

							<CardDescription className="flex flex-wrap items-center gap-2 text-sm">
								<span className="text-muted-foreground">{ownerName}</span>
								{hasValidPhone ? (
									<>
										<span aria-hidden="true">·</span>
										<span className="inline-flex items-center gap-2 text-sm text-foreground tabular-nums">
											<Phone
												className="size-4 text-muted-foreground"
												aria-hidden="true"
											/>
											<span>{formattedPhone}</span>
											<Button
												type="button"
												variant="ghost"
												size="icon-xs"
												aria-label={
													isPhoneCopied
														? "คัดลอกเบอร์โทรแล้ว"
														: `คัดลอกเบอร์โทรของ ${ownerName}`
												}
												onClick={handleCopyPhone}
											>
												{isPhoneCopied ? (
													<Check className="text-primary" aria-hidden="true" />
												) : (
													<Copy aria-hidden="true" />
												)}
											</Button>
										</span>
									</>
								) : null}
							</CardDescription>
						</div>
					</CardHeader>

					<CardContent className="flex flex-col gap-2 p-0">
						<p className="text-sm leading-relaxed text-foreground">
							<span className="font-medium">{appointmentTypeLabel}</span>
							<span className="text-muted-foreground"> — </span>
							<span>{appointmentReason}</span>
						</p>

						<div className="flex items-center gap-2 text-sm">
							<Stethoscope
								className={cn(
									"size-4 shrink-0",
									hasUnassignedVet ? "text-warning" : "text-muted-foreground",
								)}
								aria-hidden="true"
							/>
							<span className="text-muted-foreground">สัตวแพทย์:</span>
							<span
								className={cn(
									hasUnassignedVet
										? "font-medium text-warning"
										: "text-foreground",
								)}
							>
								{vetDisplayName}
							</span>
						</div>

						{internalNotes ? (
							<p className="text-sm leading-relaxed text-muted-foreground">
								หมายเหตุ: {internalNotes}
							</p>
						) : null}

						{noShowNotes ? (
							<p className="text-sm leading-relaxed text-destructive">
								บันทึกไม่มาตามนัด: {noShowNotes}
							</p>
						) : null}
					</CardContent>
				</div>

				<Separator orientation="vertical" className="hidden sm:block" />
				<Separator orientation="horizontal" className="sm:hidden" />

				<div className="flex shrink-0 flex-col justify-between gap-4 bg-muted/35 p-4 sm:w-52 sm:p-6">
					<div className="flex items-center justify-between gap-2">
						<div>
							{badgeMode === "CONFIRMATION" ? (
								<>
									{confirmationStatus === "CONFIRMED" ? (
										<SuccessBadge>{confirmationStatusLabel}</SuccessBadge>
									) : null}
									{confirmationStatus === "PENDING" ? (
										<WarningBadge>{confirmationStatusLabel}</WarningBadge>
									) : null}
									{confirmationStatus === "DECLINED" ? (
										<NegativeBadge>{confirmationStatusLabel}</NegativeBadge>
									) : null}
									{confirmationStatus === "NO_RESPONSE" ? (
										<GhostBadge>{confirmationStatusLabel}</GhostBadge>
									) : null}
								</>
							) : (
								<>
									{bookingStatus === "CHECKED_IN" ||
									bookingStatus === "IN_SERVICE" ? (
										<InfoBadge>{bookingStatusLabel}</InfoBadge>
									) : null}
									{bookingStatus === "COMPLETED" ? (
										<SuccessBadge>{bookingStatusLabel}</SuccessBadge>
									) : null}
									{bookingStatus === "CANCELLED" ||
									bookingStatus === "NO_SHOW" ? (
										<NegativeBadge>{bookingStatusLabel}</NegativeBadge>
									) : null}
									{bookingStatus === "RESCHEDULED" ? (
										<GhostBadge>{bookingStatusLabel}</GhostBadge>
									) : null}
								</>
							)}
						</div>

						<DropdownMenu>
							<DropdownMenuTrigger
								render={
									<Button
										type="button"
										variant="ghost"
										size="icon-sm"
										aria-label={`ตัวเลือกเพิ่มเติมสำหรับนัดหมาย ${appointmentNumber}`}
									/>
								}
							>
								<MoreHorizontal aria-hidden="true" />
							</DropdownMenuTrigger>
							<AppDropdownMenuContent align="end" className="w-60">
								<DropdownMenuGroup>
									<DropdownMenuLabel>
										{appointmentNumber} · {bookingChannelLabel}
									</DropdownMenuLabel>
									<DropdownMenuItem onClick={handleViewAppointmentDetail}>
										<CalendarCheck aria-hidden="true" />
										<span>ดูรายละเอียดนัดหมาย</span>
									</DropdownMenuItem>
									{hasKnownPetProfile ? (
										<DropdownMenuItem onClick={handleOpenPetProfile}>
											<ExternalLink aria-hidden="true" />
											<span>เปิดโปรไฟล์ {petName}</span>
										</DropdownMenuItem>
									) : (
										<DropdownMenuItem disabled>
											<ExternalLink aria-hidden="true" />
											<span>เปิดโปรไฟล์ {petName} (ข้อมูลจำลอง)</span>
										</DropdownMenuItem>
									)}
									<DropdownMenuItem onClick={handleCopyAppointmentNumber}>
										<Copy aria-hidden="true" />
										<span>คัดลอกรหัสนัดหมาย</span>
									</DropdownMenuItem>
								</DropdownMenuGroup>
								{canCheckIn ? (
									<>
										<DropdownMenuSeparator />
										<DropdownMenuGroup>
											<DropdownMenuItem
												variant="destructive"
												disabled={isBusy}
												onClick={handleOpenNoShow}
											>
												<UserX aria-hidden="true" />
												<span>บันทึกไม่มาตามนัด</span>
											</DropdownMenuItem>
										</DropdownMenuGroup>
									</>
								) : null}
							</AppDropdownMenuContent>
						</DropdownMenu>
					</div>

					{linkedQueueNumber ? (
						<div className="flex flex-col gap-2">
							<span className="text-sm leading-relaxed text-muted-foreground">
								บัตรคิวที่ออก
							</span>
							<span className="font-mono text-2xl leading-none font-bold tracking-tight text-foreground tabular-nums">
								{linkedQueueNumber}
							</span>
							<span className="font-mono text-sm text-muted-foreground tabular-nums">
								{appointmentNumber}
							</span>
						</div>
					) : (
						<div className="flex flex-col gap-2">
							<span className="text-sm leading-relaxed text-muted-foreground">
								รหัสนัดหมาย
							</span>
							<span className="text-sm font-medium text-foreground tabular-nums">
								{appointmentNumber}
							</span>
							<span className="text-sm leading-relaxed text-muted-foreground">
								ช่องทาง: {bookingChannelLabel}
							</span>
						</div>
					)}

					{canCheckIn || linkedQueueNumber ? (
						<CardFooter className="p-0">
							{canCheckIn ? (
								<Button
									type="button"
									size="sm"
									className="w-full"
									disabled={isBusy}
									onClick={() => void handleOneClickCheckIn()}
								>
									<UserCheck data-icon="inline-start" aria-hidden="true" />
									<span>{isBusy ? "กำลังออกบัตรคิว..." : "เช็คอินเข้าคิว"}</span>
								</Button>
							) : linkedQueueNumber ? (
								<Button
									type="button"
									variant="outline"
									size="sm"
									className="w-full"
									onClick={handleViewLinkedQueue}
								>
									<CheckCircle2 data-icon="inline-start" aria-hidden="true" />
									<span>ดูรายละเอียดคิว</span>
								</Button>
							) : null}
						</CardFooter>
					) : null}
				</div>
			</div>
		</Card>
	);
}
