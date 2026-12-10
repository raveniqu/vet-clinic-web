import { useNavigate } from "@tanstack/react-router";
import { useCallback, useMemo } from "react";
import { useQueueDetailContext } from "#/client/features/appointments-old/contexts/queue-detail.context";
import {
	getEntryTypeLabel,
	getPetSexLabel,
	getPriorityLabel,
	getQueueStatusLabel,
	getReproductiveStatusLabel,
	getTemperamentMeta,
} from "#/client/features/appointments-old/models/queue.helpers";
import { formatPhoneNumber } from "#/client/shared/helpers/formatters";
import { useClipboardCopy } from "#/client/shared/hooks/use-clipboard-copy";

export function useQueueDetailHeader() {
	const navigate = useNavigate();
	const { entry, mode, isTerminalStatus } = useQueueDetailContext();
	const { copyValue, isCopied } = useClipboardCopy<"phone">();

	const petIdentity = useMemo(() => {
		if (!entry) return null;
		const demo = entry.petDemographics;
		const temperament = demo ? getTemperamentMeta(demo.temperament) : null;
		const demographicsParts: string[] = [entry.speciesName, entry.breedName];
		if (demo) {
			demographicsParts.push(
				`${getPetSexLabel(demo.sex)} (${getReproductiveStatusLabel(demo.reproductiveStatus)})`,
			);
			demographicsParts.push(demo.ageLabel);
		}

		return {
			petName: entry.petName,
			speciesGroup: entry.speciesGroup,
			demographicsSummary: demographicsParts.join(" · "),
			petCode: entry.petCode,
			hasKnownPetProfile: true,
			isPendingProfileCompletion:
				entry.registrationCompleteness === "EMERGENCY_MINIMAL",
			temperament,
		};
	}, [entry]);

	const handleCopyPhone = useCallback(() => {
		if (!entry || entry.ownerContact === "—") return;
		void copyValue("phone", entry.ownerContact);
	}, [copyValue, entry]);

	const handleOpenPetProfile = useCallback(() => {
		if (!entry) return;
		void navigate({
			to: "/pets/$petId",
			params: { petId: String(entry.petId) },
		});
	}, [entry, navigate]);

	return {
		hasEntry: entry !== null,
		queueNumber: entry?.queueNumber ?? "รายละเอียดคิว",
		queueStatus: entry?.queueStatus ?? null,
		statusLabel: entry ? getQueueStatusLabel(entry.queueStatus) : "",
		priorityLevel: entry?.priorityLevel ?? "NORMAL",
		priorityLabel: entry ? getPriorityLabel(entry.priorityLevel) : "",
		entryType: entry?.entryType ?? null,
		entryTypeLabel: entry ? getEntryTypeLabel(entry.entryType) : "",
		isEditMode: mode === "EDIT" && !isTerminalStatus,
		ownerName: entry?.ownerName ?? "",
		ownerCode: entry?.ownerCode ?? null,
		hasValidPhone: Boolean(entry?.ownerContact && entry.ownerContact !== "—"),
		formattedPhone: entry
			? entry.ownerContact === "—"
				? "ไม่ได้ระบุเบอร์ติดต่อ"
				: formatPhoneNumber(entry.ownerContact)
			: "",
		isPhoneCopied: isCopied("phone"),
		petIdentity,
		handleCopyPhone,
		handleOpenPetProfile,
	};
}
