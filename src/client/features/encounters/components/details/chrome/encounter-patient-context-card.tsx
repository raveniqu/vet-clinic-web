import { Link } from "@tanstack/react-router";
import { Check, Copy, ExternalLink, Scale, ShieldAlert } from "lucide-react";
import { useEncounterPatientContextCard } from "#/client/features/encounters/hooks/use-encounter-patient-context-card";
import {
	GhostBadge,
	InfoBadge,
	NegativeBadge,
	WarningBadge,
} from "#/client/shared/components/app-badge";
import { AppSpeciesIcon } from "#/client/shared/components/app-species-icon";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import {
	Item,
	ItemContent,
	ItemDescription,
	ItemMedia,
	ItemTitle,
} from "#/client/shared/shadcn/components/ui/item";

export function EncounterPatientContextCard() {
	const {
		encounter,
		specsSummary,
		weightText,
		weightDelta,
		temperamentMeta,
		petStatusShortLabel,
		isDeceased,
		isLost,
		canNavigatePetProfile,
		isPetCodeCopied,
		copyPetCode,
	} = useEncounterPatientContextCard();

	return (
		<Item variant="muted" className="items-start gap-3 p-4">
			<ItemMedia variant="icon">
				<AppSpeciesIcon code={encounter.speciesGroup} className="size-4" />
			</ItemMedia>

			<ItemContent className="min-w-0 gap-2">
				<ItemTitle className="flex flex-wrap items-center gap-2 p-px text-sm">
					{canNavigatePetProfile ? (
						<Link
							to="/pets/$petId"
							params={{ petId: String(encounter.petId) }}
							className="inline-flex items-center gap-1 font-semibold text-foreground hover:underline"
						>
							<span>{encounter.petName}</span>
							<ExternalLink
								className="size-3 text-muted-foreground"
								aria-hidden="true"
							/>
						</Link>
					) : (
						<span className="font-semibold text-foreground">
							{encounter.petName}
						</span>
					)}

					<GhostBadge className="font-mono tabular-nums">
						{encounter.petCode}
					</GhostBadge>

					<Button
						type="button"
						size="icon-xs"
						variant="ghost"
						aria-label="คัดลอกรหัสสัตว์เลี้ยง"
						onClick={copyPetCode}
					>
						{isPetCodeCopied ? (
							<Check className="size-3 text-emerald-600" aria-hidden="true" />
						) : (
							<Copy className="size-3" aria-hidden="true" />
						)}
					</Button>

					{isDeceased || isLost ? (
						<NegativeBadge>{petStatusShortLabel}</NegativeBadge>
					) : null}

					{temperamentMeta.requiresCaution ? (
						temperamentMeta.tone === "negative" ? (
							<NegativeBadge>
								<ShieldAlert className="size-3" aria-hidden="true" />
								<span>{temperamentMeta.label}</span>
							</NegativeBadge>
						) : (
							<WarningBadge>{temperamentMeta.label}</WarningBadge>
						)
					) : null}
				</ItemTitle>

				<ItemDescription className="line-clamp-none text-sm leading-relaxed">
					{specsSummary}
				</ItemDescription>

				<div className="flex flex-wrap items-center gap-2">
					<span className="inline-flex items-center gap-1 text-sm font-medium text-foreground tabular-nums">
						<Scale
							className="size-4 text-muted-foreground"
							aria-hidden="true"
						/>
						<span>{weightText}</span>
					</span>

					{weightDelta ? (
						weightDelta.tone === "warning" ? (
							<WarningBadge className="tabular-nums">
								เทียบครั้งก่อน {weightDelta.text}
							</WarningBadge>
						) : weightDelta.tone === "info" ? (
							<InfoBadge className="tabular-nums">
								เทียบครั้งก่อน {weightDelta.text}
							</InfoBadge>
						) : (
							<GhostBadge className="tabular-nums">
								เทียบครั้งก่อน {weightDelta.text}
							</GhostBadge>
						)
					) : null}
				</div>
			</ItemContent>
		</Item>
	);
}
