import { useStore } from "@tanstack/react-form";
import { useCallback, useEffect, useId, useMemo, useState } from "react";
import { useCreateCostEstimateMutation } from "#/client/caches/estimates/mutates/create-cost-estimate.mutate";
import { useEncounterDetailContext } from "#/client/features/encounters/contexts/encounter-detail.context";
import { useEncounterTabSurgeryContext } from "#/client/features/encounters/contexts/encounter-tab-surgery.context";
import { focusFirstInvalidFormControl } from "#/client/features/encounters/helpers/encounter-tab-medications.helper";
import { resolveEncounterSafetyActor } from "#/client/features/encounters/helpers/encounter-tab-safety.helper";
import type { EstimatePickableItemOption } from "#/client/features/encounters/helpers/encounter-tab-surgery.helper";
import { formatSurgeryPriceRangeLabel } from "#/client/features/encounters/helpers/encounter-tab-surgery.helper";
import { useEncounterSheetDiscardGuard } from "#/client/features/encounters/hooks/use-encounter-sheet-discard-guard";
import type {
	CostEstimateLineDraftValues,
	CostEstimateSheetFormValues,
} from "#/client/features/encounters/models/encounters-surgery-forms.model";
import { costEstimateSheetFormSchema } from "#/client/features/encounters/models/encounters-surgery-forms.model";
import type { AppFormSelectOption } from "#/client/shared/components/app-form";
import { useAppForm } from "#/client/shared/components/app-form";
import { addDaysToIsoDate } from "#/client/shared/helpers/bangkok-time.helper";
import { getTodayBangkokIsoDate } from "#/shared/helpers/bangkok-date.helper";

function buildDefaultLineFromOption(
	option: EstimatePickableItemOption,
	indexSeed: number,
): CostEstimateLineDraftValues {
	const price = String(option.defaultUnitPrice);
	return {
		clientKey: `${option.key}-${indexSeed}-${Date.now()}`,
		itemSourceType: option.itemSourceType,
		serviceCatalogId: option.serviceCatalogId,
		productId: option.productId,
		itemNameSnapshot: option.label,
		quantityText: "1",
		unitPriceMinText: price,
		unitPriceMaxText: price,
	};
}

