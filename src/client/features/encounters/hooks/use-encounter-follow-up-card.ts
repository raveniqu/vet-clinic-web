import { useMemo } from "react";
import { useEncounterDetailContext } from "#/client/features/encounters/contexts/encounter-detail.context";
import { useEncounterFollowUpItemContext } from "#/client/features/encounters/contexts/encounter-follow-up-item.context";
import { useEncounterTabDocumentsContext } from "#/client/features/encounters/contexts/encounter-tab-documents.context";
import {
	canCompleteEncounterFollowUpItem,
	computeFollowUpDueBadgeMeta,
	FOLLOW_UP_STATUS_META,
	FOLLOW_UP_TYPE_META,
} from "#/client/features/encounters/helpers/encounter-tab-documents.helper";
import { formatEncounterStartedLabel } from "#/client/features/encounters/helpers/encounter-time.helper";
import { formatThaiShortDate } from "#/client/shared/helpers/formatters";
import { getTodayBangkokIsoDate } from "#/shared/helpers/bangkok-date.helper";

export function useEncounterFollowUpCard() {
	const { followUp } = useEncounterFollowUpItemContext();
	const { merged } = useEncounterDetailContext();
	const { capabilities, openCompleteFollowUpDialog, openCancelFollowUpDialog } =
		useEncounterTabDocumentsContext();

	const view = useMemo(() => {
		const todayIso = getTodayBangkokIsoDate();
		const typeMeta = FOLLOW_UP_TYPE_META[followUp.followUpType];
		const statusMeta = FOLLOW_UP_STATUS_META[followUp.status];
		const dueBadge = computeFollowUpDueBadgeMeta(
			followUp.recommendedDate,
			followUp.status,
			todayIso,
		);
		const recommendedDateLabel = formatThaiShortDate(
			followUp.recommendedDate,
			followUp.recommendedDate,
		);
		const createdAtLabel = formatEncounterStartedLabel(followUp.createdAt);

		const vetName =
			merged.detail.availableVets.find(
				(v) => v.veterinarianId === followUp.veterinarianId,
			)?.fullName ?? followUp.createdByName;

		const canBookInAppointments =
			capabilities.canBookFollowUp && followUp.status === "PENDING";
		const canOpenLinkedAppointment =
			followUp.status === "SCHEDULED" && followUp.linkedAppointmentId !== null;
		const canComplete = canCompleteEncounterFollowUpItem(
			followUp,
			capabilities,
		);
		const canCancel =
			capabilities.canManageFollowUps &&
			(followUp.status === "PENDING" || followUp.status === "SCHEDULED");

		const bookingSearchDate =
			followUp.recommendedDate.localeCompare(todayIso) >= 0
				? followUp.recommendedDate
				: todayIso;

		return {
			followUp,
			typeMeta,
			statusMeta,
			dueBadge,
			recommendedDateLabel,
			createdAtLabel,
			vetName,
			canBookInAppointments,
			canOpenLinkedAppointment,
			canComplete,
			canCancel,
			appointmentBookSearch: {
				mode: "appointment" as const,
				date: bookingSearchDate,
				followUpId: followUp.followUpId,
			},
			appointmentViewSearch: {
				mode: "appointment" as const,
				date: followUp.recommendedDate,
			},
		};
	}, [capabilities, followUp, merged.detail.availableVets]);

	return {
		...view,
		openCompleteDialog: () => openCompleteFollowUpDialog(followUp),
		openCancelDialog: () => openCancelFollowUpDialog(followUp),
	};
}
