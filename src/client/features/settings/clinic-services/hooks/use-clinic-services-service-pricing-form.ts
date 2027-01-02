import type { FormValidateFn } from "@tanstack/react-form";
import { useStore } from "@tanstack/react-form";
import type { ChangeEvent, FormEvent } from "react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { z } from "zod";
import { useCreateServicePriceMutation } from "#/client/caches/core/mutates/create-service-price.mutate";
import { useAppForm } from "#/client/shared/components/app-form";
import {
	formatDateToIsoDate,
	parseIsoDateToUtcNoon,
} from "#/client/shared/helpers/bangkok-time.helper";
import { formatThaiShortDate } from "#/client/shared/helpers/formatters";
import {
	createStepFormSubmitValidator,
	useFormErrors,
	useFormValues,
} from "#/client/shared/hooks/use-multi-step-form";
import { getTodayBangkokIsoDate } from "#/shared/helpers/bangkok-date.helper";
import type { ServicePriceEditableStatusDto } from "#/shared/schemas/core/core-enums.schema";
import {
	SERVICE_PRICE_MAX_AMOUNT,
	SERVICE_PRICE_REASON_MAX_LENGTH,
} from "#/shared/schemas/core/core-enums.schema";
import { createServicePriceInputSchema } from "#/shared/schemas/core/core-inputs.schema";
import { useClinicServicesDataContext } from "../contexts/clinic-services-data.context";
import { useClinicServicesDetailEditActionsContext } from "../contexts/clinic-services-detail-edit-state.context";
import { useClinicServicesDialogsActionsContext } from "../contexts/clinic-services-dialogs.context";
import { useClinicServicesSheetContext } from "../contexts/clinic-services-sheet.context";
import {
	buildBangkokEndIsoFromDate,
	buildBangkokStartIsoFromDate,
	sanitizeDecimalInput,
} from "../helpers/clinic-services.helper";
import { detectActivePriceOverlapPreview } from "../helpers/clinic-services-price.helper";
import { CLINIC_SERVICE_PRICE_FORM_ID } from "../models/clinic-services.model";

const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const MONEY_DECIMAL_PATTERN = /^\d+(\.\d{1,2})?$/;

type PricingRevisionFormValues = {
	unitPrice: string;
	effectiveFromDate: string;
	hasEffectiveEnd: boolean;
	effectiveToDate: string;
	priceReason: string;
};

const PRICE_REVISION_FIELD_KEYS = [
	"unitPrice",
	"effectiveFromDate",
	"hasEffectiveEnd",
	"effectiveToDate",
	"priceReason",
] as const;

function createInitialPricingRevisionValues(): PricingRevisionFormValues {
	return {
		unitPrice: "",
		effectiveFromDate: getTodayBangkokIsoDate(),
		hasEffectiveEnd: false,
		effectiveToDate: "",
		priceReason: "",
	};
}

