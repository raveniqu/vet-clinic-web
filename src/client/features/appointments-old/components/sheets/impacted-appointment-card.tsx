import {
	AlertTriangle,
	ArrowRightLeft,
	Ban,
	CalendarClock,
	Check,
	Copy,
	ExternalLink,
	PhoneCall,
	ShieldAlert,
} from "lucide-react";
import { useImpactedAppointmentCard } from "#/client/features/appointments-old/hooks/use-impacted-appointment-card";
import {
	GhostBadge,
	InfoBadge,
	NegativeBadge,
	SuccessBadge,
	WarningBadge,
} from "#/client/shared/components/app-badge";
import { AppFieldLabel } from "#/client/shared/components/app-field";
import {
	AppSelectContent,
	AppSelectTrigger,
} from "#/client/shared/components/app-select";
import { AppSpeciesIcon } from "#/client/shared/components/app-species-icon";
import {
	Alert,
	AlertDescription,
	AlertTitle,
} from "#/client/shared/shadcn/components/ui/alert";
import { Badge } from "#/client/shared/shadcn/components/ui/badge";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import {
	Card,
	CardContent,
	CardHeader,
	CardTitle,
} from "#/client/shared/shadcn/components/ui/card";
import {
	Select,
	SelectGroup,
	SelectItem,
	SelectValue,
} from "#/client/shared/shadcn/components/ui/select";
import { Separator } from "#/client/shared/shadcn/components/ui/separator";

function renderStatusBadge(
	tone: "warning" | "info" | "success" | "negative" | "ghost",
	label: string,
) {
	switch (tone) {
		case "success":
			return <SuccessBadge className="text-xs">{label}</SuccessBadge>;
		case "info":
			return <InfoBadge className="text-xs">{label}</InfoBadge>;
		case "warning":
			return <WarningBadge className="text-xs">{label}</WarningBadge>;
		case "negative":
			return <NegativeBadge className="text-xs">{label}</NegativeBadge>;
		default:
			return <GhostBadge className="text-xs">{label}</GhostBadge>;
	}
}

