import { cn } from "cn";
import { Ban, Check, Copy, Link2, Stethoscope, UserX } from "lucide-react";
import { useDetailOverviewTab } from "#/client/features/appointments-old/hooks/use-detail-overview-tab";
import { WarningBadge } from "#/client/shared/components/app-badge";
import { AppSpeciesIcon } from "#/client/shared/components/app-species-icon";
import {
	Alert,
	AlertDescription,
	AlertTitle,
} from "#/client/shared/shadcn/components/ui/alert";
import { Badge } from "#/client/shared/shadcn/components/ui/badge";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import {
	Item,
	ItemContent,
	ItemDescription,
	ItemMedia,
	ItemTitle,
} from "#/client/shared/shadcn/components/ui/item";

export function DetailOverviewTab() {
	const {
		appointment,
		typeLabel,
		typeMeta,
		vetDisplayName,
		formattedPhone,
		isPhoneCopied,
		handleCopyOwnerPhone,
		temperamentCaution,
		cancellationTypeLabel,
		openLinkedAppointment,
	} = useDetailOverviewTab();

	if (!appointment) return null;

	return (
		<div className="flex flex-col gap-4">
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
					<ItemTitle className="line-clamp-none flex flex-wrap items-center gap-2 text-sm font-semibold">
						<span>{appointment.petName}</span>
						<Badge variant="outline" className="font-mono text-xs">
							{appointment.petCode}
						</Badge>
						{temperamentCaution ? (
							<WarningBadge>{temperamentCaution}</WarningBadge>
						) : null}
					</ItemTitle>
					<ItemDescription className="line-clamp-none flex flex-col gap-1 text-sm leading-relaxed">
						<span>
							{appointment.speciesName} · {appointment.breedName} · อายุ{" "}
							{appointment.petAgeLabel}
						</span>
						<span className="flex flex-wrap items-center gap-2">
							<span>
								เจ้าของ: {appointment.ownerName} (
								<span className="font-mono tabular-nums">{formattedPhone}</span>
								)
							</span>
							{appointment.ownerPhone ? (
								<Button
									type="button"
									variant="ghost"
									size="xs"
									onClick={handleCopyOwnerPhone}
									aria-label="คัดลอกเบอร์โทรเจ้าของ"
								>
									{isPhoneCopied ? (
										<Check data-icon="inline-start" aria-hidden="true" />
									) : (
										<Copy data-icon="inline-start" aria-hidden="true" />
									)}
									<span>{isPhoneCopied ? "คัดลอกแล้ว" : "คัดลอก"}</span>
								</Button>
							) : null}
						</span>
					</ItemDescription>
				</ItemContent>
			</Item>

			<Item variant="muted" className="gap-4 p-4">
				<ItemContent className="gap-2">
					<ItemTitle className="line-clamp-none flex flex-wrap items-center gap-2 text-sm font-semibold">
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
					<ItemDescription className="line-clamp-none flex flex-col gap-2 text-sm leading-relaxed">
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
		</div>
	);
}
