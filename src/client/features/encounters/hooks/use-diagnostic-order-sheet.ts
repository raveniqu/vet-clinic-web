import { useStore } from "@tanstack/react-form";
import { useEffect, useMemo, useRef, useState } from "react";
import { useCreateDiagnosticOrdersMutation } from "#/client/caches/encounters/mutates/create-diagnostic-orders.mutate";
import { useEncounterDetailContext } from "#/client/features/encounters/contexts/encounter-detail.context";
import { useEncounterTabDiagnosticsContext } from "#/client/features/encounters/contexts/encounter-tab-diagnostics.context";
import {
	DIAGNOSTIC_EXECUTION_MODE_META,
	DIAGNOSTIC_TYPE_LABELS,
	formatDiagnosticAmountLabel,
} from "#/client/features/encounters/helpers/encounter-tab-diagnostics.helper";
import { focusFirstInvalidFormControl } from "#/client/features/encounters/helpers/encounter-tab-medications.helper";
import { resolveEncounterSafetyActor } from "#/client/features/encounters/helpers/encounter-tab-safety.helper";
import { useEncounterSheetDiscardGuard } from "#/client/features/encounters/hooks/use-encounter-sheet-discard-guard";
import type { DiagnosticOrderFormValues } from "#/client/features/encounters/models/encounters-diagnostics-forms.model";
import {
	DIAGNOSTIC_EXTERNAL_LAB_PRESETS,
	diagnosticOrderFormSchema,
} from "#/client/features/encounters/models/encounters-diagnostics-forms.model";
import { useAppForm } from "#/client/shared/components/app-form";
import {
	ENCOUNTER_DIAGNOSTIC_EXTERNAL_LAB_MAX_LENGTH,
	ENCOUNTER_DIAGNOSTIC_INDICATION_MAX_LENGTH,
} from "#/shared/schemas/encounters/encounter-inputs.schema";
import type { DiagnosticCatalogItemDto } from "#/shared/schemas/encounters/encounter-responses.schema";

export type DiagnosticCatalogModeFilter = "ALL" | "IN_HOUSE" | "OUTSOURCED";

export const DIAGNOSTIC_CATALOG_MODE_FILTER_OPTIONS: readonly {
	readonly value: DiagnosticCatalogModeFilter;
	readonly label: string;
}[] = [
	{ value: "ALL", label: "ทั้งหมด" },
	{ value: "IN_HOUSE", label: "ตรวจในคลินิก" },
	{ value: "OUTSOURCED", label: "ส่งแล็บภายนอก" },
];

