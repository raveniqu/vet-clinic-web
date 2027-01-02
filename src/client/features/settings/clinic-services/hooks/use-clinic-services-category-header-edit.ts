import type { ChangeEvent, FormEvent, KeyboardEvent } from "react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useUpdateServiceCategoryMutation } from "#/client/caches/core/mutates/update-service-category.mutate";
import { updateServiceCategoryInputSchema } from "#/shared/schemas/core/core-inputs.schema";
import type { ServiceCategoryDto } from "#/shared/schemas/core/core-responses.schema";
import { useClinicServicesBrowserContext } from "../contexts/clinic-services-browser.context";
import { isStandardSystemCategory } from "../helpers/clinic-services.helper";
import { CLINIC_SERVICE_CATEGORY_FORM_ID } from "../models/clinic-services.model";

interface CategoryHeaderEditState {
	readonly categoryName: string;
	readonly parentCategoryId: string;
	readonly description: string;
}

function buildCategoryEditState(
	category: ServiceCategoryDto | null,
): CategoryHeaderEditState {
	if (!category) {
		return {
			categoryName: "",
			parentCategoryId: "",
			description: "",
		};
	}

	return {
		categoryName: category.categoryName,
		parentCategoryId:
			category.parentCategoryId !== null
				? String(category.parentCategoryId)
				: "",
		description: category.description ?? "",
	};
}

export function useClinicServicesCategoryHeaderEdit() {
	const {
		currentView,
		categories,
		serviceEditResetNonce,
		setIsDetailFormDirty,
		setIsDetailFormPending,
		completeDetailEditSave,
		requestCancelDetailEdit,
		expandCategory,
	} = useClinicServicesBrowserContext();

	const updateMutation = useUpdateServiceCategoryMutation();
	const isPending = updateMutation.isPending;

	useEffect(() => {
		setIsDetailFormPending(isPending);
	}, [isPending, setIsDetailFormPending]);

	useEffect(
		() => () => {
			setIsDetailFormPending(false);
		},
		[setIsDetailFormPending],
	);

	const categoryId =
		currentView?.kind === "category-services" ? currentView.categoryId : null;

	const category = useMemo(
		() =>
			categoryId !== null
				? (categories.find((cat) => cat.serviceCategoryId === categoryId) ??
					null)
				: null,
		[categories, categoryId],
	);

	const isStandardRoot = category ? isStandardSystemCategory(category) : false;

	const standardRootOptions = useMemo(
		() =>
			categories
				.filter(
					(cat) =>
						cat.parentCategoryId === null &&
						!cat.isCustom &&
						cat.serviceCategoryId !== categoryId,
				)
				.sort((a, b) => a.displayOrder - b.displayOrder)
				.map((cat) => ({
					value: String(cat.serviceCategoryId),
					label: cat.categoryName,
				})),
		[categories, categoryId],
	);

	const [baseline, setBaseline] = useState<CategoryHeaderEditState>(() =>
		buildCategoryEditState(category),
	);
	const [formState, setFormState] = useState<CategoryHeaderEditState>(baseline);
	const [errorMessage, setErrorMessage] = useState<string | null>(null);

	const syncedCategoryIdRef = useRef<number | null>(categoryId);
	useEffect(() => {
		if (syncedCategoryIdRef.current === categoryId) return;
		syncedCategoryIdRef.current = categoryId;
		const nextBaseline = buildCategoryEditState(category);
		setBaseline(nextBaseline);
		setFormState(nextBaseline);
		setErrorMessage(null);
	}, [category, categoryId]);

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

	const handleParentCategoryChange = useCallback((value: string | null) => {
		if (value === null) return;
		setFormState((prev) => ({ ...prev, parentCategoryId: value }));
		setErrorMessage(null);
	}, []);

	const handleDescriptionChange = useCallback(
		(event: ChangeEvent<HTMLTextAreaElement>) => {
			const nextDescription = event.target.value;
			setFormState((prev) => ({ ...prev, description: nextDescription }));
			setErrorMessage(null);
		},
		[],
	);

	const handleEditKeyDown = useCallback(
		(event: KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>) => {
			if (event.nativeEvent.isComposing) return;
			if (event.key === "Escape") {
				event.preventDefault();
				event.stopPropagation();
				requestCancelDetailEdit();
			}
		},
		[requestCancelDetailEdit],
	);

	const handleSubmit = useCallback(
		async (event: FormEvent<HTMLFormElement>) => {
			event.preventDefault();
			event.stopPropagation();

			if (!category) return;

			const resolvedParentId = isStandardRoot
				? null
				: formState.parentCategoryId.trim().length > 0
					? Number(formState.parentCategoryId)
					: null;

			const parsedUpdate = updateServiceCategoryInputSchema.safeParse({
				serviceCategoryId: category.serviceCategoryId,
				categoryName: formState.categoryName,
				description: formState.description.trim() || null,
				parentCategoryId: resolvedParentId,
			});

			if (!parsedUpdate.success) {
				setErrorMessage(
					parsedUpdate.error.issues[0]?.message ?? "ข้อมูลหมวดบริการไม่ถูกต้อง",
				);
				return;
			}

			setErrorMessage(null);
			try {
				await updateMutation.mutateAsync(parsedUpdate.data);
				if (
					parsedUpdate.data.parentCategoryId !== null &&
					parsedUpdate.data.parentCategoryId !== category.parentCategoryId
				) {
					expandCategory(parsedUpdate.data.parentCategoryId);
				}
				const nextBaseline: CategoryHeaderEditState = {
					categoryName: parsedUpdate.data.categoryName,
					parentCategoryId:
						parsedUpdate.data.parentCategoryId !== null
							? String(parsedUpdate.data.parentCategoryId)
							: "",
					description: parsedUpdate.data.description ?? "",
				};
				setBaseline(nextBaseline);
				setFormState(nextBaseline);
				completeDetailEditSave();
			} catch (error) {
				setErrorMessage(
					error instanceof Error ? error.message : "ไม่สามารถบันทึกหมวดหมู่ได้",
				);
			}
		},
		[
			category,
			completeDetailEditSave,
			expandCategory,
			formState,
			isStandardRoot,
			updateMutation,
		],
	);

	return {
		formId: CLINIC_SERVICE_CATEGORY_FORM_ID,
		category,
		isStandardRoot,
		formState,
		standardRootOptions,
		errorMessage,
		isDirty,
		isPending,
		handleCategoryNameChange,
		handleParentCategoryChange,
		handleDescriptionChange,
		handleEditKeyDown,
		handleSubmit,
		handleCancelEdit: requestCancelDetailEdit,
	};
}
