import type { ChangeEvent, FormEvent } from "react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useUpdateServicePriceMutation } from "#/client/caches/core/mutates/update-service-price.mutate";
import { useUpdateServicePriceStatusMutation } from "#/client/caches/core/mutates/update-service-price-status.mutate";
import {
	formatDateToIsoDate,
	parseIsoDateToUtcNoon,
} from "#/client/shared/helpers/bangkok-time.helper";
import { formatThaiShortDate } from "#/client/shared/helpers/formatters";
import { getUserFriendlyErrorMessage } from "#/client/shared/helpers/rpc-error";
import type { ServicePriceEditableStatusDto } from "#/shared/schemas/core/core-enums.schema";
import { updateServicePriceInputSchema } from "#/shared/schemas/core/core-inputs.schema";
import { useClinicServicesDataContext } from "../contexts/clinic-services-data.context";
import {
	useClinicServicesDialogsActionsContext,
	useClinicServicesDialogsStateContext,
} from "../contexts/clinic-services-dialogs.context";
import {
	buildBangkokEndIsoFromDate,
	buildBangkokStartIsoFromDate,
	extractBangkokIsoDate,
	sanitizeDecimalInput,
} from "../helpers/clinic-services.helper";
import { detectActivePriceOverlapPreview } from "../helpers/clinic-services-price.helper";
import { CLINIC_SERVICE_PRICE_EDIT_FORM_ID } from "../models/clinic-services.model";

const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const MONEY_DECIMAL_PATTERN = /^\d+(\.\d{1,2})?$/;