const priceRevisionFormSchema: z.ZodType<PricingRevisionFormValues> = z
	.object({
		unitPrice: z.string(),
		effectiveFromDate: z.string(),
		hasEffectiveEnd: z.boolean(),
		effectiveToDate: z.string(),
		priceReason: z.string(),
	})
	.superRefine((data, ctx) => {
		const trimmedPrice = data.unitPrice.trim();
		if (trimmedPrice.length === 0) {
			ctx.addIssue({
				code: "custom",
				message: "กรุณาระบุราคาใหม่ (ใส่ 0 หากไม่มีค่าใช้จ่าย)",
				path: ["unitPrice"],
			});
		} else if (!MONEY_DECIMAL_PATTERN.test(trimmedPrice)) {
			ctx.addIssue({
				code: "custom",
				message: "กรุณาระบุราคาเป็นตัวเลข (ทศนิยมไม่เกิน 2 ตำแหน่ง)",
				path: ["unitPrice"],
			});
		} else {
			const parsed = Number(trimmedPrice);
			if (!Number.isFinite(parsed) || parsed < 0) {
				ctx.addIssue({
					code: "custom",
					message: "ราคาต้องไม่น้อยกว่า 0 บาท",
					path: ["unitPrice"],
				});
			} else if (parsed > SERVICE_PRICE_MAX_AMOUNT) {
				ctx.addIssue({
					code: "custom",
					message: "ราคาสูงเกินกว่าที่ระบบรองรับ",
					path: ["unitPrice"],
				});
			}
		}

		const trimmedFrom = data.effectiveFromDate.trim();
		if (!ISO_DATE_PATTERN.test(trimmedFrom)) {
			ctx.addIssue({
				code: "custom",
				message: "กรุณาเลือกวันที่เริ่มมีผลให้ถูกต้อง",
				path: ["effectiveFromDate"],
			});
		}

		if (data.hasEffectiveEnd) {
			const trimmedTo = data.effectiveToDate.trim();
			if (!ISO_DATE_PATTERN.test(trimmedTo)) {
				ctx.addIssue({
					code: "custom",
					message: "กรุณาเลือกวันที่สิ้นสุดราคา",
					path: ["effectiveToDate"],
				});
			} else if (
				ISO_DATE_PATTERN.test(trimmedFrom) &&
				trimmedTo <= trimmedFrom
			) {
				ctx.addIssue({
					code: "custom",
					message: "วันที่สิ้นสุดต้องอยู่หลังวันที่เริ่มมีผล",
					path: ["effectiveToDate"],
				});
			}
		}

		if (data.priceReason.trim().length > SERVICE_PRICE_REASON_MAX_LENGTH) {
			ctx.addIssue({
				code: "custom",
				message: `เหตุผลในการตั้งราคาต้องไม่เกิน ${SERVICE_PRICE_REASON_MAX_LENGTH} ตัวอักษร`,
				path: ["priceReason"],
			});
		}
	});

