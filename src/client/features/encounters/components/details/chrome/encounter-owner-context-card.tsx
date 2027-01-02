import { Link } from "@tanstack/react-router";
import {
	CalendarClock,
	Check,
	Copy,
	ExternalLink,
	Phone,
	UserRound,
} from "lucide-react";
import { useEncounterOwnerContextCard } from "#/client/features/encounters/hooks/use-encounter-owner-context-card";
import {
	GhostBadge,
	InfoBadge,
	WarningBadge,
} from "#/client/shared/components/app-badge";
import { AppButtonLink } from "#/client/shared/components/app-link";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import {
	Item,
	ItemContent,
	ItemDescription,
	ItemMedia,
	ItemTitle,
} from "#/client/shared/shadcn/components/ui/item";

export function EncounterOwnerContextCard() {
	const {
		encounter,
		formattedPhone,
		hasPhone,
		canNavigateOwnerProfile,
		hasIncompleteEmergencyProfile,
		linkedAppointment,
		appointmentTimeLabel,
		isPhoneCopied,
		copyOwnerPhone,
	} = useEncounterOwnerContextCard();

	return (
		<Item variant="muted" className="items-start gap-3 p-4">
			<ItemMedia variant="icon">
				<UserRound className="size-4" aria-hidden="true" />
			</ItemMedia>

			<ItemContent className="min-w-0 gap-2">
				<ItemTitle className="flex flex-wrap items-center gap-2 p-px text-sm">
					{canNavigateOwnerProfile ? (
						<Link
							to="/owners/$ownerId"
							params={{ ownerId: String(encounter.ownerId) }}
							className="inline-flex items-center gap-1 font-semibold text-foreground hover:underline"
						>
							<span>{encounter.ownerName}</span>
							<ExternalLink
								className="size-3 text-muted-foreground"
								aria-hidden="true"
							/>
						</Link>
					) : (
						<span className="font-semibold text-foreground">
							{encounter.ownerName}
						</span>
					)}

					<GhostBadge className="font-mono tabular-nums">
						{encounter.ownerCode}
					</GhostBadge>

					{encounter.ownerIsJuristic ? <InfoBadge>นิติบุคคล</InfoBadge> : null}
				</ItemTitle>

				<ItemDescription className="line-clamp-none flex flex-wrap items-center gap-2 text-sm">
					<span className="inline-flex items-center gap-1 text-foreground tabular-nums">
						<Phone
							className="size-4 text-muted-foreground"
							aria-hidden="true"
						/>
						<span>{formattedPhone}</span>
					</span>

					{hasPhone ? (
						<Button
							type="button"
							size="icon-xs"
							variant="ghost"
							aria-label="คัดลอกเบอร์โทรศัพท์เจ้าของสัตว์"
							onClick={copyOwnerPhone}
						>
							{isPhoneCopied ? (
								<Check className="size-3 text-emerald-600" aria-hidden="true" />
							) : (
								<Copy className="size-3" aria-hidden="true" />
							)}
						</Button>
					) : null}
				</ItemDescription>

				<div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
					<CalendarClock className="size-4 shrink-0" aria-hidden="true" />
					{linkedAppointment ? (
						<span className="tabular-nums">
							นัดหมาย {appointmentTimeLabel} (
							{linkedAppointment.appointmentNumber})
						</span>
					) : encounter.appointmentNumber ? (
						<span className="tabular-nums">
							นัดหมาย {encounter.appointmentNumber}
						</span>
					) : (
						<span>เปิดเคสฉุกเฉินตรง (ไม่มีใบนัดหมาย)</span>
					)}

					{hasIncompleteEmergencyProfile ? (
						<>
							<WarningBadge>โปรไฟล์ฉุกเฉินยังไม่ครบ</WarningBadge>
							{canNavigateOwnerProfile ? (
								<AppButtonLink
									to="/owners/$ownerId"
									params={{ ownerId: String(encounter.ownerId) }}
									size="xs"
									variant="outline"
								>
									<span>เติมข้อมูลเจ้าของ</span>
								</AppButtonLink>
							) : null}
						</>
					) : null}
				</div>
			</ItemContent>
		</Item>
	);
}
