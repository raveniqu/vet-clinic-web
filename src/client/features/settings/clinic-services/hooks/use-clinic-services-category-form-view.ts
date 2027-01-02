import type { ChangeEvent, FormEvent } from "react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useCreateServiceCategoryMutation } from "#/client/caches/core/mutates/create-service-category.mutate";
import { createServiceCategoryInputSchema } from "#/shared/schemas/core/core-inputs.schema";
import { useClinicServicesBrowserContext } from "../contexts/clinic-services-browser.context";
import { CLINIC_SERVICE_CATEGORY_FORM_ID } from "../models/clinic-services.model";

interface CategoryFormState {
	readonly categoryName: string;
	readonly parentCategoryId: string;
	readonly description: string;
}

function buildCreateBaselineState(
	defaultParentCategoryId: number | null,
	firstRootOptionId: string,
): CategoryFormState {
	return {
		categoryName: "",
		parentCategoryId:
			defaultParentCategoryId !== null
				? String(defaultParentCategoryId)
				: firstRootOptionId,
		description: "",
	};
}

export function useClinicServicesCategoryFormView() {
	const {
		currentView,
		categories,
		serviceEditResetNonce,
		setIsDetailFormDirty,
		setIsDetailFormPending,
		forcePopOrCloseAfterSave,
		requestNavigateBackInSheet,
		expandCategory,
	} = useClinicServicesBrowserContext();

	const createMutation = useCreateServiceCategoryMutation();
	const isPending = createMutation.isPending;

	useEffect(() => {
		setIsDetailFormPending(isPending);
	}, [isPending, setIsDetailFormPending]);

	useEffect(
		() => () => {
			setIsDetailFormPending(false);
		},
		[setIsDetailFormPending],
	);

	const defaultParentId =
		currentView?.kind === "category-create"
			? currentView.defaultParentCategoryId
			: null;

	const firstRootOptionId = useMemo(() => {
		const firstRoot = categories
			.filter((cat) => cat.parentCategoryId === null && !cat.isCustom)
			.sort((a, b) => a.displayOrder - b.displayOrder)[0];
		return firstRoot ? String(firstRoot.serviceCategoryId) : "1";
	}, [categories]);

	const [baseline, setBaseline] = useState<CategoryFormState>(() =>
		buildCreateBaselineState(defaultParentId, firstRootOptionId),
	);
	const [formState, setFormState] = useState<CategoryFormState>(baseline);
	const [errorMessage, setErrorMessage] = useState<string | null>(null);

	const syncedViewSignatureRef = useRef<string>("");
	const viewSignature = `${currentView?.kind ?? "none"}:${defaultParentId ?? "new"}`;

	useEffect(() => {
		if (syncedViewSignatureRef.current === viewSignature) return;
		syncedViewSignatureRef.current = viewSignature;
		const nextBaseline = buildCreateBaselineState(
			defaultParentId,
			firstRootOptionId,
		);
		setBaseline(nextBaseline);
		setFormState(nextBaseline);
		setErrorMessage(null);
	}, [defaultParentId, firstRootOptionId, viewSignature]);

	const lastResetNonceRef = useRef(serviceEditResetNonce);
	useEffect(() => {
		if (lastResetNonceRef.current === serviceEditResetNonce) return;
		lastResetNonceRef.current = serviceEditResetNonce;
		setFormState(baseline);
		setErrorMessage(null);
	}, [baseline, serviceEditResetNonce]);

	const isDirty = useMemo(
		() =>
			formState.categoryName !== baseline.categoryName ||
			formState.parentCategoryId !== baseline.parentCategoryId ||
			formState.description !== baseline.description,
		[baseline, formState],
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

	const handleCategoryNameChange = useCallback(
		(event: ChangeEvent<HTMLInputElement>) => {
			const nextName = event.target.value;
			setFormState((prev) => ({ ...prev, categoryName: nextName }));
			setErrorMessage(null);
		},
		[],
	);

	const handleDescriptionChange = useCallback(
		(event: ChangeEvent<HTMLTextAreaElement>) => {
			const nextDescription = event.target.value;
			setFormState((prev) => ({ ...prev, description: nextDescription }));
			setErrorMessage(null);
		},
		[],
	);

	const handleSubmit = useCallback(
		async (event: FormEvent<HTMLFormElement>) => {
			event.preventDefault();
			event.stopPropagation();

			const parsedParentId =
				formState.parentCategoryId.trim().length > 0
					? Number(formState.parentCategoryId)
					: null;
			const parsed = createServiceCategoryInputSchema.safeParse({
				categoryName: formState.categoryName,
				description: formState.description.trim() || null,
				parentCategoryId: parsedParentId,
			});
			if (!parsed.success) {
				setErrorMessage(
					parsed.error.issues[0]?.message ?? "ข้อมูลหมวดบริการไม่ถูกต้อง",
				);
				return;
			}
			setErrorMessage(null);
			try {
				await createMutation.mutateAsync(parsed.data);
				expandCategory(parsed.data.parentCategoryId);
				forcePopOrCloseAfterSave();
			} catch (error) {
				setErrorMessage(
					error instanceof Error ? error.message : "ไม่สามารถสร้างหมวดหมู่ได้",
				);
			}
		},
		[createMutation, expandCategory, forcePopOrCloseAfterSave, formState],
	);

	return {
		formId: CLINIC_SERVICE_CATEGORY_FORM_ID,
		formState,
		errorMessage,
		isPending,
		handleCategoryNameChange,
		handleDescriptionChange,
		handleSubmit,
		handleCancel: requestNavigateBackInSheet,
	};
}
