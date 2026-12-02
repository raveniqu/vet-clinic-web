import { cn } from "cn";
import {
	AlertTriangle,
	ArrowRight,
	CalendarCheck,
	Clock,
	ExternalLink,
	FileText,
	Footprints,
	GripVertical,
	MoreHorizontal,
	Siren,
	Stethoscope,
} from "lucide-react";
import { useQueueCard } from "#/client/features/queue/hooks/use-queue-card";
import {
	GhostBadge,
	InfoBadge,
	NegativeBadge,
	SuccessBadge,
	WarningBadge,
} from "#/client/shared/components/app-badge";
import { AppButtonLink } from "#/client/shared/components/app-link";
import { AppSpeciesIcon } from "#/client/shared/components/app-species-icon";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import {
	Card,
	CardAction,
	CardContent,
	CardDescription,
	CardFooter,
	CardHeader,
	CardTitle,
} from "#/client/shared/shadcn/components/ui/card";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuGroup,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from "#/client/shared/shadcn/components/ui/dropdown-menu";

export function QueueKanbanCard() {
	const {
		queueNumber,
		entryType,
		entryTypeLabel,
		priorityLevel,
		priorityLabel,
		queueStatus,
		statusLabel,
		petId,
		hasKnownPetProfile,
		petName,
		speciesName,
		speciesGroup,
		ownerName,
		visitReason,
		vetDisplayName,
		hasUnassignedVet,
		timeSummaryLabel,
		primaryAction,
		secondaryActions,
		isDragging,
		handlePrimaryAction,
		handleSelectTransition,
		handleOpenDetail,
		handleOpenEncounterMock,
		handleDragStart,
		handleDragEnd,
	} = useQueueCard();

	const showStatusSubBadge =
		queueStatus === "ON_HOLD" ||
		queueStatus === "SKIPPED" ||
		queueStatus === "COMPLETED" ||
		queueStatus === "CANCELLED";

	return (
		<Card
			size="sm"
			draggable
			onDragStart={handleDragStart}
			onDragEnd={handleDragEnd}
			className={cn(
				"gap-2.5 py-3 transition-opacity duration-150 motion-reduce:transition-none",
				isDragging ? "opacity-50" : undefined,
			)}
		>
			<CardHeader className="gap-1.5 px-3">
				<div className="flex flex-wrap items-center gap-1.5">
					<span
						aria-hidden="true"
						className="inline-flex cursor-grab items-center text-muted-foreground active:cursor-grabbing"
					>
						<GripVertical className="size-3.5" />
					</span>
					<span className="font-mono text-sm font-semibold tabular-nums">
						{queueNumber}
					</span>
					{priorityLevel === "EMERGENCY" ? (
						<NegativeBadge>
							<Siren aria-hidden="true" />
							<span>{priorityLabel}</span>
						</NegativeBadge>
					) : null}
					{priorityLevel === "URGENT" ? (
						<WarningBadge>
							<AlertTriangle aria-hidden="true" />
							<span>{priorityLabel}</span>
						</WarningBadge>
					) : null}
				</div>

				<CardTitle className="text-sm">
					<button
						type="button"
						onClick={handleOpenDetail}
						className="inline-flex min-w-0 items-center gap-1.5 text-left font-semibold text-foreground hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
					>
						<AppSpeciesIcon
							code={speciesGroup}
							className="size-4 shrink-0 text-primary"
						/>
						<span className="truncate">{petName}</span>
						<span className="shrink-0 text-xs font-normal text-muted-foreground">
							({speciesName})
						</span>
					</button>
				</CardTitle>

				<CardDescription className="truncate text-xs">
					{ownerName}
				</CardDescription>

				<CardAction>
					<DropdownMenu>
						<DropdownMenuTrigger
							render={
								<Button
									type="button"
									variant="ghost"
									size="icon-xs"
									aria-label={`เมนูจัดการคิว ${queueNumber}`}
								/>
							}
						>
							<MoreHorizontal aria-hidden="true" />
						</DropdownMenuTrigger>
						<DropdownMenuContent align="end" className="w-52">
							<DropdownMenuGroup>
								<DropdownMenuLabel>จัดการคิว {queueNumber}</DropdownMenuLabel>
								<DropdownMenuItem onClick={handleOpenDetail}>
									ดู / แก้ไขรายละเอียดคิว
								</DropdownMenuItem>
								{queueStatus === "IN_SERVICE" ? (
									<DropdownMenuItem onClick={handleOpenEncounterMock}>
										ส่งเปิดเวชระเบียน OPD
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
						</DropdownMenuContent>
					</DropdownMenu>
				</CardAction>
			</CardHeader>

			<CardContent className="flex flex-col gap-2 px-3">
				<div className="flex flex-wrap items-center gap-1.5">
					{entryType === "APPOINTMENT" ? (
						<InfoBadge>
							<CalendarCheck aria-hidden="true" />
							<span>{entryTypeLabel}</span>
						</InfoBadge>
					) : (
						<GhostBadge>
							<Footprints aria-hidden="true" />
							<span>{entryTypeLabel}</span>
						</GhostBadge>
					)}

					{showStatusSubBadge && queueStatus === "ON_HOLD" ? (
						<WarningBadge>{statusLabel}</WarningBadge>
					) : null}
					{showStatusSubBadge && queueStatus === "SKIPPED" ? (
						<GhostBadge>{statusLabel}</GhostBadge>
					) : null}
					{showStatusSubBadge && queueStatus === "COMPLETED" ? (
						<SuccessBadge>{statusLabel}</SuccessBadge>
					) : null}
					{showStatusSubBadge && queueStatus === "CANCELLED" ? (
						<NegativeBadge>{statusLabel}</NegativeBadge>
					) : null}
				</div>

				<p className="line-clamp-2 text-xs leading-relaxed text-foreground">
					{visitReason}
				</p>

				<div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
					<span
						className={cn(
							"inline-flex min-w-0 items-center gap-1",
							hasUnassignedVet ? "text-warning" : undefined,
						)}
					>
						<Stethoscope className="size-3.5 shrink-0" aria-hidden="true" />
						<span className="truncate">{vetDisplayName}</span>
					</span>
					<span className="inline-flex shrink-0 items-center gap-1 tabular-nums">
						<Clock className="size-3.5 shrink-0" aria-hidden="true" />
						<time>{timeSummaryLabel}</time>
					</span>
				</div>
			</CardContent>

			<CardFooter className="flex items-center gap-1.5 px-3 pt-1">
				{primaryAction ? (
					<Button
						type="button"
						size="xs"
						variant={queueStatus === "IN_SERVICE" ? "secondary" : "default"}
						className="flex-1"
						onClick={handlePrimaryAction}
					>
						<span>{primaryAction.label}</span>
						<ArrowRight data-icon="inline-end" aria-hidden="true" />
					</Button>
				) : (
					<Button
						type="button"
						size="xs"
						variant="outline"
						className="flex-1"
						onClick={handleOpenDetail}
					>
						<FileText data-icon="inline-start" aria-hidden="true" />
						<span>ดูรายละเอียด</span>
					</Button>
				)}

				{queueStatus === "IN_SERVICE" ? (
					<Button
						type="button"
						size="icon-xs"
						variant="outline"
						aria-label={`เปิดเวชระเบียน OPD ของ ${petName}`}
						onClick={handleOpenEncounterMock}
					>
						<Stethoscope aria-hidden="true" />
					</Button>
				) : null}

				{hasKnownPetProfile && petId !== null ? (
					<AppButtonLink
						to="/pets/$petId"
						params={{ petId: String(petId) }}
						variant="ghost"
						size="icon-xs"
						aria-label={`เปิดโปรไฟล์สัตว์เลี้ยง ${petName}`}
					>
						<ExternalLink aria-hidden="true" />
					</AppButtonLink>
				) : null}
			</CardFooter>
		</Card>
	);
}
