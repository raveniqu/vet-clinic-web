import type { ChangeEvent, FormEvent } from "react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useCreateServicePriceMutation } from "#/client/caches/core/mutates/create-service-price.mutate";
import { useUpdateServicePriceStatusMutation } from "#/client/caches/core/mutates/update-service-price-status.mutate";
import {
	formatDateToIsoDate,
	parseIsoDateToUtcNoon,
} from "#/client/shared/helpers/bangkok-time.helper";
import { formatThaiShortDate } from "#/client/shared/helpers/formatters";
import { getTodayBangkokIsoDate } from "#/shared/helpers/bangkok-date.helper";
import type {
	ServicePriceEditableStatusDto,
	ServicePriceLifecycleStatusDto,
} from "#/shared/schemas/core/core-enums.schema";
import { createServicePriceInputSchema } from "#/shared/schemas/core/core-inputs.schema";
import { useClinicServicesBrowserContext } from "../contexts/clinic-services-browser.context";
import {
	buildBangkokEndIsoFromDate,
	buildBangkokStartIsoFromDate,
	sanitizeDecimalInput,
} from "../helpers/clinic-services.helper";
import {
	detectActivePriceOverlapPreview,
	resolveEffectiveActivePrice,
	sortServicePriceHistory,
} from "../helpers/clinic-services-price.helper";
import { CLINIC_SERVICE_PRICE_FORM_ID } from "../models/clinic-services.model";

const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const MONEY_DECIMAL_PATTERN = /^\d+(\.\d{1,2})?$/;

