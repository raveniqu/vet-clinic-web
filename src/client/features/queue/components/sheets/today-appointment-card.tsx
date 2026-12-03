import { cn } from "cn";
import {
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
import { useTodayAppointmentCard } from "#/client/features/queue/hooks/use-today-appointment-card";
import {
	GhostBadge,
	InfoBadge,
	NegativeBadge,
	SuccessBadge,
	WarningBadge,
} from "#/client/shared/components/app-badge";
import { AppDropdownMenuContent } from "#/client/shared/components/app-dropdown-menu";
import { AppSpeciesIcon } from "#/client/shared/components/app-species-icon";
import { Badge } from "#/client/shared/shadcn/components/ui/badge";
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

export function TodayAppointmentCard() {
	const {
		appointmentNumber,
		startTimeLabel,
		endTimeLabel,
		isOverdue,
		isDueNow,
		timeBadgeLabel,
		petName,
		speciesName,
		speciesGroup,
		breedName,
		ownerName,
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
		handleCheckIn,
		handleMarkNoShow,
		handleInspectLinkedQueue,
		handleOpenPetProfile,
		handleCopyPhone,
		handleCopyAppointmentNumber,
	} = useTodayAppointmentCard();

	return (
		<Card
			size="sm"
			className="gap-3 rounded-4xl shadow-sm ring-0 inset-shadow-xs"
		>
			<CardHeader className="gap-2.5 px-4 sm:px-5">
				<div className="flex flex-wrap items-center justify-between gap-2">
					<div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
						<span className="inline-flex items-center gap-1.5 font-semibold text-foreground">
							<Clock
								className="size-3.5 text-muted-foreground"
								aria-hidden="true"
							/>
							<time>
								{startTimeLabel}–{endTimeLabel} น.
							</time>
						</span>

						{isOverdue ? (
							<span className="font-medium text-destructive tabular-nums">
								· {timeBadgeLabel ?? "เลยเวลานัด"}
							</span>
						) : isDueNow && timeBadgeLabel ? (
							<span className="font-medium text-primary">
								· {timeBadgeLabel}
							</span>
						) : null}
					</div>

					<div className="flex items-center gap-1.5">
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
								{linkedQueueNumber ? (
									<Badge variant="secondary" className="font-mono tabular-nums">
										{linkedQueueNumber}
									</Badge>
								) : null}
							</>
						)}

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
									<DropdownMenuItem onClick={handleOpenPetProfile}>
										<ExternalLink aria-hidden="true" />
										<span>เปิดโปรไฟล์ {petName}</span>
									</DropdownMenuItem>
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
												onClick={handleMarkNoShow}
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
				</div>

				<div className="flex flex-col gap-1">
					<CardTitle className="flex flex-wrap items-baseline gap-2 text-lg font-bold tracking-tight">
						<span className="inline-flex items-center gap-1.5">
							<AppSpeciesIcon
								code={speciesGroup}
								className="size-4 shrink-0 text-primary"
							/>
							<span>{petName}</span>
						</span>
						<span className="text-xs font-normal text-muted-foreground">
							{speciesName} · {breedName}
						</span>
					</CardTitle>

					<CardDescription className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
						<span className="text-muted-foreground">{ownerName}</span>
						<span aria-hidden="true">·</span>
						<span className="inline-flex items-center gap-1 text-foreground">
							<Phone
								className="size-3 text-muted-foreground"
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
					</CardDescription>
				</div>
			</CardHeader>

			<CardContent className="flex flex-col gap-1.5 px-4 sm:px-5">
				<p className="text-sm leading-relaxed text-foreground">
					<span className="font-medium">{appointmentTypeLabel}</span>
					<span className="text-muted-foreground"> — </span>
					<span>{appointmentReason}</span>
				</p>

				<div className="flex items-center gap-1.5 text-xs">
					<Stethoscope
						className={cn(
							"size-3.5 shrink-0",
							hasUnassignedVet ? "text-warning" : "text-muted-foreground",
						)}
						aria-hidden="true"
					/>
					<span className="text-muted-foreground">สัตวแพทย์:</span>
					<span
						className={cn(
							hasUnassignedVet ? "font-medium text-warning" : "text-foreground",
						)}
					>
						{vetDisplayName}
					</span>
				</div>

				{internalNotes ? (
					<p className="text-xs leading-relaxed text-muted-foreground">
						หมายเหตุ: {internalNotes}
					</p>
				) : null}

				{noShowNotes ? (
					<p className="text-xs leading-relaxed text-destructive">
						บันทึกไม่มาตามนัด: {noShowNotes}
					</p>
				) : null}
			</CardContent>

			{canCheckIn || linkedQueueNumber ? (
				<CardFooter className="justify-end px-4 pt-1 sm:px-5">
					{canCheckIn ? (
						<Button
							type="button"
							size="sm"
							className="w-full sm:w-auto"
							onClick={handleCheckIn}
						>
							<UserCheck data-icon="inline-start" aria-hidden="true" />
							<span>เช็คอินเข้าคิว</span>
						</Button>
					) : linkedQueueNumber ? (
						<Button
							type="button"
							variant="outline"
							size="sm"
							className="w-full sm:w-auto"
							onClick={handleInspectLinkedQueue}
						>
							<CheckCircle2 data-icon="inline-start" aria-hidden="true" />
							<span>ดูรายละเอียดคิว {linkedQueueNumber}</span>
						</Button>
					) : null}
				</CardFooter>
			) : null}
		</Card>
	);
}