export function useCostEstimateSheet() {
	const formId = useId();
	const { merged, permissions, currentStaff } = useEncounterDetailContext();
	const {
		capabilities,
		estimatePickableOptions,
		estimateSheetOpen,
		closeEstimateSheet,
	} = useEncounterTabSurgeryContext();
	const mutation = useCreateCostEstimateMutation();

	const [searchQuery, setSearchQuery] = useState("");
	const [lines, setLines] = useState<CostEstimateLineDraftValues[]>([]);
	const [submitError, setSubmitError] = useState<string | null>(null);

	const { encounter } = merged.detail;
	const actor = resolveEncounterSafetyActor({
		currentStaff,
		permissions,
		fallbackVetId: encounter.veterinarianId,
	});

	const defaultValidUntil = addDaysToIsoDate(getTodayBangkokIsoDate(), 7);

	const statusOptions = useMemo<readonly AppFormSelectOption[]>(() => {
		const options: AppFormSelectOption[] = [
			{ value: "DRAFT", label: "ฉบับร่าง (ยังไม่เสนอ)" },
			{ value: "PRESENTED", label: "เสนอเจ้าของพิจารณา" },
		];
		if (capabilities.canDecideEstimateOutcome) {
			options.push({
				value: "ACCEPTED",
				label: "เจ้าของตกลงรับการรักษาทันที",
			});
		}
		return options;
	}, [capabilities.canDecideEstimateOutcome]);

	const form = useAppForm({
		defaultValues: {
			validUntil: defaultValidUntil,
			initialStatus: "PRESENTED",
			notes: "",
		} as CostEstimateSheetFormValues,
		validators: {
			onSubmit: costEstimateSheetFormSchema,
		},
		onSubmitInvalid: () => {
			focusFirstInvalidFormControl();
		},
		onSubmit: async ({ value }) => {
			if (mutation.isPending) return;
			setSubmitError(null);

			if (lines.length === 0) {
				setSubmitError("กรุณาเพิ่มรายการบริการหรือยาอย่างน้อย 1 รายการในใบประเมิน");
				return;
			}

			const parsedItems = [];
			for (const line of lines) {
				const qty = Number(line.quantityText);
				const minPrice = Number(line.unitPriceMinText);
				const maxPrice = Number(line.unitPriceMaxText);
				if (!Number.isFinite(qty) || qty <= 0) {
					setSubmitError(`จำนวนของ "${line.itemNameSnapshot}" ต้องมากกว่า 0`);
					return;
				}
				if (!Number.isFinite(minPrice) || minPrice < 0) {
					setSubmitError(
						`ราคาต่ำสุดของ "${line.itemNameSnapshot}" ต้องเป็นตัวเลขที่ไม่ติดลบ`,
					);
					return;
				}
				if (!Number.isFinite(maxPrice) || maxPrice < minPrice) {
					setSubmitError(
						`ราคาสูงสุดของ "${line.itemNameSnapshot}" ต้องมากกว่าหรือเท่ากับราคาต่ำสุด`,
					);
					return;
				}
				parsedItems.push({
					itemSourceType: line.itemSourceType,
					serviceCatalogId: line.serviceCatalogId,
					productId: line.productId,
					itemNameSnapshot: line.itemNameSnapshot.trim(),
					quantity: qty,
					unitPriceMin: minPrice,
					unitPriceMax: maxPrice,
				});
			}

			try {
				await mutation.mutateAsync({
					payload: {
						actorStaffId: actor.actorStaffId,
						actorRole: actor.actorRole,
						encounterId: encounter.encounterId,
						ownerId: encounter.ownerId,
						petId: encounter.petId,
						validUntil: value.validUntil.trim() || null,
						initialStatus: value.initialStatus,
						notes: value.notes.trim() || null,
						items: parsedItems,
					},
					partyContext: {
						ownerName: encounter.ownerName,
						petName: encounter.petName,
						encounterNumber: encounter.encounterNumber,
					},
				});
				closeEstimateSheet();
			} catch (error) {
				setSubmitError(
					error instanceof Error
						? error.message
						: "ไม่สามารถสร้างใบประเมินค่ารักษาได้ กรุณาลองใหม่",
				);
			}
		},
	});

	const isFormDirty = useStore(form.store, (state) => state.isDirty);

	useEffect(() => {
		if (!estimateSheetOpen) return;
		setSearchQuery("");
		setSubmitError(null);
		form.reset({
			validUntil: addDaysToIsoDate(getTodayBangkokIsoDate(), 7),
			initialStatus: "PRESENTED",
			notes: "",
		});
		const defaultService = estimatePickableOptions.find(
			(opt) =>
				opt.itemSourceType === "SERVICE" &&
				(opt.serviceCatalogId === 16 || opt.serviceCatalogId === 9),
		);
		setLines(
			defaultService ? [buildDefaultLineFromOption(defaultService, 1)] : [],
		);
	}, [estimatePickableOptions, estimateSheetOpen, form]);

	const filteredCatalogOptions = useMemo(() => {
		const q = searchQuery.trim().toLowerCase();
		if (!q) return estimatePickableOptions.slice(0, 12);
		return estimatePickableOptions
			.filter(
				(item) =>
					item.label.toLowerCase().includes(q) ||
					item.groupLabel.toLowerCase().includes(q),
			)
			.slice(0, 16);
	}, [estimatePickableOptions, searchQuery]);

	const addLineFromOption = useCallback(
		(option: EstimatePickableItemOption) => {
			setSubmitError(null);
			setLines((prev) => [
				...prev,
				buildDefaultLineFromOption(option, prev.length + 1),
			]);
		},
		[],
	);

	const updateLineField = useCallback(
		(
			clientKey: string,
			field:
				| "itemNameSnapshot"
				| "quantityText"
				| "unitPriceMinText"
				| "unitPriceMaxText",
			nextValue: string,
		) => {
			setLines((prev) =>
				prev.map((item) =>
					item.clientKey === clientKey ? { ...item, [field]: nextValue } : item,
				),
			);
		},
		[],
	);

	const removeLine = useCallback((clientKey: string) => {
		setLines((prev) => prev.filter((item) => item.clientKey !== clientKey));
	}, []);

	const totals = useMemo(() => {
		let minTotal = 0;
		let maxTotal = 0;
		for (const line of lines) {
			const qty = Number(line.quantityText);
			const minVal = Number(line.unitPriceMinText);
			const maxVal = Number(line.unitPriceMaxText);
			if (Number.isFinite(qty) && qty > 0) {
				if (Number.isFinite(minVal) && minVal >= 0) minTotal += qty * minVal;
				if (Number.isFinite(maxVal) && maxVal >= 0) maxTotal += qty * maxVal;
			}
		}
		return {
			minTotal,
			maxTotal,
			rangeLabel: formatSurgeryPriceRangeLabel(minTotal, maxTotal),
		};
	}, [lines]);

	const discardGuard = useEncounterSheetDiscardGuard({
		isDirty: isFormDirty || lines.length > 1,
		isSubmitting: mutation.isPending,
		onClose: closeEstimateSheet,
	});

	return {
		open: estimateSheetOpen,
		formId,
		form,
		encounter,
		statusOptions,
		searchQuery,
		setSearchQuery,
		filteredCatalogOptions,
		lines,
		addLineFromOption,
		updateLineField,
		removeLine,
		totals,
		submitError,
		isSubmitting: mutation.isPending,
		canSubmit: capabilities.canCreateOrPresentEstimate,
		...discardGuard,
	};
}