export function useClinicServicesServicePricingTab() {
	const {
		currentView,
		catalogs,
		prices,
		isPricingRevisionOpen,
		setIsPricingRevisionOpen,
		setIsDetailFormDirty,
		setIsDetailFormPending,
		openActivatePrompt,
		openEditPriceDialog,
	} = useClinicServicesBrowserContext();
	const createPriceMutation = useCreateServicePriceMutation();
	const updatePriceStatusMutation = useUpdateServicePriceStatusMutation();

	useEffect(() => {
		setIsDetailFormPending(
			createPriceMutation.isPending || updatePriceStatusMutation.isPending,
		);
	}, [
		createPriceMutation.isPending,
		setIsDetailFormPending,
		updatePriceStatusMutation.isPending,
	]);

	useEffect(
		() => () => {
			setIsDetailFormPending(false);
		},
		[setIsDetailFormPending],
	);

	const serviceCatalogId =
		currentView?.kind === "service-detail"
			? currentView.serviceCatalogId
			: null;

	const currentService = useMemo(
		() =>
			serviceCatalogId !== null
				? (catalogs.find((srv) => srv.serviceCatalogId === serviceCatalogId) ??
					null)
				: null,
		[catalogs, serviceCatalogId],
	);

	const activePrice = useMemo(
		() =>
			serviceCatalogId !== null
				? resolveEffectiveActivePrice(serviceCatalogId, prices)
				: null,
		[prices, serviceCatalogId],
	);

	const priceHistory = useMemo(
		() =>
			serviceCatalogId !== null
				? sortServicePriceHistory(serviceCatalogId, prices)
				: [],
		[prices, serviceCatalogId],
	);

	const [unitPrice, setUnitPrice] = useState("");
	const [effectiveFromDate, setEffectiveFromDate] = useState(() =>
		getTodayBangkokIsoDate(),
	);
	const [hasEffectiveEnd, setHasEffectiveEnd] = useState(false);
	const [effectiveToDate, setEffectiveToDate] = useState("");
	const [priceReason, setPriceReason] = useState("");
	const [isFromPopoverOpen, setIsFromPopoverOpen] = useState(false);
	const [isToPopoverOpen, setIsToPopoverOpen] = useState(false);
	const [errorMessage, setErrorMessage] = useState<string | null>(null);
	const [updatingPriceId, setUpdatingPriceId] = useState<number | null>(null);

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

	const isDirty = useMemo(
		() =>
			isPricingRevisionOpen &&
			(unitPrice.trim().length > 0 ||
				priceReason.trim().length > 0 ||
				hasEffectiveEnd),
		[hasEffectiveEnd, isPricingRevisionOpen, priceReason, unitPrice],
	);

	useEffect(() => {
		setIsDetailFormDirty(isDirty);
	}, [isDirty, setIsDetailFormDirty]);

	useEffect(
		() => () => {
			setIsDetailFormDirty(false);
		},
		[setIsDetailFormDirty],
	);

	const overlapPreview = useMemo(() => {
		if (
			serviceCatalogId === null ||
			!ISO_DATE_PATTERN.test(effectiveFromDate.trim())
		) {
			return { kind: "none" as const };
		}
		if (hasEffectiveEnd && !ISO_DATE_PATTERN.test(effectiveToDate.trim())) {
			return { kind: "none" as const };
		}
		return detectActivePriceOverlapPreview({
			serviceCatalogId,
			prices,
			newEffectiveFromIso: buildBangkokStartIsoFromDate(effectiveFromDate),
			newEffectiveToIso: hasEffectiveEnd
				? buildBangkokEndIsoFromDate(effectiveToDate)
				: null,
			newStatus: "ACTIVE",
		});
	}, [
		effectiveFromDate,
		effectiveToDate,
		hasEffectiveEnd,
		prices,
		serviceCatalogId,
	]);

	const resetRevisionForm = useCallback(() => {
		setUnitPrice("");
		setEffectiveFromDate(getTodayBangkokIsoDate());
		setHasEffectiveEnd(false);
		setEffectiveToDate("");
		setPriceReason("");
		setIsFromPopoverOpen(false);
		setIsToPopoverOpen(false);
		setErrorMessage(null);
	}, []);

	useEffect(() => {
		if (!isPricingRevisionOpen) {
			resetRevisionForm();
		}
	}, [isPricingRevisionOpen, resetRevisionForm]);

	const handleToggleRevisionForm = useCallback(() => {
		setIsPricingRevisionOpen(!isPricingRevisionOpen);
	}, [isPricingRevisionOpen, setIsPricingRevisionOpen]);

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

	const handleSubmitNewPrice = useCallback(
		async (event: FormEvent<HTMLFormElement>) => {
			event.preventDefault();
			event.stopPropagation();
			if (serviceCatalogId === null) return;

			const submitter =
				event.nativeEvent instanceof SubmitEvent
					? event.nativeEvent.submitter
					: null;
			const targetStatus: ServicePriceEditableStatusDto =
				submitter instanceof HTMLButtonElement && submitter.value === "DRAFT"
					? "DRAFT"
					: "ACTIVE";

			const trimmedPrice = unitPrice.trim();
			if (trimmedPrice.length === 0) {
				setErrorMessage("กรุณาระบุราคาใหม่ (ใส่ 0 หากไม่มีค่าใช้จ่าย)");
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

			const parsed = createServicePriceInputSchema.safeParse({
				serviceCatalogId,
				unitPrice: Number(Number(trimmedPrice).toFixed(2)),
				effectiveFrom: buildBangkokStartIsoFromDate(trimmedFrom),
				effectiveTo: hasEffectiveEnd
					? buildBangkokEndIsoFromDate(trimmedTo)
					: null,
				status: targetStatus,
				priceReason: priceReason.trim() || null,
				autoCloseActiveOverlap: targetStatus === "ACTIVE",
			});

			if (!parsed.success) {
				setErrorMessage(
					parsed.error.issues[0]?.message ?? "ข้อมูลราคาใหม่ไม่ถูกต้อง",
				);
				return;
			}

			setErrorMessage(null);
			try {
				await createPriceMutation.mutateAsync(parsed.data);
				resetRevisionForm();
				setIsPricingRevisionOpen(false);
				setIsDetailFormDirty(false);
				if (targetStatus === "ACTIVE" && currentService?.status === "DRAFT") {
					openActivatePrompt(serviceCatalogId);
				}
			} catch (error) {
				setErrorMessage(
					error instanceof Error ? error.message : "ไม่สามารถบันทึกราคาใหม่ได้",
				);
			}
		},
		[
			createPriceMutation,
			currentService?.status,
			effectiveFromDate,
			effectiveToDate,
			hasEffectiveEnd,
			openActivatePrompt,
			priceReason,
			resetRevisionForm,
			serviceCatalogId,
			setIsDetailFormDirty,
			setIsPricingRevisionOpen,
			unitPrice,
		],
	);

	const handleOpenEditPrice = useCallback(
		(servicePriceId: number) => {
			openEditPriceDialog(servicePriceId);
		},
		[openEditPriceDialog],
	);

	const handleUpdatePriceStatus = useCallback(
		async (servicePriceId: number, status: ServicePriceLifecycleStatusDto) => {
			setUpdatingPriceId(servicePriceId);
			setErrorMessage(null);
			try {
				await updatePriceStatusMutation.mutateAsync({
					servicePriceId,
					status,
					autoCloseActiveOverlap: status === "ACTIVE",
				});
				if (
					status === "ACTIVE" &&
					serviceCatalogId !== null &&
					currentService?.status === "DRAFT"
				) {
					openActivatePrompt(serviceCatalogId);
				}
			} catch (error) {
				setErrorMessage(
					error instanceof Error ? error.message : "ไม่สามารถอัปเดตสถานะราคาได้",
				);
			} finally {
				setUpdatingPriceId(null);
			}
		},
		[
			currentService?.status,
			openActivatePrompt,
			serviceCatalogId,
			updatePriceStatusMutation,
		],
	);

	return {
		formId: CLINIC_SERVICE_PRICE_FORM_ID,
		serviceStatus: currentService?.status ?? null,
		activePrice,
		priceHistory,
		hasPriceHistory: priceHistory.length > 0,
		isRevisionFormOpen: isPricingRevisionOpen,
		unitPrice,
		effectiveFromDate,
		hasEffectiveEnd,
		effectiveToDate,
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
		updatingPriceId,
		isCreatePending: createPriceMutation.isPending,
		isStatusPending: updatePriceStatusMutation.isPending,
		handleToggleRevisionForm,
		handleUnitPriceChange,
		handleEffectiveFromSelect,
		handleHasEffectiveEndChange,
		handleEffectiveToSelect,
		handlePriceReasonChange,
		handleSubmitNewPrice,
		handleOpenEditPrice,
		handleUpdatePriceStatus,
	};
}
