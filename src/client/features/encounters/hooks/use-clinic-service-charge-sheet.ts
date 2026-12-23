import { useStore } from "@tanstack/react-form";
import { useEffect, useMemo, useState } from "react";
import { useAddEncounterClinicServiceMutation } from "#/client/caches/encounters/mutates/add-encounter-clinic-service.mutate";
import { useEncounterDetailContext } from "#/client/features/encounters/contexts/encounter-detail.context";
import { useEncounterTabMedicationsContext } from "#/client/features/encounters/contexts/encounter-tab-medications.context";
import {
	focusFirstInvalidFormControl,
	formatEstimatedSubtotalBaht,
} from "#/client/features/encounters/helpers/encounter-tab-medications.helper";
import { resolveEncounterSafetyActor } from "#/client/features/encounters/helpers/encounter-tab-safety.helper";
import {
	clinicServiceChargeFormSchema,
	INITIAL_CLINIC_SERVICE_CHARGE_FORM_VALUES,
} from "#/client/features/encounters/models/encounters-medications-forms.model";
import type { AppFormSelectOption } from "#/client/shared/components/app-form";
import { useAppForm } from "#/client/shared/components/app-form";

export function useClinicServiceChargeSheet() {
	const { merged, permissions, currentStaff } = useEncounterDetailContext();
	const {
		capabilities,
		clinicServiceOptions,
		serviceSheetOpen,
		setServiceSheetOpen,
	} = useEncounterTabMedicationsContext();
	const mutation = useAddEncounterClinicServiceMutation();
	const [submitError, setSubmitError] = useState<string | null>(null);

	const { encounter } = merged.detail;

	const form = useAppForm({
		defaultValues: INITIAL_CLINIC_SERVICE_CHARGE_FORM_VALUES,
		validators: {
			onSubmit: clinicServiceChargeFormSchema,
		},
		onSubmitInvalid: () => {
			focusFirstInvalidFormControl();
		},
		onSubmit: async ({ value }) => {
			if (!capabilities.canManageOrders || mutation.isPending) return;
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
					serviceCatalogId: Number(value.serviceCatalogId),
					quantity: Number(value.quantity),
					notes: value.notes.trim() || null,
				});
				setServiceSheetOpen(false);
			} catch (error) {
				setSubmitError(
					error instanceof Error
						? error.message
						: "ไม่สามารถเพิ่มรายการค่าบริการได้ กรุณาลองใหม่อีกครั้ง",
				);
			}
		},
	});

	useEffect(() => {
		if (!serviceSheetOpen) return;
		setSubmitError(null);
		form.reset(INITIAL_CLINIC_SERVICE_CHARGE_FORM_VALUES);
	}, [form, serviceSheetOpen]);

	const selectedCatalogId = useStore(
		form.store,
		(state) => state.values.serviceCatalogId,
	);
	const quantityText = useStore(form.store, (state) => state.values.quantity);

	const selectedService = useMemo(
		() =>
			clinicServiceOptions.find((item) => item.key === selectedCatalogId) ??
			null,
		[clinicServiceOptions, selectedCatalogId],
	);

	const serviceSelectOptions = useMemo<readonly AppFormSelectOption[]>(
		() =>
			clinicServiceOptions.map((item) => ({
				value: item.key,
				label: `${item.serviceName} (${formatEstimatedSubtotalBaht(item.unitPrice)})`,
			})),
		[clinicServiceOptions],
	);

	const estimatedLineTotalLabel = useMemo(() => {
		if (!selectedService) return null;
		const parsedQty = Number(quantityText);
		if (!Number.isFinite(parsedQty) || parsedQty <= 0) return null;
		return formatEstimatedSubtotalBaht(selectedService.unitPrice * parsedQty);
	}, [quantityText, selectedService]);

	const handleOpenChange = (nextOpen: boolean) => {
		if (mutation.isPending && !nextOpen) return;
		setServiceSheetOpen(nextOpen);
	};

	return {
		formId: "clinic-service-charge-form",
		form,
		open: serviceSheetOpen,
		onOpenChange: handleOpenChange,
		petName: encounter.petName,
		petCode: encounter.petCode,
		serviceSelectOptions,
		selectedService,
		estimatedLineTotalLabel,
		isSubmitting: mutation.isPending,
		submitError,
		clearSubmitError: () => setSubmitError(null),
	};
}
