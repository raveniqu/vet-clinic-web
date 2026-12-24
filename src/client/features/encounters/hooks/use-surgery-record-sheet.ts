import { useStore } from "@tanstack/react-form";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { useStartSurgeryRecordMutation } from "#/client/caches/encounters/mutates/start-surgery-record.mutate";
import { useUpdateSurgeryRecordNotesMutation } from "#/client/caches/encounters/mutates/update-surgery-record-notes.mutate";
import { useEncounterDetailContext } from "#/client/features/encounters/contexts/encounter-detail.context";
import { useEncounterTabSurgeryContext } from "#/client/features/encounters/contexts/encounter-tab-surgery.context";
import { focusFirstInvalidFormControl } from "#/client/features/encounters/helpers/encounter-tab-medications.helper";
import { resolveEncounterSafetyActor } from "#/client/features/encounters/helpers/encounter-tab-safety.helper";
import {
	evaluateSurgeryConsentGate,
	formatSurgeryPriceLabel,
	SURGERY_ANESTHESIA_TYPE_LABELS,
	SURGERY_PROCEDURE_CATEGORY_LABELS,
} from "#/client/features/encounters/helpers/encounter-tab-surgery.helper";
import { useEncounterSheetDiscardGuard } from "#/client/features/encounters/hooks/use-encounter-sheet-discard-guard";
import type { SurgeryRecordSheetFormValues } from "#/client/features/encounters/models/encounters-surgery-forms.model";
import { surgeryRecordSheetFormSchema } from "#/client/features/encounters/models/encounters-surgery-forms.model";
import type { AppFormSelectOption } from "#/client/shared/components/app-form";
import { useAppForm } from "#/client/shared/components/app-form";
import type {
	SurgeryAnesthesiaTypeDto,
	SurgeryProcedureCategoryDto,
} from "#/shared/schemas/encounters/encounter-enums.schema";

