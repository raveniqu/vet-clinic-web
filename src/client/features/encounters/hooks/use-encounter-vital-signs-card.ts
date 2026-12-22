import { useMemo } from "react";
import { useEncounterDetailContext } from "../contexts/encounter-detail.context";
import { useEncounterDetailOverlayContext } from "../contexts/encounter-detail-overlay.context";
import {
	formatEncounterStartedLabel,
	formatMucousMembraneLabel,
} from "../helpers/encounter-detail-labels.helper";
import { formatEncounterClockLabel } from "../helpers/encounter-time.helper";

export interface EncounterVitalSignTimelineItem {
	readonly vitalSignId: number;
	readonly measuredClockLabel: string;
	readonly measuredDateTimeLabel: string;
	readonly recordedByName: string;
	readonly temperatureValueText: string;
	readonly heartRateValueText: string;
	readonly respiratoryRateValueText: string;
	readonly temperatureLabel: string | null;
	readonly heartRateLabel: string | null;
	readonly respiratoryRateLabel: string | null;
	readonly mucousMembraneLabel: string | null;
	readonly crtLabel: string | null;
	readonly dehydrationLabel: string | null;
	readonly bcsLabel: string | null;
	readonly painScoreLabel: string | null;
	readonly extraSummaryText: string | null;
	readonly notes: string | null;
}

export function useEncounterVitalSignsCard() {
	const { merged, permissions } = useEncounterDetailContext();
	const { openRecordVitalSign } = useEncounterDetailOverlayContext();

	const { encounter, vitalSigns } = merged.detail;
	const isTerminal =
		encounter.encounterStatus === "CLOSED" ||
		encounter.encounterStatus === "CANCELLED";
	const canRecordVitalSign =
		permissions.canRecordVitalsAndIntake && !isTerminal;

	const timelineItems = useMemo<readonly EncounterVitalSignTimelineItem[]>(
		() =>
			[...vitalSigns]
				.sort((a, b) => Date.parse(b.measuredAt) - Date.parse(a.measuredAt))
				.map((item) => {
					const mucousMembraneLabel = formatMucousMembraneLabel(
						item.mucousMembrane,
					);
					const crtLabel =
						item.crtSeconds !== null ? `${item.crtSeconds} วินาที` : null;
					const dehydrationLabel =
						item.dehydrationPercent !== null
							? `${item.dehydrationPercent}%`
							: null;
					const bcsLabel = item.bcsScore !== null ? `${item.bcsScore}/9` : null;
					const painScoreLabel =
						item.painScore !== null ? `${item.painScore}/10` : null;

					const extraParts = [
						mucousMembraneLabel ? `เยื่อเมือก: ${mucousMembraneLabel}` : null,
						crtLabel ? `CRT ${crtLabel}` : null,
						dehydrationLabel ? `ขาดน้ำ ${dehydrationLabel}` : null,
						bcsLabel ? `BCS ${bcsLabel}` : null,
						painScoreLabel ? `เจ็บปวด ${painScoreLabel}` : null,
					].filter((part): part is string => part !== null);

					return {
						vitalSignId: item.vitalSignId,
						measuredClockLabel: formatEncounterClockLabel(item.measuredAt),
						measuredDateTimeLabel: formatEncounterStartedLabel(item.measuredAt),
						recordedByName: item.recordedByName ?? "บุคลากรคลินิก",
						temperatureValueText:
							item.temperatureC !== null ? item.temperatureC.toFixed(1) : "—",
						heartRateValueText:
							item.heartRateBpm !== null ? String(item.heartRateBpm) : "—",
						respiratoryRateValueText:
							item.respiratoryRateBpm !== null
								? String(item.respiratoryRateBpm)
								: "—",
						temperatureLabel:
							item.temperatureC !== null
								? `${item.temperatureC.toFixed(1)} °C`
								: null,
						heartRateLabel:
							item.heartRateBpm !== null
								? `${item.heartRateBpm} ครั้ง/นาที`
								: null,
						respiratoryRateLabel:
							item.respiratoryRateBpm !== null
								? `${item.respiratoryRateBpm} ครั้ง/นาที`
								: null,
						mucousMembraneLabel,
						crtLabel,
						dehydrationLabel,
						bcsLabel,
						painScoreLabel,
						extraSummaryText:
							extraParts.length > 0 ? extraParts.join(" · ") : null,
						notes: item.notes,
					};
				}),
		[vitalSigns],
	);

	const latestVitalSign = timelineItems[0] ?? null;
	const hasExtraChecksOnLatest =
		latestVitalSign !== null &&
		(latestVitalSign.mucousMembraneLabel !== null ||
			latestVitalSign.crtLabel !== null ||
			latestVitalSign.dehydrationLabel !== null ||
			latestVitalSign.bcsLabel !== null ||
			latestVitalSign.painScoreLabel !== null ||
			latestVitalSign.notes !== null);

	return {
		isTerminal,
		canRecordVitalSign,
		latestVitalSign,
		hasExtraChecksOnLatest,
		timelineItems,
		openRecordVitalSign,
	};
}