export function useClinicServicesServicePricingForm() {
	const { catalogsById, pricesByCatalogId } = useClinicServicesDataContext();
	const { currentView } = useClinicServicesSheetContext();
	const {
		setIsPricingRevisionOpen,
		setIsDetailFormDirty,
		setIsDetailFormPending,
	} = useClinicServicesDetailEditActionsContext();
	const { openActivatePrompt } = useClinicServicesDialogsActionsContext();
	const createPriceMutation = useCreateServicePriceMutation();

	const serviceCatalogId =
		currentView?.kind === "service-detail"
			? currentView.serviceCatalogId
			: null;

	const currentService =
		serviceCatalogId !== null
			? (catalogsById.get(serviceCatalogId) ?? null)
			: null;

	const catalogPrices = useMemo(
		() =>
			serviceCatalogId !== null
				? (pricesByCatalogId.get(serviceCatalogId) ?? [])
				: [],
		[pricesByCatalogId, serviceCatalogId],
	);

	const hasPriceHistory = catalogPrices.length > 0;

	const [isFromPopoverOpen, setIsFromPopoverOpen] = useState(false);
	const [isToPopoverOpen, setIsToPopoverOpen] = useState(false);
	const [submitErrorMessage, setSubmitErrorMessage] = useState<string | null>(
		null,
	);
	const submitTargetStatusRef = useRef<ServicePriceEditableStatusDto>("ACTIVE");

	const validateOnSubmit = useMemo(
		() => createStepFormSubmitValidator(priceRevisionFormSchema),
		[],
	);

	const initialValues = useMemo(() => createInitialPricingRevisionValues(), []);

	const form = useAppForm<
		PricingRevisionFormValues,
		undefined,
		undefined,
		undefined,
		undefined,
		undefined,
		FormValidateFn<PricingRevisionFormValues>,
		undefined,
		undefined,
		undefined,
		undefined,
		never
	>({
		defaultValues: initialValues,
		validators: {
			onSubmit: validateOnSubmit,
		},
		onSubmit: async ({ value }) => {
			if (serviceCatalogId === null) return;
			const targetStatus = submitTargetStatusRef.current;

			const parsed = createServicePriceInputSchema.safeParse({
				serviceCatalogId,
				unitPrice: Number(Number(value.unitPrice.trim()).toFixed(2)),
				effectiveFrom: buildBangkokStartIsoFromDate(
					value.effectiveFromDate.trim(),
				),
				effectiveTo: value.hasEffectiveEnd
					? buildBangkokEndIsoFromDate(value.effectiveToDate.trim())
					: null,
				status: targetStatus,
				priceReason: value.priceReason.trim() || null,
				autoCloseActiveOverlap: targetStatus === "ACTIVE",
			});

			if (!parsed.success) {
				setSubmitErrorMessage(
					parsed.error.issues[0]?.message ?? "ข้อมูลราคาใหม่ไม่ถูกต้อง",
				);
				return;
			}

			setSubmitErrorMessage(null);
			try {
				await createPriceMutation.mutateAsync(parsed.data);
				form.reset(createInitialPricingRevisionValues());
				setIsPricingRevisionOpen(false);
				setIsDetailFormDirty(false);
				if (targetStatus === "ACTIVE" && currentService?.status === "DRAFT") {
					openActivatePrompt(serviceCatalogId);
				}
			} catch (error) {
				setSubmitErrorMessage(
					error instanceof Error ? error.message : "ไม่สามารถบันทึกราคาใหม่ได้",
				);
			}
		},
	});

	const values = useFormValues(form, PRICE_REVISION_FIELD_KEYS);
	const errors = useFormErrors(form, PRICE_REVISION_FIELD_KEYS);
	const isFormSubmitting = useStore(form.store, (state) => state.isSubmitting);
	const isCreatePending = createPriceMutation.isPending || isFormSubmitting;

	const isDirty = useMemo(
		() =>
			values.unitPrice.trim().length > 0 ||
			values.priceReason.trim().length > 0 ||
			values.hasEffectiveEnd ||
			values.effectiveFromDate !== initialValues.effectiveFromDate,
		[initialValues.effectiveFromDate, values],
	);

	useEffect(() => {
		setIsDetailFormDirty(isDirty);
	}, [isDirty, setIsDetailFormDirty]);

	useEffect(() => {
		setIsDetailFormPending(isCreatePending);
	}, [isCreatePending, setIsDetailFormPending]);

	useEffect(
		() => () => {
			setIsDetailFormDirty(false);
			setIsDetailFormPending(false);
		},
		[setIsDetailFormDirty, setIsDetailFormPending],
	);

	const clearFieldSubmitError = useCallback(
		(field: (typeof PRICE_REVISION_FIELD_KEYS)[number]) => {
			const meta = form.getFieldMeta(field);
			if (!meta?.errorMap?.onSubmit) return;
			form.setFieldMeta(field, (prev) => ({
				...prev,
				errorMap: { ...prev.errorMap, onSubmit: undefined },
			}));
		},
		[form],
	);

	const selectedFromDateObj = useMemo(
		() =>
			ISO_DATE_PATTERN.test(values.effectiveFromDate)
				? parseIsoDateToUtcNoon(values.effectiveFromDate)
				: undefined,
		[values.effectiveFromDate],
	);

	const formattedFromDateLabel = useMemo(
		() =>
			ISO_DATE_PATTERN.test(values.effectiveFromDate)
				? formatThaiShortDate(values.effectiveFromDate, "")
				: "",
		[values.effectiveFromDate],
	);

	const selectedToDateObj = useMemo(
		() =>
			ISO_DATE_PATTERN.test(values.effectiveToDate)
				? parseIsoDateToUtcNoon(values.effectiveToDate)
				: undefined,
		[values.effectiveToDate],
	);

	const formattedToDateLabel = useMemo(
		() =>
			ISO_DATE_PATTERN.test(values.effectiveToDate)
				? formatThaiShortDate(values.effectiveToDate, "")
				: "",
		[values.effectiveToDate],
	);

	const overlapPreview = useMemo(() => {
		if (
			serviceCatalogId === null ||
			!ISO_DATE_PATTERN.test(values.effectiveFromDate.trim())
		) {
			return { kind: "none" as const };
		}
		if (
			values.hasEffectiveEnd &&
			!ISO_DATE_PATTERN.test(values.effectiveToDate.trim())
		) {
			return { kind: "none" as const };
		}
		return detectActivePriceOverlapPreview({
			serviceCatalogId,
			prices: catalogPrices,
			newEffectiveFromIso: buildBangkokStartIsoFromDate(
				values.effectiveFromDate,
			),
			newEffectiveToIso: values.hasEffectiveEnd
				? buildBangkokEndIsoFromDate(values.effectiveToDate)
				: null,
			newStatus: "ACTIVE",
		});
	}, [
		catalogPrices,
		serviceCatalogId,
		values.effectiveFromDate,
		values.effectiveToDate,
		values.hasEffectiveEnd,
	]);

	const handleUnitPriceChange = useCallback(
		(event: ChangeEvent<HTMLInputElement>) => {
			form.setFieldValue("unitPrice", sanitizeDecimalInput(event.target.value));
			clearFieldSubmitError("unitPrice");
			setSubmitErrorMessage(null);
		},
		[clearFieldSubmitError, form],
	);

	const handleEffectiveFromSelect = useCallback(
		(date: Date | undefined) => {
			if (!date) {
				setIsFromPopoverOpen(false);
				return;
			}
			form.setFieldValue("effectiveFromDate", formatDateToIsoDate(date));
			clearFieldSubmitError("effectiveFromDate");
			setSubmitErrorMessage(null);
			setIsFromPopoverOpen(false);
		},
		[clearFieldSubmitError, form],
	);

	const handleHasEffectiveEndChange = useCallback(
		(checked: boolean) => {
			form.setFieldValue("hasEffectiveEnd", checked);
			clearFieldSubmitError("hasEffectiveEnd");
			if (!checked) {
				form.setFieldValue("effectiveToDate", "");
				clearFieldSubmitError("effectiveToDate");
				setIsToPopoverOpen(false);
			}
			setSubmitErrorMessage(null);
		},
		[clearFieldSubmitError, form],
	);

	const handleEffectiveToSelect = useCallback(
		(date: Date | undefined) => {
			if (!date) {
				setIsToPopoverOpen(false);
				return;
			}
			form.setFieldValue("effectiveToDate", formatDateToIsoDate(date));
			clearFieldSubmitError("effectiveToDate");
			setSubmitErrorMessage(null);
			setIsToPopoverOpen(false);
		},
		[clearFieldSubmitError, form],
	);

	const handlePriceReasonChange = useCallback(
		(event: ChangeEvent<HTMLTextAreaElement>) => {
			form.setFieldValue("priceReason", event.target.value);
			clearFieldSubmitError("priceReason");
			setSubmitErrorMessage(null);
		},
		[clearFieldSubmitError, form],
	);

	const handleSubmitNewPrice = useCallback(
		(event: FormEvent<HTMLFormElement>) => {
			event.preventDefault();
			event.stopPropagation();

			const submitter =
				event.nativeEvent instanceof SubmitEvent
					? event.nativeEvent.submitter
					: null;
			submitTargetStatusRef.current =
				submitter instanceof HTMLButtonElement && submitter.value === "DRAFT"
					? "DRAFT"
					: "ACTIVE";

			void form.handleSubmit();
		},
		[form],
	);

	return {
		formId: CLINIC_SERVICE_PRICE_FORM_ID,
		hasPriceHistory,
		values,
		errors,
		isFromPopoverOpen,
		setIsFromPopoverOpen,
		isToPopoverOpen,
		setIsToPopoverOpen,
		selectedFromDateObj,
		formattedFromDateLabel,
		selectedToDateObj,
		formattedToDateLabel,
		overlapPreview,
		submitErrorMessage,
		isCreatePending,
		handleUnitPriceChange,
		handleEffectiveFromSelect,
		handleHasEffectiveEndChange,
		handleEffectiveToSelect,
		handlePriceReasonChange,
		handleSubmitNewPrice,
	};
}
