import { useCallback, useEffect, useMemo, useState } from "react";
import { useAppointmentsOverlaysContext } from "#/client/features/appointments-old/contexts/appointments-overlays.context";
import { useAppointmentsWorkspaceContext } from "#/client/features/appointments-old/contexts/appointments-workspace.context";
import { useRecallItemContext } from "#/client/features/appointments-old/contexts/recall-item.context";
import {
	getFollowUpTypeLabel,
	getVaccineCategoryLabel,
	getVaccinePlanStatusMeta,
} from "#/client/features/appointments-old/models/appointment-transitions.helpers";
import {
	formatPhoneNumber,
	formatThaiShortDate,
} from "#/client/shared/helpers/formatters";

export function useRecallSheet() {
	const { followUps, vaccinePlans } = useAppointmentsWorkspaceContext();
	const { activeOverlay, closeActiveOverlay } =
		useAppointmentsOverlaysContext();

	const isOpen = activeOverlay?.kind === "RECALL";
	const [activeTab, setActiveTab] = useState<"FOLLOW_UPS" | "VACCINE_PLANS">(
		"FOLLOW_UPS",
	);
	const [searchQuery, setSearchQuery] = useState("");
	const [onlyPending, setOnlyPending] = useState(true);

	useEffect(() => {
		if (activeOverlay?.kind === "RECALL") {
			setActiveTab(activeOverlay.initialTab);
			setSearchQuery("");
		}
	}, [activeOverlay]);

	const filteredFollowUps = useMemo(() => {
		const q = searchQuery.trim().toLowerCase();
		return followUps
			.filter((item) => {
				if (onlyPending && item.status !== "PENDING") {
					return false;
				}
				if (!q) return true;
				return [
					item.petName,
					item.petCode,
					item.ownerName,
					item.ownerPhone,
					item.reason,
					item.encounterNumber,
				]
					.join(" ")
					.toLowerCase()
					.includes(q);
			})
			.sort((a, b) => a.recommendedDate.localeCompare(b.recommendedDate));
	}, [followUps, onlyPending, searchQuery]);

	const filteredVaccinePlans = useMemo(() => {
		const q = searchQuery.trim().toLowerCase();
		return vaccinePlans
			.filter((item) => {
				if (
					onlyPending &&
					item.planStatus !== "DUE" &&
					item.planStatus !== "OVERDUE" &&
					item.planStatus !== "PLANNED"
				) {
					return false;
				}
				if (!q) return true;
				return [
					item.petName,
					item.petCode,
					item.ownerName,
					item.ownerPhone,
					item.itemName,
					item.targetDiseases,
				]
					.join(" ")
					.toLowerCase()
					.includes(q);
			})
			.sort((a, b) => a.plannedDueDate.localeCompare(b.plannedDueDate));
	}, [onlyPending, searchQuery, vaccinePlans]);

	const pendingFollowUpCount = useMemo(
		() => followUps.filter((item) => item.status === "PENDING").length,
		[followUps],
	);
	const dueVaccineCount = useMemo(
		() =>
			vaccinePlans.filter(
				(item) =>
					(item.planStatus === "DUE" ||
						item.planStatus === "OVERDUE" ||
						item.planStatus === "PLANNED") &&
					item.linkedAppointmentId === null,
			).length,
		[vaccinePlans],
	);

	const handleTabChange = useCallback((val: string) => {
		if (val === "FOLLOW_UPS" || val === "VACCINE_PLANS") {
			setActiveTab(val);
		}
	}, []);

	return {
		isOpen,
		closeSheet: closeActiveOverlay,
		activeTab,
		handleTabChange,
		searchQuery,
		setSearchQuery,
		onlyPending,
		setOnlyPending,
		filteredFollowUps,
		filteredVaccinePlans,
		pendingFollowUpCount,
		dueVaccineCount,
	};
}