export function useClinicServicesPriceEditDialog() {
	const { catalogsById, pricesById, pricesByCatalogId } =
		useClinicServicesDataContext();
	const { editingPriceId } = useClinicServicesDialogsStateContext();
	const { closeEditPriceDialog, openActivatePrompt } =
		useClinicServicesDialogsActionsContext();
	const updatePriceMutation = useUpdateServicePriceMutation();
	const updatePriceStatusMutation = useUpdateServicePriceStatusMutation();
	const isMutationPending =
		updatePriceMutation.isPending || updatePriceStatusMutation.isPending;

	const editingPrice =
		editingPriceId !== null ? (pricesById.get(editingPriceId) ?? null) : null;

	const targetService =
		editingPrice !== null
			? (catalogsById.get(editingPrice.serviceCatalogId) ?? null)
			: null;

	const catalogPrices = useMemo(
		() =>
			editingPrice !== null
				? (pricesByCatalogId.get(editingPrice.serviceCatalogId) ?? [])
				: [],
		[editingPrice, pricesByCatalogId],
	);

	const isOpen = editingPrice !== null && editingPrice.status === "DRAFT";

	const [unitPrice, setUnitPrice] = useState("");
	const [effectiveFromDate, setEffectiveFromDate] = useState("");
	const [hasEffectiveEnd, setHasEffectiveEnd] = useState(false);
	const [effectiveToDate, setEffectiveToDate] = useState("");
	const [priceReason, setPriceReason] = useState("");
	const [isFromPopoverOpen, setIsFromPopoverOpen] = useState(false);
	const [isToPopoverOpen, setIsToPopoverOpen] = useState(false);
	const [errorMessage, setErrorMessage] = useState<string | null>(null);
	const [pendingTargetStatus, setPendingTargetStatus] =
		useState<ServicePriceEditableStatusDto | null>(null);

	const syncedPriceIdRef = useRef<number | null>(null);
	useEffect(() => {
		if (!isOpen || !editingPrice) {
			syncedPriceIdRef.current = null;
			return;
		}
		if (syncedPriceIdRef.current === editingPrice.servicePriceId) return;
		syncedPriceIdRef.current = editingPrice.servicePriceId;
		setUnitPrice(String(editingPrice.unitPrice));
		setEffectiveFromDate(extractBangkokIsoDate(editingPrice.effectiveFrom));
		setHasEffectiveEnd(editingPrice.effectiveTo !== null);
		setEffectiveToDate(extractBangkokIsoDate(editingPrice.effectiveTo));
		setPriceReason(editingPrice.priceReason ?? "");
		setIsFromPopoverOpen(false);
		setIsToPopoverOpen(false);
		setErrorMessage(null);
		setPendingTargetStatus(null);
	}, [editingPrice, isOpen]);

	const selectedFromDateObj = useMemo(
		() =>
			ISO_DATE_PATTERN.test(effectiveFromDate)
				? parseIsoDateToUtcNoon(effectiveFromDate)
				: undefined,
		[effectiveFromDate],
	);

	const formattedFromDateLabel = useMemo(
		() =>
			ISO_DATE_PATTERN.test(effectiveFromDate)
				? formatThaiShortDate(effectiveFromDate, "")
				: "",
		[effectiveFromDate],
	);

	const selectedToDateObj = useMemo(
		() =>
			ISO_DATE_PATTERN.test(effectiveToDate)
				? parseIsoDateToUtcNoon(effectiveToDate)
				: undefined,
		[effectiveToDate],
	);

	const formattedToDateLabel = useMemo(
		() =>
			ISO_DATE_PATTERN.test(effectiveToDate)
				? formatThaiShortDate(effectiveToDate, "")
				: "",
		[effectiveToDate],
	);

	const overlapPreview = useMemo(() => {
		if (
			!isOpen ||
			!editingPrice ||
			!ISO_DATE_PATTERN.test(effectiveFromDate.trim())
		) {
			return { kind: "none" as const };
		}
		if (hasEffectiveEnd && !ISO_DATE_PATTERN.test(effectiveToDate.trim())) {
			return { kind: "none" as const };
		}
		return detectActivePriceOverlapPreview({
			serviceCatalogId: editingPrice.serviceCatalogId,
			prices: catalogPrices,
			newEffectiveFromIso: buildBangkokStartIsoFromDate(effectiveFromDate),
			newEffectiveToIso: hasEffectiveEnd
				? buildBangkokEndIsoFromDate(effectiveToDate)
				: null,
			newStatus: "ACTIVE",
			excludePriceId: editingPrice.servicePriceId,
		});
	}, [
		catalogPrices,
		editingPrice,
		effectiveFromDate,
		effectiveToDate,
		hasEffectiveEnd,
		isOpen,
	]);

	const handleUnitPriceChange = useCallback(
		(event: ChangeEvent<HTMLInputElement>) => {
			setUnitPrice(sanitizeDecimalInput(event.target.value));
			setErrorMessage(null);
		},
		[],
	);

	const handleEffectiveFromSelect = useCallback((date: Date | undefined) => {
		if (!date) {
			setIsFromPopoverOpen(false);
			return;
		}
		setEffectiveFromDate(formatDateToIsoDate(date));
		setIsFromPopoverOpen(false);
		setErrorMessage(null);
	}, []);

	const handleHasEffectiveEndChange = useCallback((checked: boolean) => {
		setHasEffectiveEnd(checked);
		if (!checked) {
			setEffectiveToDate("");
			setIsToPopoverOpen(false);
		}
		setErrorMessage(null);
	}, []);

	const handleEffectiveToSelect = useCallback((date: Date | undefined) => {
		if (!date) {
			setIsToPopoverOpen(false);
			return;
		}
		setEffectiveToDate(formatDateToIsoDate(date));
		setIsToPopoverOpen(false);
		setErrorMessage(null);
	}, []);

	const handlePriceReasonChange = useCallback(
		(event: ChangeEvent<HTMLTextAreaElement>) => {
			setPriceReason(event.target.value);
			setErrorMessage(null);
		},
		[],
	);

	const handleOpenChange = useCallback(
		(nextOpen: boolean) => {
			if (isMutationPending && !nextOpen) return;
			if (!nextOpen) {
				closeEditPriceDialog();
			}
		},
		[closeEditPriceDialog, isMutationPending],
	);

	const handleClose = useCallback(() => {
		if (isMutationPending) return;
		closeEditPriceDialog();
	}, [closeEditPriceDialog, isMutationPending]);

	const handleSubmit = useCallback(
		async (event: FormEvent<HTMLFormElement>) => {
			event.preventDefault();
			event.stopPropagation();
			if (editingPrice?.status !== "DRAFT") return;

			const submitter =
				event.nativeEvent instanceof SubmitEvent
					? event.nativeEvent.submitter
					: null;
			const targetStatus: ServicePriceEditableStatusDto =
				submitter instanceof HTMLButtonElement && submitter.value === "ACTIVE"
					? "ACTIVE"
					: "DRAFT";

			const trimmedPrice = unitPrice.trim();
			if (trimmedPrice.length === 0) {
				setErrorMessage("กรุณาระบุราคา (ใส่ 0 หากไม่มีค่าใช้จ่าย)");
				return;
			}
			if (!MONEY_DECIMAL_PATTERN.test(trimmedPrice)) {
				setErrorMessage("กรุณาระบุราคาเป็นตัวเลข (ทศนิยมไม่เกิน 2 ตำแหน่ง)");
				return;
			}

			const trimmedFrom = effectiveFromDate.trim();
			if (!ISO_DATE_PATTERN.test(trimmedFrom)) {
				setErrorMessage("กรุณาเลือกวันที่เริ่มมีผลให้ถูกต้อง");
				return;
			}

			const trimmedTo = effectiveToDate.trim();
			if (hasEffectiveEnd) {
				if (!ISO_DATE_PATTERN.test(trimmedTo)) {
					setErrorMessage("กรุณาเลือกวันที่สิ้นสุดราคา");
					return;
				}
				if (trimmedTo <= trimmedFrom) {
					setErrorMessage("วันที่สิ้นสุดต้องอยู่หลังวันที่เริ่มมีผล");
					return;
				}
			}

			const parsed = updateServicePriceInputSchema.safeParse({
				servicePriceId: editingPrice.servicePriceId,
				unitPrice: Number(Number(trimmedPrice).toFixed(2)),
				effectiveFrom: buildBangkokStartIsoFromDate(trimmedFrom),
				effectiveTo: hasEffectiveEnd
					? buildBangkokEndIsoFromDate(trimmedTo)
					: null,
				priceReason: priceReason.trim() || null,
			});

			if (!parsed.success) {
				setErrorMessage(
					parsed.error.issues[0]?.message ?? "ข้อมูลราคาฉบับร่างไม่ถูกต้อง",
				);
				return;
			}

			setErrorMessage(null);
			setPendingTargetStatus(targetStatus);
			try {
				await updatePriceMutation.mutateAsync(parsed.data);
				if (targetStatus === "ACTIVE") {
					await updatePriceStatusMutation.mutateAsync({
						servicePriceId: editingPrice.servicePriceId,
						status: "ACTIVE",
						autoCloseActiveOverlap: true,
					});
				}
				const parentServiceCatalogId = editingPrice.serviceCatalogId;
				const shouldPromptActivate =
					targetStatus === "ACTIVE" && targetService?.status === "DRAFT";
				closeEditPriceDialog();
				if (shouldPromptActivate) {
					openActivatePrompt(parentServiceCatalogId);
				}
			} catch (error) {
				setErrorMessage(getUserFriendlyErrorMessage(error));
			} finally {
				setPendingTargetStatus(null);
			}
		},
		[
			closeEditPriceDialog,
			editingPrice,
			effectiveFromDate,
			effectiveToDate,
			hasEffectiveEnd,
			openActivatePrompt,
			priceReason,
			targetService?.status,
			unitPrice,
			updatePriceMutation,
			updatePriceStatusMutation,
		],
	);

	return {
		formId: CLINIC_SERVICE_PRICE_EDIT_FORM_ID,
		isOpen,
		serviceName: targetService?.serviceName ?? "",
		unitPrice,
		hasEffectiveEnd,
		isFromPopoverOpen,
		setIsFromPopoverOpen,
		isToPopoverOpen,
		setIsToPopoverOpen,
		selectedFromDateObj,
		formattedFromDateLabel,
		selectedToDateObj,
		formattedToDateLabel,
		priceReason,
		overlapPreview,
		errorMessage,
		isPending: isMutationPending,
		pendingTargetStatus,
		handleUnitPriceChange,
		handleEffectiveFromSelect,
		handleHasEffectiveEndChange,
		handleEffectiveToSelect,
		handlePriceReasonChange,
		handleOpenChange,
		handleClose,
		handleSubmit,
	};
}