export function useSurgeryRecordSheet() {
	const formId = useId();
	const { merged, permissions, currentStaff } = useEncounterDetailContext();
	const {
		capabilities,
		treatmentConsents,
		surgicalServiceOptions,
		vetSelectOptions,
		assistantSelectOptions,
		surgerySheetTarget,
		closeSurgerySheet,
		openCreateConsentSheet,
	} = useEncounterTabSurgeryContext();

	const startMutation = useStartSurgeryRecordMutation();
	const updateMutation = useUpdateSurgeryRecordNotesMutation();
	const isSubmitting = startMutation.isPending || updateMutation.isPending;

	const [submitError, setSubmitError] = useState<string | null>(null);

	const { encounter } = merged.detail;
	const actor = resolveEncounterSafetyActor({
		currentStaff,
		permissions,
		fallbackVetId: encounter.veterinarianId,
	});

	const isEditMode = surgerySheetTarget?.mode === "edit";

	const grantedConsentOptions = useMemo<readonly AppFormSelectOption[]>(
		() => [
			{ value: "NONE", label: "ไม่ผูกใบยินยอม (เฉพาะกรณีที่ไม่เข้าเกณฑ์บังคับ)" },
			...treatmentConsents
				.filter((item) => item.isGranted)
				.map((item) => ({
					value: String(item.treatmentConsentId),
					label: `${item.consentNumber} · ${item.signedByName} (${item.procedureSummary})`,
				})),
		],
		[treatmentConsents],
	);

	const serviceSelectOptions = useMemo<readonly AppFormSelectOption[]>(
		() =>
			surgicalServiceOptions.map((svc) => ({
				value: String(svc.serviceCatalogId),
				label: `${svc.serviceName} (${formatSurgeryPriceLabel(svc.unitPrice)})`,
			})),
		[surgicalServiceOptions],
	);

	const procedureCategoryOptions = useMemo<readonly AppFormSelectOption[]>(
		() => [
			{
				value: "SURGERY",
				label: SURGERY_PROCEDURE_CATEGORY_LABELS.SURGERY,
			},
			{
				value: "DENTAL",
				label: SURGERY_PROCEDURE_CATEGORY_LABELS.DENTAL,
			},
			{
				value: "MINOR_PROCEDURE",
				label: SURGERY_PROCEDURE_CATEGORY_LABELS.MINOR_PROCEDURE,
			},
		],
		[],
	);

	const anesthesiaOptions = useMemo<readonly AppFormSelectOption[]>(
		() => [
			{ value: "GENERAL", label: SURGERY_ANESTHESIA_TYPE_LABELS.GENERAL },
			{ value: "SEDATION", label: SURGERY_ANESTHESIA_TYPE_LABELS.SEDATION },
			{ value: "LOCAL", label: SURGERY_ANESTHESIA_TYPE_LABELS.LOCAL },
			{ value: "NONE", label: SURGERY_ANESTHESIA_TYPE_LABELS.NONE },
		],
		[],
	);

	const form = useAppForm({
		defaultValues: {
			serviceCatalogId: "",
			procedureCategory: "SURGERY",
			procedureName: "",
			treatmentConsentId: "NONE",
			leadVeterinarianId: String(encounter.veterinarianId),
			assistantStaffId: "NONE",
			anesthesiaType: "GENERAL",
			anestheticAgentsUsed: "",
			operativeFindings: "",
			complications: "",
			recoverySummary: "",
			homeCareInstructions: "",
		} as SurgeryRecordSheetFormValues,
		validators: {
			onSubmit: surgeryRecordSheetFormSchema,
		},
		onSubmitInvalid: () => {
			focusFirstInvalidFormControl();
		},
		onSubmit: async ({ value }) => {
			if (isSubmitting || !surgerySheetTarget) return;
			setSubmitError(null);

			try {
				if (surgerySheetTarget.mode === "edit" && surgerySheetTarget.surgery) {
					await updateMutation.mutateAsync({
						encounterId: encounter.encounterId,
						actorStaffId: actor.actorStaffId,
						actorRole: actor.actorRole,
						surgeryRecordId: surgerySheetTarget.surgery.surgeryRecordId,
						assistantStaffId:
							value.assistantStaffId !== "NONE"
								? Number(value.assistantStaffId)
								: null,
						anestheticAgentsUsed: value.anestheticAgentsUsed.trim() || null,
						operativeFindings: value.operativeFindings.trim() || null,
						complications: value.complications.trim() || null,
						recoverySummary: value.recoverySummary.trim() || null,
						homeCareInstructions: value.homeCareInstructions.trim() || null,
					});
				} else {
					await startMutation.mutateAsync({
						encounterId: encounter.encounterId,
						actorStaffId: actor.actorStaffId,
						actorRole: actor.actorRole,
						serviceCatalogId: Number(value.serviceCatalogId),
						treatmentConsentId:
							value.treatmentConsentId !== "NONE"
								? Number(value.treatmentConsentId)
								: null,
						procedureCategory: value.procedureCategory,
						procedureName: value.procedureName.trim(),
						leadVeterinarianId: Number(value.leadVeterinarianId),
						assistantStaffId:
							value.assistantStaffId !== "NONE"
								? Number(value.assistantStaffId)
								: null,
						anesthesiaType: value.anesthesiaType,
						anestheticAgentsUsed: value.anestheticAgentsUsed.trim() || null,
						operativeFindings: value.operativeFindings.trim() || null,
						complications: value.complications.trim() || null,
						recoverySummary: value.recoverySummary.trim() || null,
						homeCareInstructions: value.homeCareInstructions.trim() || null,
					});
				}
				closeSurgerySheet();
			} catch (error) {
				setSubmitError(
					error instanceof Error
						? error.message
						: "ไม่สามารถบันทึกข้อมูลผ่าตัดได้ กรุณาตรวจสอบข้อมูลอีกครั้ง",
				);
			}
		},
	});

	const isFormDirty = useStore(form.store, (state) => state.isDirty);
	const selectedServiceCatalogId = useStore(
		form.store,
		(state) => state.values.serviceCatalogId,
	);
	const selectedCategory = useStore(
		form.store,
		(state) => state.values.procedureCategory,
	);
	const selectedAnesthesia = useStore(
		form.store,
		(state) => state.values.anesthesiaType,
	);
	const selectedConsentId = useStore(
		form.store,
		(state) => state.values.treatmentConsentId,
	);
	const prevServiceCatalogIdRef = useRef<string>("");

	useEffect(() => {
		if (!surgerySheetTarget) {
			prevServiceCatalogIdRef.current = "";
			return;
		}
		if (surgerySheetTarget.mode === "edit") return;
		if (!selectedServiceCatalogId) return;
		if (prevServiceCatalogIdRef.current === "") {
			prevServiceCatalogIdRef.current = selectedServiceCatalogId;
			return;
		}
		if (prevServiceCatalogIdRef.current !== selectedServiceCatalogId) {
			prevServiceCatalogIdRef.current = selectedServiceCatalogId;
			const found = surgicalServiceOptions.find(
				(svc) => String(svc.serviceCatalogId) === selectedServiceCatalogId,
			);
			if (found) {
				form.setFieldValue("procedureCategory", found.defaultProcedureCategory);
				form.setFieldValue("procedureName", found.serviceName);
				form.setFieldValue(
					"anesthesiaType",
					found.defaultProcedureCategory === "MINOR_PROCEDURE"
						? "LOCAL"
						: "GENERAL",
				);
			}
		}
	}, [
		form,
		selectedServiceCatalogId,
		surgerySheetTarget,
		surgicalServiceOptions,
	]);

	useEffect(() => {
		if (!surgerySheetTarget) return;
		setSubmitError(null);

		if (surgerySheetTarget.mode === "edit" && surgerySheetTarget.surgery) {
			const existing = surgerySheetTarget.surgery;
			form.reset({
				serviceCatalogId: String(existing.serviceCatalogId),
				procedureCategory: existing.procedureCategory,
				procedureName: existing.procedureName,
				treatmentConsentId:
					existing.treatmentConsentId !== null
						? String(existing.treatmentConsentId)
						: "NONE",
				leadVeterinarianId: String(existing.leadVeterinarianId),
				assistantStaffId:
					existing.assistantStaffId !== null
						? String(existing.assistantStaffId)
						: "NONE",
				anesthesiaType: existing.anesthesiaType,
				anestheticAgentsUsed: existing.anestheticAgentsUsed ?? "",
				operativeFindings: existing.operativeFindings ?? "",
				complications: existing.complications ?? "",
				recoverySummary: existing.recoverySummary ?? "",
				homeCareInstructions: existing.homeCareInstructions ?? "",
			});
			return;
		}

		const firstGrantedConsent = treatmentConsents.find(
			(item) => item.isGranted,
		);
		const preferredService =
			surgicalServiceOptions.find((svc) =>
				encounter.encounterType === "DENTAL"
					? svc.defaultProcedureCategory === "DENTAL"
					: svc.defaultProcedureCategory === "SURGERY",
			) ?? surgicalServiceOptions[0];

		const defaultCategory: SurgeryProcedureCategoryDto =
			encounter.encounterType === "DENTAL"
				? "DENTAL"
				: (preferredService?.defaultProcedureCategory ?? "SURGERY");

		const defaultAnesthesia: SurgeryAnesthesiaTypeDto =
			defaultCategory === "MINOR_PROCEDURE" ? "LOCAL" : "GENERAL";

		const firstAssistant = assistantSelectOptions.find(
			(item) => item.value !== "NONE",
		);
		const initialServiceId = preferredService
			? String(preferredService.serviceCatalogId)
			: "";
		prevServiceCatalogIdRef.current = initialServiceId;

		form.reset({
			serviceCatalogId: initialServiceId,
			procedureCategory: defaultCategory,
			procedureName:
				preferredService?.serviceName ?? encounter.chiefComplaint?.trim() ?? "",
			treatmentConsentId: firstGrantedConsent
				? String(firstGrantedConsent.treatmentConsentId)
				: "NONE",
			leadVeterinarianId: String(encounter.veterinarianId),
			assistantStaffId: firstAssistant?.value ?? "NONE",
			anesthesiaType: defaultAnesthesia,
			anestheticAgentsUsed: "",
			operativeFindings: "",
			complications: "",
			recoverySummary: "",
			homeCareInstructions: "",
		});
	}, [
		assistantSelectOptions,
		encounter.chiefComplaint,
		encounter.encounterType,
		encounter.veterinarianId,
		form,
		surgerySheetTarget,
		surgicalServiceOptions,
		treatmentConsents,
	]);

	const consentGate = useMemo(
		() =>
			evaluateSurgeryConsentGate({
				encounter,
				allergyRecords: merged.allergyRecords,
				procedureCategory: selectedCategory,
				anesthesiaType: selectedAnesthesia,
			}),
		[encounter, merged.allergyRecords, selectedAnesthesia, selectedCategory],
	);

	const isBlockedByMissingConsent =
		!isEditMode && consentGate.requiresConsent && selectedConsentId === "NONE";

	const discardGuard = useEncounterSheetDiscardGuard({
		isDirty: isFormDirty,
		isSubmitting,
		onClose: closeSurgerySheet,
	});

	return {
		open: Boolean(surgerySheetTarget),
		isEditMode,
		surgeryNumber: surgerySheetTarget?.surgery?.surgeryNumber ?? null,
		formId,
		form,
		encounter,
		serviceSelectOptions,
		procedureCategoryOptions,
		anesthesiaOptions,
		grantedConsentOptions,
		vetSelectOptions,
		assistantSelectOptions,
		consentGate,
		isBlockedByMissingConsent,
		canManageSurgery: capabilities.canManageSurgeryRecords,
		canSwitchToConsent: capabilities.canManageConsents,
		switchToCreateConsent: () => openCreateConsentSheet(),
		submitError,
		isSubmitting,
		...discardGuard,
	};
}