export function useDiagnosticOrderSheet() {
	const { merged, permissions, currentStaff } = useEncounterDetailContext();
	const {
		capabilities,
		catalogs,
		catalogById,
		orderSheetOpen,
		setOrderSheetOpen,
	} = useEncounterTabDiagnosticsContext();
	const mutation = useCreateDiagnosticOrdersMutation();
	const [submitError, setSubmitError] = useState<string | null>(null);
	const [searchQuery, setSearchQuery] = useState("");
	const [modeFilter, setModeFilter] =
		useState<DiagnosticCatalogModeFilter>("ALL");
	const searchInputRef = useRef<HTMLInputElement | null>(null);

	const [editingCatalogId, setEditingCatalogId] = useState<number | null>(null);
	const [draftExternalLabName, setDraftExternalLabName] = useState("");
	const [draftClinicalIndication, setDraftClinicalIndication] = useState("");
	const [draftLabError, setDraftLabError] = useState<string | null>(null);
	const [draftIndicationError, setDraftIndicationError] = useState<
		string | null
	>(null);

	const { encounter } = merged.detail;

	const form = useAppForm({
		defaultValues: {
			items: [],
		} as DiagnosticOrderFormValues,
		validators: {
			onSubmit: diagnosticOrderFormSchema,
		},
		onSubmitInvalid: () => {
			const currentItems = form.getFieldValue("items");
			const firstMissingLabItem = currentItems.find(
				(item) =>
					item.executionMode === "OUTSOURCED" &&
					item.externalLabName.trim().length === 0,
			);
			if (firstMissingLabItem) {
				setEditingCatalogId(firstMissingLabItem.diagnosticCatalogId);
				setDraftExternalLabName(firstMissingLabItem.externalLabName);
				setDraftClinicalIndication(firstMissingLabItem.clinicalIndication);
				setDraftLabError("กรุณาระบุชื่อห้องปฏิบัติการภายนอกสำหรับรายการส่งตรวจนอกคลินิก");
				setDraftIndicationError(null);
			}
			focusFirstInvalidFormControl();
		},
		onSubmit: async ({ value }) => {
			if (!capabilities.canManageNewOrders || mutation.isPending) return;
			setSubmitError(null);
			const actor = resolveEncounterSafetyActor({
				currentStaff,
				permissions,
				fallbackVetId: encounter.veterinarianId,
			});
			try {
				await mutation.mutateAsync({
					encounterId: encounter.encounterId,
					...actor,
					items: value.items.map((row) => ({
						diagnosticCatalogId: row.diagnosticCatalogId,
						clinicalIndication: row.clinicalIndication.trim() || null,
						externalLabName:
							row.executionMode === "OUTSOURCED"
								? row.externalLabName.trim() || null
								: null,
					})),
				});
				setOrderSheetOpen(false);
			} catch (error) {
				setSubmitError(
					error instanceof Error
						? error.message
						: "ไม่สามารถสร้างคำสั่งตรวจวินิจฉัยได้ กรุณาลองใหม่อีกครั้ง",
				);
			}
		},
	});

	useEffect(() => {
		if (!orderSheetOpen) return;
		setSubmitError(null);
		setSearchQuery("");
		setModeFilter("ALL");
		setEditingCatalogId(null);
		setDraftExternalLabName("");
		setDraftClinicalIndication("");
		setDraftLabError(null);
		setDraftIndicationError(null);
		form.reset({ items: [] });
	}, [form, orderSheetOpen]);

	const selectedItems = useStore(form.store, (state) => state.values.items);

	const {
		isDiscardDialogOpen,
		setIsDiscardDialogOpen,
		handleSheetOpenChange,
		requestClose,
		confirmDiscardAndClose,
	} = useEncounterSheetDiscardGuard({
		isDirty: selectedItems.length > 0,
		isSubmitting: mutation.isPending,
		onClose: () => setOrderSheetOpen(false),
	});

	const selectedCatalogIds = useMemo(
		() => new Set(selectedItems.map((item) => item.diagnosticCatalogId)),
		[selectedItems],
	);

	const filteredCatalogs = useMemo(() => {
		const keyword = searchQuery.trim().toLowerCase();
		return catalogs.filter((catalog) => {
			if (modeFilter !== "ALL" && catalog.executionMode !== modeFilter) {
				return false;
			}
			if (!keyword) return true;
			const typeLabel = DIAGNOSTIC_TYPE_LABELS[catalog.diagnosticType];
			const modeLabel =
				DIAGNOSTIC_EXECUTION_MODE_META[catalog.executionMode].label;
			const haystack =
				`${catalog.diagnosticName} ${catalog.diagnosticCode} ${typeLabel} ${modeLabel}`.toLowerCase();
			return haystack.includes(keyword);
		});
	}, [catalogs, modeFilter, searchQuery]);

	const toggleCatalogSelection = (catalog: DiagnosticCatalogItemDto) => {
		if (mutation.isPending) return;
		setSubmitError(null);
		const currentItems = form.getFieldValue("items");
		const exists = currentItems.some(
			(item) => item.diagnosticCatalogId === catalog.diagnosticCatalogId,
		);
		if (exists) {
			if (editingCatalogId === catalog.diagnosticCatalogId) {
				setEditingCatalogId(null);
			}
			form.setFieldValue(
				"items",
				currentItems.filter(
					(item) => item.diagnosticCatalogId !== catalog.diagnosticCatalogId,
				),
			);
			return;
		}
		form.setFieldValue("items", [
			...currentItems,
			{
				diagnosticCatalogId: catalog.diagnosticCatalogId,
				executionMode: catalog.executionMode,
				clinicalIndication: "",
				externalLabName: "",
			},
		]);
	};

	const removeSelectedItem = (diagnosticCatalogId: number) => {
		if (mutation.isPending) return;
		if (editingCatalogId === diagnosticCatalogId) {
			setEditingCatalogId(null);
		}
		const currentItems = form.getFieldValue("items");
		form.setFieldValue(
			"items",
			currentItems.filter(
				(item) => item.diagnosticCatalogId !== diagnosticCatalogId,
			),
		);
	};

	const handleItemPopoverOpenChange = (
		diagnosticCatalogId: number,
		nextOpen: boolean,
	) => {
		if (!nextOpen) {
			if (editingCatalogId === diagnosticCatalogId) {
				setEditingCatalogId(null);
			}
			return;
		}
		const targetItem = form
			.getFieldValue("items")
			.find((item) => item.diagnosticCatalogId === diagnosticCatalogId);
		if (!targetItem) return;
		setEditingCatalogId(diagnosticCatalogId);
		setDraftExternalLabName(targetItem.externalLabName);
		setDraftClinicalIndication(targetItem.clinicalIndication);
		setDraftLabError(null);
		setDraftIndicationError(null);
	};

	const handleDraftExternalLabChange = (nextValue: string) => {
		setDraftExternalLabName(nextValue);
		if (
			nextValue.trim().length > ENCOUNTER_DIAGNOSTIC_EXTERNAL_LAB_MAX_LENGTH
		) {
			setDraftLabError("ชื่อห้องปฏิบัติการภายนอกต้องไม่เกิน 200 ตัวอักษร");
		} else {
			setDraftLabError(null);
		}
	};

	const handleDraftIndicationChange = (nextValue: string) => {
		setDraftClinicalIndication(nextValue);
		if (nextValue.trim().length > ENCOUNTER_DIAGNOSTIC_INDICATION_MAX_LENGTH) {
			setDraftIndicationError("ข้อบ่งชี้ทางคลินิกต้องไม่เกิน 500 ตัวอักษร");
		} else {
			setDraftIndicationError(null);
		}
	};

	const applyExternalLabDraftPreset = (labName: string) => {
		setDraftExternalLabName(labName);
		setDraftLabError(null);
	};

	const resetItemDetailsDraft = () => {
		setDraftExternalLabName("");
		setDraftClinicalIndication("");
		setDraftLabError(null);
		setDraftIndicationError(null);
	};

	const closeItemPopover = () => {
		setEditingCatalogId(null);
		setDraftLabError(null);
		setDraftIndicationError(null);
	};

	const applyItemDetailsDraft = () => {
		if (editingCatalogId === null) return;
		const currentItems = form.getFieldValue("items");
		const targetItem = currentItems.find(
			(item) => item.diagnosticCatalogId === editingCatalogId,
		);
		if (!targetItem) return;

		const trimmedLab = draftExternalLabName.trim();
		const trimmedIndication = draftClinicalIndication.trim();
		let hasError = false;

		if (targetItem.executionMode === "OUTSOURCED" && trimmedLab.length === 0) {
			setDraftLabError("กรุณาระบุชื่อห้องปฏิบัติการภายนอกสำหรับรายการส่งตรวจนอกคลินิก");
			hasError = true;
		} else if (
			trimmedLab.length > ENCOUNTER_DIAGNOSTIC_EXTERNAL_LAB_MAX_LENGTH
		) {
			setDraftLabError("ชื่อห้องปฏิบัติการภายนอกต้องไม่เกิน 200 ตัวอักษร");
			hasError = true;
		}

		if (trimmedIndication.length > ENCOUNTER_DIAGNOSTIC_INDICATION_MAX_LENGTH) {
			setDraftIndicationError("ข้อบ่งชี้ทางคลินิกต้องไม่เกิน 500 ตัวอักษร");
			hasError = true;
		}

		if (hasError) return;

		form.setFieldValue(
			"items",
			currentItems.map((item) =>
				item.diagnosticCatalogId === editingCatalogId
					? {
							...item,
							externalLabName:
								item.executionMode === "OUTSOURCED" ? trimmedLab : "",
							clinicalIndication: trimmedIndication,
						}
					: item,
			),
		);
		setSubmitError(null);
		setEditingCatalogId(null);
	};

	const estimatedSubtotal = useMemo(
		() =>
			selectedItems.reduce((sum, item) => {
				const matched = catalogById.get(item.diagnosticCatalogId);
				return sum + (matched?.unitPrice ?? 0);
			}, 0),
		[catalogById, selectedItems],
	);

	return {
		formId: "diagnostic-order-form",
		form,
		open: orderSheetOpen,
		onOpenChange: handleSheetOpenChange,
		requestClose,
		isDiscardDialogOpen,
		setIsDiscardDialogOpen,
		confirmDiscardAndClose,
		petName: encounter.petName,
		petCode: encounter.petCode,
		canManageNewOrders: capabilities.canManageNewOrders,
		searchInputRef,
		searchQuery,
		setSearchQuery,
		modeFilter,
		setModeFilter,
		modeFilterOptions: DIAGNOSTIC_CATALOG_MODE_FILTER_OPTIONS,
		modeFilterLabel:
			DIAGNOSTIC_CATALOG_MODE_FILTER_OPTIONS.find(
				(item) => item.value === modeFilter,
			)?.label ?? "ทั้งหมด",
		filteredCatalogs,
		selectedItems,
		selectedCatalogIds,
		catalogById,
		toggleCatalogSelection,
		removeSelectedItem,
		editingCatalogId,
		draftExternalLabName,
		draftClinicalIndication,
		draftIndicationLength: draftClinicalIndication.length,
		isIndicationOverLimit:
			draftClinicalIndication.trim().length >
			ENCOUNTER_DIAGNOSTIC_INDICATION_MAX_LENGTH,
		draftLabError,
		draftIndicationError,
		handleItemPopoverOpenChange,
		handleDraftExternalLabChange,
		handleDraftIndicationChange,
		applyExternalLabDraftPreset,
		resetItemDetailsDraft,
		closeItemPopover,
		applyItemDetailsDraft,
		externalLabPresets: DIAGNOSTIC_EXTERNAL_LAB_PRESETS,
		selectedCount: selectedItems.length,
		estimatedSubtotalLabel: formatDiagnosticAmountLabel(estimatedSubtotal),
		isSubmitting: mutation.isPending,
		submitError,
		clearSubmitError: () => setSubmitError(null),
	};
}
