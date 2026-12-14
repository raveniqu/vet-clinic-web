import {
	ArrowRight,
	ExternalLink,
	History,
	Link2,
	Syringe,
} from "lucide-react";
import { useAppointmentDetailAudit } from "#/client/features/appointments/hooks/appointment/use-appointment-detail-audit";
import { Badge } from "#/client/shared/shadcn/components/ui/badge";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import {
	Card,
	CardContent,
	CardHeader,
	CardTitle,
} from "#/client/shared/shadcn/components/ui/card";
import { Separator } from "#/client/shared/shadcn/components/ui/separator";

export function AppointmentDetailAuditCard() {
	const {
		hasAppointment,
		auditView,
		openRescheduledFrom,
		openRescheduledTo,
		handleOpenQueueBoard,
	} = useAppointmentDetailAudit();

	if (!hasAppointment || !auditView) return null;

	const hasAnyLink = Boolean(
		auditView.rescheduledFromId ||
			auditView.rescheduledToId ||
			auditView.linkedQueueEntryId ||
			auditView.followUp ||
			auditView.vaccinePlan,
	);

	return (
		<Card size="sm" className="gap-3 rounded-2xl py-4 shadow-none">
			<CardHeader className="px-4">
				<CardTitle className="flex items-center gap-2 text-sm font-semibold">
					<History className="size-4 text-primary" aria-hidden="true" />
					<span>ความเชื่อมโยงและประวัติระบบ</span>
				</CardTitle>
			</CardHeader>

			<CardContent className="flex flex-col gap-3 px-4">
				{hasAnyLink ? (
					<>
						<div className="flex flex-col gap-2">
							{auditView.linkedQueueEntryId ? (
								<div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-muted/40 px-3 py-2 text-xs">
									<span className="flex items-center gap-2">
										<Link2
											className="size-3 shrink-0 text-primary"
											aria-hidden="true"
										/>
										<span>เชื่อมกับบัตรคิว:</span>
										<Badge
											variant="secondary"
											className="font-mono tabular-nums"
										>
											{auditView.linkedQueueNumber ?? "คิววันนี้"}
										</Badge>
									</span>
									<Button
										type="button"
										variant="ghost"
										size="xs"
										onClick={handleOpenQueueBoard}
										className="gap-1"
									>
										<span>เปิดบอร์ดคิว</span>
										<ExternalLink className="size-3" aria-hidden="true" />
									</Button>
								</div>
							) : null}

							{auditView.rescheduledFromId ? (
								<div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-muted/40 px-3 py-2 text-xs">
									<span className="flex items-center gap-2">
										<ArrowRight
											className="size-3 shrink-0 text-muted-foreground"
											aria-hidden="true"
										/>
										<span>เลื่อนมาจากใบนัดเดิม:</span>
										<span className="font-mono font-medium text-foreground">
											{auditView.rescheduledFromNumber}
										</span>
									</span>
									<Button
										type="button"
										variant="ghost"
										size="xs"
										onClick={openRescheduledFrom}
									>
										เปิดดูใบเดิม
									</Button>
								</div>
							) : null}

							{auditView.rescheduledToId ? (
								<div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-muted/40 px-3 py-2 text-xs">
									<span className="flex items-center gap-2">
										<ArrowRight
											className="size-3 shrink-0 text-primary"
											aria-hidden="true"
										/>
										<span>ถูกเลื่อนไปใบนัดใหม่:</span>
										<span className="font-mono font-medium text-foreground">
											{auditView.rescheduledToNumber}
										</span>
									</span>
									<Button
										type="button"
										variant="ghost"
										size="xs"
										onClick={openRescheduledTo}
									>
										เปิดดูใบใหม่
									</Button>
								</div>
							) : null}

							{auditView.followUp ? (
								<div className="flex flex-col gap-1 rounded-xl bg-muted/40 px-3 py-2 text-xs">
									<span className="font-medium text-foreground">
										รายการนัดติดตามอาการ ({auditView.followUp.encounterNumber})
									</span>
									<span className="leading-relaxed text-muted-foreground">
										กำหนดแนะนำ {auditView.followUp.recommendedDateLabel} ·{" "}
										{auditView.followUp.reason}
									</span>
								</div>
							) : null}

							{auditView.vaccinePlan ? (
								<div className="flex flex-col gap-1 rounded-xl bg-muted/40 px-3 py-2 text-xs">
									<span className="flex items-center gap-1 font-medium text-foreground">
										<Syringe
											className="size-3 text-primary"
											aria-hidden="true"
										/>
										<span>แผนวัคซีน: {auditView.vaccinePlan.itemName}</span>
										{auditView.vaccinePlan.doseSequence ? (
											<span>({auditView.vaccinePlan.doseSequence})</span>
										) : null}
									</span>
									<span className="text-muted-foreground">
										กำหนดตามรอบ: {auditView.vaccinePlan.plannedDueDateLabel}
									</span>
								</div>
							) : null}
						</div>

						<Separator />
					</>
				) : null}

				<div className="flex flex-col gap-1 text-xs text-muted-foreground tabular-nums">
					<div className="flex flex-wrap items-center justify-between gap-2">
						<span>สร้างนัดหมายโดย {auditView.createdByName}</span>
						<span>{auditView.createdAtLabel}</span>
					</div>
					<div className="flex flex-wrap items-center justify-between gap-2">
						<span>
							แก้ไขล่าสุด
							{auditView.updatedByName ? `โดย ${auditView.updatedByName}` : ""}
						</span>
						<span>{auditView.updatedAtLabel}</span>
					</div>
				</div>
			</CardContent>
		</Card>
	);
}
