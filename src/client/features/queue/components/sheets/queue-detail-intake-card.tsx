import { cn } from "cn";
import { ClipboardPlus, Stethoscope, StickyNote } from "lucide-react";
import { useQueueDetailIntakeCard } from "#/client/features/queue/hooks/use-queue-detail-clinical";
import {
	InfoBadge,
	NegativeBadge,
	SuccessBadge,
	WarningBadge,
} from "#/client/shared/components/app-badge";
import {
	AppFieldLegend,
	AppFieldSet,
} from "#/client/shared/components/app-field";
import {
	Alert,
	AlertDescription,
	AlertTitle,
} from "#/client/shared/shadcn/components/ui/alert";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import { Separator } from "#/client/shared/shadcn/components/ui/separator";

export function QueueDetailIntakeCard() {
	const {
		hasEntry,
		visitReason,
		notes,
		cancellationReason,
		assignedVetMeta,
		encounterMeta,
		handleOpenEncounterMock,
	} = useQueueDetailIntakeCard();

	if (!hasEntry) {
		return null;
	}

	return (
		<AppFieldSet className="gap-4">
			<AppFieldLegend>
				<Stethoscope aria-hidden="true" />
				<span>อาการและผู้รับผิดชอบ</span>
			</AppFieldLegend>

			<div className="flex flex-col gap-1 px-1">
				<span className="text-xs font-medium text-muted-foreground">
					อาการเบื้องต้น / เหตุผลที่มาคลินิก
				</span>
				<p className="text-sm leading-relaxed font-medium text-foreground">
					{visitReason}
				</p>
			</div>

			<Separator />

			<div className="grid grid-cols-1 gap-4 px-1 sm:grid-cols-2">
				{assignedVetMeta ? (
					<div className="flex flex-col gap-1">
						<span className="text-xs font-medium text-muted-foreground">
							สัตวแพทย์ผู้รับเคส
						</span>
						<div className="flex items-start gap-2">
							<Stethoscope
								className={cn(
									"mt-0.5 size-4 shrink-0",
									assignedVetMeta.isUnassigned
										? "text-warning"
										: "text-primary",
								)}
								aria-hidden="true"
							/>
							<div className="flex min-w-0 flex-col gap-0.5">
								<span
									className={cn(
										"text-sm font-medium",
										assignedVetMeta.isUnassigned
											? "text-warning"
											: "text-foreground",
									)}
								>
									{assignedVetMeta.displayName}
								</span>
								{assignedVetMeta.specialty ? (
									<span className="text-xs leading-relaxed text-muted-foreground">
										{assignedVetMeta.specialty}
									</span>
								) : null}
								{assignedVetMeta.workloadLabel ? (
									<span className="text-xs text-muted-foreground tabular-nums">
										{assignedVetMeta.workloadLabel}
									</span>
								) : null}
							</div>
						</div>
					</div>
				) : null}

				{encounterMeta ? (
					<div className="flex flex-col gap-1.5">
						<span className="text-xs font-medium text-muted-foreground">
							เวชระเบียน OPD
						</span>
						{encounterMeta.hasEncounter ? (
							<div className="flex flex-col gap-1.5">
								<div className="flex flex-wrap items-center gap-2">
									<span className="font-mono text-sm font-semibold text-foreground tabular-nums">
										{encounterMeta.encounterNumber}
									</span>
									{encounterMeta.statusTone === "success" ? (
										<SuccessBadge>{encounterMeta.statusLabel}</SuccessBadge>
									) : null}
									{encounterMeta.statusTone === "info" ? (
										<InfoBadge>{encounterMeta.statusLabel}</InfoBadge>
									) : null}
									{encounterMeta.statusTone === "warning" ? (
										<WarningBadge>{encounterMeta.statusLabel}</WarningBadge>
									) : null}
									{encounterMeta.statusTone === "negative" ? (
										<NegativeBadge>{encounterMeta.statusLabel}</NegativeBadge>
									) : null}
								</div>

								{encounterMeta.canOpenWorkspace ? (
									<Button
										type="button"
										variant="outline"
										size="xs"
										className="w-fit"
										onClick={handleOpenEncounterMock}
									>
										<ClipboardPlus
											data-icon="inline-start"
											aria-hidden="true"
										/>
										<span>เปิดเวชระเบียน OPD</span>
									</Button>
								) : null}
							</div>
						) : (
							<p className="text-xs leading-relaxed text-muted-foreground">
								{encounterMeta.statusHelpText}
							</p>
						)}
					</div>
				) : null}
			</div>

			{notes ? (
				<>
					<Separator />
					<div className="flex flex-col gap-1 px-1">
						<span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
							<StickyNote className="size-3.5" aria-hidden="true" />
							<span>หมายเหตุภายในคลินิก</span>
						</span>
						<p className="text-sm leading-relaxed text-foreground">{notes}</p>
					</div>
				</>
			) : null}

			{cancellationReason ? (
				<Alert variant="destructive" className="rounded-2xl">
					<AlertTitle className="text-xs font-semibold">
						สาเหตุการยกเลิกคิว
					</AlertTitle>
					<AlertDescription className="text-xs leading-relaxed">
						{cancellationReason}
					</AlertDescription>
				</Alert>
			) : null}
		</AppFieldSet>
	);
}