export function ImpactedAppointmentCard() {
	const {
		appointmentId,
		appointmentNumber,
		speciesGroup,
		petName,
		petCode,
		speciesBreedLabel,
		ownerName,
		formattedPhone,
		isPhoneCopied,
		hasPdpaConsent,
		dateLabel,
		timeRangeLabel,
		appointmentTypeLabel,
		appointmentReason,
		bookingStatusMeta,
		currentVetName,
		impactKind,
		conflictTitle,
		conflictReason,
		canReassignVet,
		replacementVetOptions,
		selectedVetId,
		setSelectedVetId,
		isReassigning,
		handleReassignVet,
		handleOpenReschedule,
		handleOpenOverview,
		handleOpenCancel,
		handleCopyPhone,
	} = useImpactedAppointmentCard();

	const vetSelectId = `impacted-reassign-vet-${appointmentId}`;

	return (
		<Card className="gap-0 rounded-4xl py-0 shadow-sm ring-0 inset-shadow-xs">
			<CardHeader className="gap-3 p-4">
				<div className="flex flex-wrap items-center justify-between gap-2">
					<div className="flex flex-wrap items-center gap-2">
						<Badge variant="outline" className="font-mono text-xs tabular-nums">
							{appointmentNumber}
						</Badge>
						<Badge variant="secondary" className="text-xs tabular-nums">
							{dateLabel} · {timeRangeLabel}
						</Badge>
						{renderStatusBadge(bookingStatusMeta.tone, bookingStatusMeta.label)}
					</div>

					<Button
						type="button"
						variant="ghost"
						size="xs"
						onClick={handleOpenOverview}
					>
						<ExternalLink data-icon="inline-start" aria-hidden="true" />
						<span>ดูรายละเอียด</span>
					</Button>
				</div>

				<div className="flex flex-wrap items-start justify-between gap-3">
					<div className="flex min-w-0 items-start gap-2">
						<AppSpeciesIcon
							code={speciesGroup}
							className="mt-1 size-4 shrink-0 text-primary"
						/>
						<div className="flex min-w-0 flex-col gap-1">
							<CardTitle className="text-base leading-snug font-semibold text-foreground">
								{petName}
								<span className="ml-2 font-mono text-xs font-normal text-muted-foreground">
									({petCode})
								</span>
							</CardTitle>
							<p className="mb-0! text-xs leading-relaxed text-muted-foreground">
								{speciesBreedLabel} · เจ้าของ: {ownerName}
							</p>
						</div>
					</div>

					<div className="flex items-center gap-2">
						<span className="inline-flex items-center gap-1 text-xs font-medium text-foreground tabular-nums">
							<PhoneCall
								className="size-3 text-muted-foreground"
								aria-hidden="true"
							/>
							<span>{formattedPhone}</span>
						</span>
						<Button
							type="button"
							variant="ghost"
							size="xs"
							onClick={handleCopyPhone}
						>
							{isPhoneCopied ? (
								<Check data-icon="inline-start" aria-hidden="true" />
							) : (
								<Copy data-icon="inline-start" aria-hidden="true" />
							)}
							<span>{isPhoneCopied ? "คัดลอกแล้ว" : "คัดลอกเบอร์"}</span>
						</Button>
					</div>
				</div>
			</CardHeader>

			<Separator />

			<CardContent className="flex flex-col gap-4 p-4">
				<Alert
					variant={impactKind === "CLINIC_CLOSURE" ? "destructive" : "default"}
					className="gap-2 bg-warning/10 has-[>svg]:gap-x-4"
				>
					<AlertTriangle className="stroke-warning" aria-hidden="true" />
					<AlertTitle className="text-sm font-semibold text-foreground">
						{conflictTitle}
					</AlertTitle>
					<AlertDescription className="text-sm leading-relaxed text-muted-foreground">
						<span>{conflictReason}</span>
						<span>
							หมอที่นัดเดิม:{" "}
							<strong className="text-foreground">{currentVetName}</strong> ·{" "}
							{appointmentTypeLabel} — {appointmentReason}
						</span>
					</AlertDescription>
				</Alert>

				{!hasPdpaConsent ? (
					<Alert variant="default" className="gap-2 has-[>svg]:gap-x-4">
						<ShieldAlert className="stroke-warning" aria-hidden="true" />
						<AlertTitle className="text-sm font-semibold text-foreground">
							ต้องโทรแจ้งลูกค้าโดยตรง (PDPA ไม่อนุญาตข้อความอัตโนมัติ)
						</AlertTitle>
						<AlertDescription className="text-sm leading-relaxed text-muted-foreground">
							เจ้าของไม่ยินยอมรับแจ้งเตือนดิจิทัลผ่าน LINE OA / SMS / Email
							กรุณาโทรยืนยันกับลูกค้าที่เบอร์{" "}
							<strong className="text-foreground tabular-nums">
								{formattedPhone}
							</strong>{" "}
							ก่อนหรือหลังปรับแผนการนัดหมาย
						</AlertDescription>
					</Alert>
				) : null}

				{canReassignVet ? (
					<div className="flex flex-col gap-2">
						<AppFieldLabel
							htmlFor={vetSelectId}
							className="text-sm font-medium"
						>
							โอนเคสให้สัตวแพทย์ท่านอื่นที่ว่างในช่วงเวลานี้
						</AppFieldLabel>
						<div className="flex flex-col gap-2 sm:flex-row sm:items-center">
							<div className="min-w-0 flex-1">
								<Select
									items={replacementVetOptions}
									value={selectedVetId}
									onValueChange={setSelectedVetId}
								>
									<AppSelectTrigger id={vetSelectId} className="w-full">
										<SelectValue />
									</AppSelectTrigger>
									<AppSelectContent>
										<SelectGroup>
											{replacementVetOptions.map((option) => (
												<SelectItem key={option.value} value={option.value}>
													{option.label}
												</SelectItem>
											))}
										</SelectGroup>
									</AppSelectContent>
								</Select>
							</div>
							<Button
								type="button"
								size="sm"
								disabled={isReassigning || !selectedVetId}
								onClick={handleReassignVet}
							>
								<ArrowRightLeft data-icon="inline-start" aria-hidden="true" />
								<span>{isReassigning ? "กำลังโอนเคส..." : "โอนให้หมอท่านนี้"}</span>
							</Button>
						</div>
					</div>
				) : (
					<p className="mb-0! text-xs leading-relaxed text-muted-foreground">
						{impactKind === "CLINIC_CLOSURE"
							? "คลินิกปิดทำการในช่วงเวลานี้ ไม่สามารถโอนให้หมอท่านอื่นในวันเดียวกันได้ กรุณาเลือกเลื่อนนัดหรือยกเลิกนัด"
							: "ไม่มีสัตวแพทย์ท่านอื่นที่ว่างในช่วงเวลาเดียวกัน กรุณาติดต่อลูกค้าเพื่อเลื่อนวัน/เวลานัด"}
					</p>
				)}

				<div className="flex flex-wrap items-center justify-end gap-2">
					<Button
						type="button"
						variant="outline"
						size="sm"
						onClick={handleOpenReschedule}
					>
						<CalendarClock data-icon="inline-start" aria-hidden="true" />
						<span>เลื่อนนัด</span>
					</Button>
					<Button
						type="button"
						variant="destructive"
						size="sm"
						onClick={handleOpenCancel}
					>
						<Ban data-icon="inline-start" aria-hidden="true" />
						<span>ยกเลิกนัด</span>
					</Button>
				</div>
			</CardContent>
		</Card>
	);
}