export function useRecallItemCard() {
	const itemUnion = useRecallItemContext();
	const {
		getVetShortName,
		recordFollowUpContact,
		cancelFollowUp,
		skipVaccinePlan,
	} = useAppointmentsWorkspaceContext();
	const { openBookFromFollowUp, openBookFromVaccinePlan, openDetailSheet } =
		useAppointmentsOverlaysContext();

	const [actionMode, setActionMode] = useState<
		null | "CONTACT_LOG" | "CANCEL_FOLLOW_UP" | "SKIP_VACCINE"
	>(null);
	const [noteInput, setNoteInput] = useState("");

	const isFollowUp = itemUnion.kind === "FOLLOW_UP";
	const followUp = isFollowUp ? itemUnion.item : null;
	const vaccinePlan = !isFollowUp ? itemUnion.item : null;

	const linkedAppointmentId = followUp
		? followUp.linkedAppointmentId
		: (vaccinePlan?.linkedAppointmentId ?? null);
	const linkedAppointmentNumber = followUp
		? followUp.linkedAppointmentNumber
		: (vaccinePlan?.linkedAppointmentNumber ?? null);

	const isDeceasedOrUnavailable = followUp
		? followUp.petStatus === "DECEASED" ||
			followUp.petStatus === "LOST" ||
			followUp.petStatus === "TRANSFERRED"
		: vaccinePlan
			? vaccinePlan.petStatus === "DECEASED" ||
				vaccinePlan.petStatus === "LOST" ||
				vaccinePlan.petStatus === "TRANSFERRED"
			: false;

	const canBook = followUp
		? followUp.status === "PENDING" && !isDeceasedOrUnavailable
		: vaccinePlan
			? (vaccinePlan.planStatus === "DUE" ||
					vaccinePlan.planStatus === "OVERDUE" ||
					vaccinePlan.planStatus === "PLANNED") &&
				vaccinePlan.linkedAppointmentId === null &&
				!isDeceasedOrUnavailable
			: false;

	const submitAction = useCallback(() => {
		const trimmed = noteInput.trim();
		if (!trimmed) return;
		if (actionMode === "CONTACT_LOG" && followUp) {
			recordFollowUpContact(followUp.followUpId, trimmed);
		} else if (actionMode === "CANCEL_FOLLOW_UP" && followUp) {
			cancelFollowUp(followUp.followUpId, trimmed);
		} else if (actionMode === "SKIP_VACCINE" && vaccinePlan) {
			skipVaccinePlan(vaccinePlan.vaccinationPlanId, trimmed);
		}
		setActionMode(null);
		setNoteInput("");
	}, [
		actionMode,
		cancelFollowUp,
		followUp,
		noteInput,
		recordFollowUpContact,
		skipVaccinePlan,
		vaccinePlan,
	]);

	return {
		isFollowUp,
		followUp,
		vaccinePlan,
		followUpTypeLabel: followUp
			? getFollowUpTypeLabel(followUp.followUpType)
			: "",
		vaccineCategoryLabel: vaccinePlan
			? getVaccineCategoryLabel(vaccinePlan.category)
			: "",
		vaccineStatusMeta: vaccinePlan
			? getVaccinePlanStatusMeta(vaccinePlan.planStatus)
			: null,
		recommendedDateLabel: followUp
			? formatThaiShortDate(followUp.recommendedDate)
			: vaccinePlan
				? formatThaiShortDate(vaccinePlan.plannedDueDate)
				: "",
		formattedPhone: followUp
			? formatPhoneNumber(followUp.ownerPhone)
			: vaccinePlan
				? formatPhoneNumber(vaccinePlan.ownerPhone)
				: "",
		vetShortName: followUp?.veterinarianId
			? getVetShortName(followUp.veterinarianId)
			: null,
		linkedAppointmentId,
		linkedAppointmentNumber,
		isDeceasedOrUnavailable,
		canBook,
		actionMode,
		setActionMode,
		noteInput,
		setNoteInput,
		submitAction,
		handleBook: () => {
			if (followUp) {
				openBookFromFollowUp(followUp);
			} else if (vaccinePlan) {
				openBookFromVaccinePlan(vaccinePlan);
			}
		},
		handleOpenLinkedAppointment: () => {
			if (linkedAppointmentId) {
				openDetailSheet(linkedAppointmentId);
			}
		},
	};
}
