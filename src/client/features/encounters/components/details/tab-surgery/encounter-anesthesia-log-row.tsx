import { Trash2 } from "lucide-react";
import { SURGERY_TONE_BADGE_MAP } from "#/client/features/encounters/helpers/encounter-tab-surgery.helper";
import { useEncounterAnesthesiaLogRow } from "#/client/features/encounters/hooks/use-encounter-anesthesia-log-row";
import { BUTTON_TRANSLUCENT_DESTRUCTIVE_HOVER } from "#/client/shared/components/app-link";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import {
	TableCell,
	TableRow,
} from "#/client/shared/shadcn/components/ui/table";

export function EncounterAnesthesiaLogRow() {
	const {
		log,
		phaseMeta,
		recordedClockLabel,
		canDelete,
		isDeleting,
		removeLog,
	} = useEncounterAnesthesiaLogRow();

	const PhaseBadge = SURGERY_TONE_BADGE_MAP[phaseMeta.tone];

	return (
		<TableRow>
			<TableCell className="text-sm font-medium text-foreground tabular-nums">
				{recordedClockLabel}
			</TableCell>
			<TableCell>
				<PhaseBadge>{phaseMeta.label}</PhaseBadge>
			</TableCell>
			<TableCell className="text-sm font-semibold text-foreground tabular-nums">
				{log.heartRateBpm !== null ? log.heartRateBpm : "—"}
			</TableCell>
			<TableCell className="text-sm font-semibold text-foreground tabular-nums">
				{log.respiratoryRateBpm !== null ? log.respiratoryRateBpm : "—"}
			</TableCell>
			<TableCell className="text-sm font-semibold text-foreground tabular-nums">
				{log.spo2Percent !== null ? `${log.spo2Percent}%` : "—"}
			</TableCell>
			<TableCell className="text-sm font-semibold text-foreground tabular-nums">
				{log.temperatureC !== null ? log.temperatureC.toFixed(1) : "—"}
			</TableCell>
			<TableCell className="text-xs leading-relaxed text-muted-foreground">
				<span className="font-medium text-foreground">
					{log.recordedByName}
				</span>
				{log.notes ? ` · ${log.notes}` : ""}
			</TableCell>
			<TableCell className="text-right">
				{canDelete ? (
					<Button
						type="button"
						size="icon-xs"
						variant="ghost"
						className={BUTTON_TRANSLUCENT_DESTRUCTIVE_HOVER}
						disabled={isDeleting}
						aria-label={`ลบแถวเฝ้าระวังเวลา ${recordedClockLabel}`}
						onClick={removeLog}
					>
						<Trash2 aria-hidden="true" />
					</Button>
				) : (
					<span className="text-xs text-muted-foreground">—</span>
				)}
			</TableCell>
		</TableRow>
	);
}
