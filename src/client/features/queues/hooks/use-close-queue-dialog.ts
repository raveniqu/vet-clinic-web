import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo } from "react";
import { z } from "zod";
import { useCloseEncounterMutation } from "#/client/caches/encounters/mutates/close-encounter.mutate";
import { getEncounterByIdQuery } from "#/client/caches/encounters/queries/get-encounter-by-id.query";
import { useQueueOverlayContext } from "#/client/features/queues/contexts/queue-overlay.context";
import { useAppForm } from "#/client/shared/components/app-form";
import { buildEncounterCloseReadinessView } from "#/client/shared/helpers/encounter-close-readiness.helper";
import { useOpenQueueOpd } from "./use-open-queue-opd";
import { useQueueActions, useQueueBoardData } from "./use-queues";

const closeQueueFormSchema = z.object({
	dischargeInstructions: z
		.string()
		.max(2000, "คำแนะนำการดูแลเมื่อกลับบ้านต้องไม่เกิน 2,000 ตัวอักษร"),
});

export function useCloseQueueDialog() {
	const navigate = useNavigate();
	const { closeQueueTargetId, closeCloseQueueDialog } =
		useQueueOverlayContext();
	const { queueEntriesById } = useQueueBoardData();
	const { transitionQueueStatus, isTransitioningStatus } = useQueueActions();
	const { openOpd, isOpeningOpd } = useOpenQueueOpd();
	const closeEncounterMutation = useCloseEncounterMutation();

	const targetEntry =
		closeQueueTargetId !== null
			? (queueEntriesById.get(closeQueueTargetId) ?? null)
			: null;
	const linkedEncounterId = targetEntry?.linkedEncounter?.encounterId ?? null;
	const open = closeQueueTargetId !== null && targetEntry !== null;

	const encounterDetailQuery = useQuery({
		...getEncounterByIdQuery(linkedEncounterId ?? 0),
		enabled: open && linkedEncounterId !== null,
		staleTime: 0,
	});

	const isPending =
		closeEncounterMutation.isPending || isTransitioningStatus || isOpeningOpd;

	const form = useAppForm({
		defaultValues: {
			dischargeInstructions: "",
		},
		validators: {
			onSubmit: closeQueueFormSchema,
		},
		onSubmit: async ({ value }) => {
			if (!targetEntry || isPending) return;

			if (linkedEncounterId !== null) {
				await closeEncounterMutation.mutateAsync({
					encounterId: linkedEncounterId,
					dischargeInstructions: value.dischargeInstructions.trim() || null,
				});
			} else {
				await transitionQueueStatus({
					queueEntryId: targetEntry.queueEntryId,
					targetStatus: "COMPLETED",
				});
			}

			closeCloseQueueDialog();
		},
	});

	const encounterDetail = encounterDetailQuery.data ?? null;

	useEffect(() => {
		if (!open) {
			form.reset({ dischargeInstructions: "" });
			return;
		}
		if (encounterDetail) {
			form.reset({
				dischargeInstructions: encounterDetail.dischargeInstructions ?? "",
			});
		}
	}, [encounterDetail, form, open]);

	const readinessView = useMemo(() => {
		if (!encounterDetail) return null;
		return buildEncounterCloseReadinessView(encounterDetail.closeReadiness);
	}, [encounterDetail]);

	const isBlockedBySurgery = Boolean(
		readinessView?.activeSurgeryBlockerWarning,
	);
	const isCheckingEncounter =
		linkedEncounterId !== null && encounterDetailQuery.isPending;
	const isEncounterError =
		linkedEncounterId !== null && encounterDetailQuery.isError;

	const handleOpenChange = useCallback(
		(nextOpen: boolean) => {
			if (!nextOpen && isPending) return;
			if (!nextOpen) {
				closeCloseQueueDialog();
			}
		},
		[closeCloseQueueDialog, isPending],
	);

	const handleGoToEncounter = useCallback(() => {
		if (linkedEncounterId === null || isPending) return;
		closeCloseQueueDialog();
		void navigate({
			to: "/encounters/$encounterId",
			params: { encounterId: String(linkedEncounterId) },
		});
	}, [closeCloseQueueDialog, isPending, linkedEncounterId, navigate]);

	const handleOpenOpdFirst = useCallback(() => {
		if (!targetEntry || isPending) return;
		closeCloseQueueDialog();
		void openOpd(targetEntry);
	}, [closeCloseQueueDialog, isPending, openOpd, targetEntry]);

	const handleRetryEncounterCheck = useCallback(() => {
		void encounterDetailQuery.refetch();
	}, [encounterDetailQuery]);

	return {
		open,
		targetEntry,
		hasLinkedEncounter: linkedEncounterId !== null,
		encounterNumber: targetEntry?.linkedEncounter?.encounterNumber ?? null,
		form,
		isCheckingEncounter,
		isEncounterError,
		readinessView,
		isBlockedBySurgery,
		isPending,
		handleOpenChange,
		closeCloseQueueDialog,
		handleGoToEncounter,
		handleOpenOpdFirst,
		handleRetryEncounterCheck,
	};
}
