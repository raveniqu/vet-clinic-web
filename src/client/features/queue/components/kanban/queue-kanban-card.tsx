import { Link } from "@tanstack/react-router";
import { cn } from "cn";
import {
	AlertTriangle,
	ArrowRight,
	CalendarCheck,
	Check,
	ClipboardPlus,
	Clock,
	ExternalLink,
	FileText,
	GripVertical,
	MoreHorizontal,
	Siren,
	Stethoscope,
	StickyNote,
} from "lucide-react";
import { useQueueCard } from "#/client/features/queue/hooks/use-queue-card";
import {
	GhostBadge,
	NegativeBadge,
	WarningBadge,
} from "#/client/shared/components/app-badge";
import { AppDropdownMenuContent } from "#/client/shared/components/app-dropdown-menu";
import { AppSpeciesIcon } from "#/client/shared/components/app-species-icon";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import {
	Card,
	CardAction,
	CardContent,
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

export function QueueKanbanCard() {
	const {
		queueNumber,
		cardTone,
		priorityBadgeKind,
		priorityLabel,
		statusSubBadgeKind,
		statusLabel,
		isAppointment,
		isInService,
		petId,
		hasKnownPetProfile,
		isPendingProfileCompletion,
		petName,
		speciesName,
		speciesGroup,
		visitReason,
		vetDisplayName,
		hasUnassignedVet,
		hasNotes,
		timeSummaryLabel,
		timeReferenceIso,
		isLongWait,
		primaryAction,
		secondaryActions,
		showFooter,
		isDragging,
		detailTriggerAriaLabel,
		menuTriggerAriaLabel,
		handlePrimaryAction,
		handleSelectTransition,
		handleOpenDetail,
		handleOpenEncounterMock,
		handleDragStart,
		handleDragEnd,
	} = useQueueCard();

	return (
		<Card
			size="sm"
			draggable
			onDragStart={handleDragStart}
			onDragEnd={handleDragEnd}
			className="relative gap-0 rounded-xl py-0 shadow-md/10 ring-0 inset-shadow-xs transition-opacity duration-150 motion-reduce:transition-none"
		>
			<CardHeader
				className={cn("gap-1.5 px-3 pt-3 pb-2", {
					"bg-destructive/5": cardTone === "emergency",
					"bg-warning/5": cardTone === "urgent",
					"bg-muted/40": cardTone === "muted",
					"opacity-50": isDragging,
				})}
			>
				<div className="flex min-w-0 flex-wrap items-center gap-1.5">
					<span
						aria-hidden="true"
						className="relative z-10 inline-flex cursor-grab items-center text-muted-foreground active:cursor-grabbing"
					>
						<GripVertical className="size-3.5" />
					</span>
					<span className="font-mono text-xs font-bold tracking-tight text-foreground tabular-nums">
						{queueNumber}
					</span>

					{priorityBadgeKind === "EMERGENCY" ? (
						<NegativeBadge>
							<Siren aria-hidden="true" />
							<span>{priorityLabel}</span>
						</NegativeBadge>
					) : null}
					{priorityBadgeKind === "URGENT" ? (
						<WarningBadge>
							<AlertTriangle aria-hidden="true" />
							<span>{priorityLabel}</span>
						</WarningBadge>
					) : null}

					{statusSubBadgeKind === "ON_HOLD" ? (
						<WarningBadge>{statusLabel}</WarningBadge>
					) : null}
					{statusSubBadgeKind === "SKIPPED" ? (
						<GhostBadge>{statusLabel}</GhostBadge>
					) : null}
					{statusSubBadgeKind === "CANCELLED" ? (
						<NegativeBadge>{statusLabel}</NegativeBadge>
					) : null}

					{isAppointment ? (
						<span className="inline-flex items-center gap-1 text-xs font-medium text-info">
							<CalendarCheck className="size-3 shrink-0" aria-hidden="true" />
							<span>นัดหมาย</span>
						</span>
					) : null}

					{isPendingProfileCompletion ? (
						<WarningBadge>รอเติมประวัติ</WarningBadge>
					) : null}
				</div>

				<CardTitle className="min-w-0 text-sm leading-snug">
					<button
						type="button"
						onClick={handleOpenDetail}
						aria-label={detailTriggerAriaLabel}
						className="inline-flex max-w-full min-w-0 items-center gap-1.5 rounded-sm text-left font-semibold text-foreground transition-colors after:absolute after:inset-0 hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none"
					>
						<AppSpeciesIcon
							code={speciesGroup}
							className="size-4 shrink-0 text-primary"
						/>
						<span className="truncate">{petName}</span>
						<span className="shrink-0 text-xs font-normal text-muted-foreground">
							· {speciesName}
						</span>
					</button>
				</CardTitle>
				<CardAction className="relative z-10">
					<DropdownMenu>
						<DropdownMenuTrigger
							render={
								<Button
									type="button"
									variant="ghost"
									size="icon-xs"
									className="hover:bg-transparent max-md:size-11"
									aria-label={menuTriggerAriaLabel}
								/>
							}
						>
							<MoreHorizontal aria-hidden="true" />
						</DropdownMenuTrigger>
						<AppDropdownMenuContent align="end" className="w-56">
							<DropdownMenuGroup>
								<DropdownMenuLabel>จัดการคิว {queueNumber}</DropdownMenuLabel>
								<DropdownMenuItem onClick={handleOpenDetail}>
									<FileText aria-hidden="true" />
									<span>ดู / แก้ไขรายละเอียดคิว</span>
								</DropdownMenuItem>
								{isInService ? (
									<DropdownMenuItem onClick={handleOpenEncounterMock}>
										<ClipboardPlus aria-hidden="true" />
										<span>ส่งเปิดเวชระเบียน OPD</span>
									</DropdownMenuItem>
								) : null}
								{hasKnownPetProfile && petId !== null ? (
									<DropdownMenuItem
										render={
											<Link
												to="/pets/$petId"
												params={{ petId: String(petId) }}
											/>
										}
									>
										<ExternalLink aria-hidden="true" />
										<span>เปิดโปรไฟล์สัตว์เลี้ยง</span>
									</DropdownMenuItem>
								) : null}
							</DropdownMenuGroup>

							{secondaryActions.length > 0 ? (
								<>
									<DropdownMenuSeparator />
									<DropdownMenuGroup>
										<DropdownMenuLabel>เปลี่ยนสถานะ</DropdownMenuLabel>
										{secondaryActions.map((action) => (
											<DropdownMenuItem
												key={action.status}
												variant={
													action.isDestructive ? "destructive" : "default"
												}
												onClick={() => handleSelectTransition(action.status)}
											>
												{action.label}
											</DropdownMenuItem>
										))}
									</DropdownMenuGroup>
								</>
							) : null}
						</AppDropdownMenuContent>
					</DropdownMenu>
				</CardAction>
			</CardHeader>

			<CardContent className="flex flex-col gap-4 p-3">
				<p className="line-clamp-2 leading-relaxed text-foreground">
					{visitReason}
				</p>

				<div className="flex flex-wrap items-center justify-between gap-x-2.5 gap-y-1 text-xs text-muted-foreground">
					<span
						className={cn(
							"inline-flex min-w-0 items-center gap-1",
							hasUnassignedVet ? "font-medium text-warning" : undefined,
						)}
					>
						<Stethoscope className="size-3.5 shrink-0" aria-hidden="true" />
						<span className="truncate">{vetDisplayName}</span>
					</span>
					{hasNotes ? (
						<span className="inline-flex items-center gap-1 text-muted-foreground">
							<StickyNote className="size-3.5 shrink-0" aria-hidden="true" />
							<span>หมายเหตุ</span>
						</span>
					) : null}
				</div>
			</CardContent>

			{showFooter && primaryAction ? (
				<CardFooter className="relative z-10 flex flex-wrap items-center gap-1.5 px-3 py-2.5">
					<div className="mr-auto flex min-w-0 flex-wrap items-center gap-x-2.5 gap-y-1 text-xs">
						<span
							className={cn(
								"inline-flex items-center gap-1 tabular-nums",
								isLongWait ? "font-medium text-warning" : undefined,
							)}
						>
							<Clock className="size-3.5 shrink-0" aria-hidden="true" />
							<time dateTime={timeReferenceIso}>{timeSummaryLabel}</time>
						</span>
					</div>
					{isInService ? (
						<>
							<Button
								type="button"
								size="xs"
								variant="default"
								className="max-md:min-h-11"
								onClick={handleOpenEncounterMock}
							>
								<ClipboardPlus data-icon="inline-start" aria-hidden="true" />
								<span>เปิด OPD</span>
							</Button>
							<Button
								type="button"
								size="xs"
								variant="ghost"
								className="min-w-0 border-0"
								onClick={handlePrimaryAction}
							>
								<Check data-icon="inline-start" aria-hidden="true" />
								<span>{primaryAction.label}</span>
							</Button>
						</>
					) : (
						<Button
							type="button"
							size="xs"
							variant="ghost"
							className="justify-end border-0"
							onClick={handlePrimaryAction}
						>
							<span>{primaryAction.label}</span>
							<ArrowRight data-icon="inline-end" aria-hidden="true" />
						</Button>
					)}
				</CardFooter>
			) : null}
		</Card>
	);
}
