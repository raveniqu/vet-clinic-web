import type { ChangeEvent, FormEvent } from "react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useCreateServiceCategoryMutation } from "#/client/caches/core/mutates/create-service-category.mutate";
import { useUpdateServiceCategoryMutation } from "#/client/caches/core/mutates/update-service-category.mutate";
import type { CoreActiveStatusDto } from "#/shared/schemas/core/core-enums.schema";
import { standardServiceCategoryCodeSchema } from "#/shared/schemas/core/core-enums.schema";
import {
	createServiceCategoryInputSchema,
	updateServiceCategoryInputSchema,
} from "#/shared/schemas/core/core-inputs.schema";
import { useClinicServicesBrowserContext } from "../contexts/clinic-services-browser.context";
import {
	getNextDisplayOrder,
	isStandardSystemCategory,
	sanitizeIntegerInput,
} from "../helpers/clinic-services.helper";
import {
	CATEGORY_STATUS_OPTIONS,
	CLINIC_SERVICE_CATEGORY_FORM_ID,
} from "../models/clinic-services.model";

interface CategoryFormState {
	readonly categoryName: string;
	readonly parentCategoryId: string;
	readonly description: string;
	readonly displayOrder: string;
	readonly status: CoreActiveStatusDto;
}

function buildBaselineState(params: {
	isEdit: boolean;
	editingCategoryId: number | null;
	defaultParentCategoryId: number | null;
	firstRootOptionId: string;
	categories: ReturnType<typeof useClinicServicesBrowserContext>["categories"];
}): CategoryFormState {
	const {
		isEdit,
		editingCategoryId,
		defaultParentCategoryId,
		firstRootOptionId,
		categories,
	} = params;

	if (isEdit && editingCategoryId !== null) {
		const target = categories.find(
			(cat) => cat.serviceCategoryId === editingCategoryId,
		);
		if (target) {
			return {
				categoryName: target.categoryName,
				parentCategoryId:
					target.parentCategoryId !== null
						? String(target.parentCategoryId)
						: "",
				description: target.description ?? "",
				displayOrder: String(target.displayOrder),
				status: target.status,
			};
		}
	}

	return {
		categoryName: "",
		parentCategoryId:
			defaultParentCategoryId !== null
				? String(defaultParentCategoryId)
				: firstRootOptionId,
		description: "",
		displayOrder: String(getNextDisplayOrder(categories)),
		status: "ACTIVE",
	};
}

export function useClinicServicesCategoryFormView() {
	const {
		currentView,
		categories,
		serviceEditResetNonce,
		isDetailFormEditing,
		setIsDetailFormDirty,
		setIsDetailFormPending,
		forcePopOrCloseAfterSave,
		completeDetailEditSave,
		requestNavigateBackInSheet,
		expandCategory,
	} = useClinicServicesBrowserContext();

	const createMutation = useCreateServiceCategoryMutation();
	const updateMutation = useUpdateServiceCategoryMutation();
	const isPending = createMutation.isPending || updateMutation.isPending;

	useEffect(() => {
		setIsDetailFormPending(isPending);
	}, [isPending, setIsDetailFormPending]);

	useEffect(
		() => () => {
			setIsDetailFormPending(false);
		},
		[setIsDetailFormPending],
	);

	const isEdit = currentView?.kind === "category-edit";
	const editCategoryId =
		currentView?.kind === "category-edit" ? currentView.categoryId : null;
	const defaultParentId =
		currentView?.kind === "category-create"
			? currentView.defaultParentCategoryId
			: null;

	const editingCategory = useMemo(
		() =>
			editCategoryId !== null
				? (categories.find((cat) => cat.serviceCategoryId === editCategoryId) ??
					null)
				: null,
		[categories, editCategoryId],
	);

	const isStandardRoot = editingCategory
		? isStandardSystemCategory(editingCategory)
		: false;

	const standardRootOptions = useMemo(
		() =>
			categories
				.filter(
					(cat) =>
						cat.parentCategoryId === null &&
						standardServiceCategoryCodeSchema.safeParse(cat.categoryCode)
							.success &&
						cat.serviceCategoryId !== editCategoryId,
				)
				.sort((a, b) => a.displayOrder - b.displayOrder)
				.map((cat) => ({
					value: String(cat.serviceCategoryId),
					label: cat.categoryName,
				})),
		[categories, editCategoryId],
	);

	const firstRootOptionId = standardRootOptions[0]?.value ?? "1";

	const [baseline, setBaseline] = useState<CategoryFormState>(() =>
		buildBaselineState({
			isEdit,
			editingCategoryId: editCategoryId,
			defaultParentCategoryId: defaultParentId,
			firstRootOptionId,
			categories,
		}),
	);
	const [formState, setFormState] = useState<CategoryFormState>(baseline);
	const [errorMessage, setErrorMessage] = useState<string | null>(null);

	const syncedViewSignatureRef = useRef<string>("");
	const viewSignature = `${currentView?.kind ?? "none"}:${editCategoryId ?? defaultParentId ?? "new"}`;

	useEffect(() => {
		if (syncedViewSignatureRef.current === viewSignature) return;
		syncedViewSignatureRef.current = viewSignature;
		const nextBaseline = buildBaselineState({
			isEdit,
			editingCategoryId: editCategoryId,
			defaultParentCategoryId: defaultParentId,
			firstRootOptionId,
			categories,
		});
		setBaseline(nextBaseline);
		setFormState(nextBaseline);
		setErrorMessage(null);
	}, [
		categories,
		defaultParentId,
		editCategoryId,
		firstRootOptionId,
		isEdit,
		viewSignature,
	]);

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
			formState.description !== baseline.description ||
			formState.displayOrder !== baseline.displayOrder ||
			formState.status !== baseline.status,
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

	const handleDisplayOrderChange = useCallback(
		(event: ChangeEvent<HTMLInputElement>) => {
			const nextOrder = sanitizeIntegerInput(event.target.value).slice(0, 5);
			setFormState((prev) => ({ ...prev, displayOrder: nextOrder }));
			setErrorMessage(null);
		},
		[],
	);

	const handleStatusChange = useCallback((selected: string) => {
		if (selected === "ACTIVE" || selected === "INACTIVE") {
			setFormState((prev) => ({ ...prev, status: selected }));
			setErrorMessage(null);
		}
	}, []);

	const handleSubmit = useCallback(
		async (event: FormEvent<HTMLFormElement>) => {
			event.preventDefault();
			event.stopPropagation();

			const trimmedOrder = formState.displayOrder.trim();
			if (trimmedOrder.length === 0) {
				setErrorMessage("กรุณาระบุลำดับแสดงผล (ตัวเลขตั้งแต่ 0 ขึ้นไป)");
				return;
			}
			const parsedOrder = Number(trimmedOrder);

			if (!isEdit) {
				const parsedParentId =
					formState.parentCategoryId.trim().length > 0
						? Number(formState.parentCategoryId)
						: null;
				const parsed = createServiceCategoryInputSchema.safeParse({
					categoryName: formState.categoryName,
					description: formState.description.trim() || null,
					parentCategoryId: parsedParentId,
					displayOrder: parsedOrder,
					status: "ACTIVE",
				});
				if (!parsed.success) {
					setErrorMessage(
						parsed.error.issues[0]?.message ?? "ข้อมูลหมวดบริการไม่ถูกต้อง",
					);
					return;
				}
				setErrorMessage(null);
				try {
					const createdCategory = await createMutation.mutateAsync(parsed.data);
					if (createdCategory.parentCategoryId !== null) {
						expandCategory(createdCategory.parentCategoryId);
					}
					forcePopOrCloseAfterSave();
				} catch (error) {
					setErrorMessage(
						error instanceof Error ? error.message : "ไม่สามารถสร้างหมวดหมู่ได้",
					);
				}
				return;
			}

			if (!editingCategory) return;

			const resolvedParentId = isStandardRoot
				? null
				: formState.parentCategoryId.trim().length > 0
					? Number(formState.parentCategoryId)
					: null;

			const parsedUpdate = updateServiceCategoryInputSchema.safeParse({
				serviceCategoryId: editingCategory.serviceCategoryId,
				categoryName: formState.categoryName,
				description: formState.description.trim() || null,
				parentCategoryId: resolvedParentId,
				displayOrder: parsedOrder,
				status: isStandardRoot ? editingCategory.status : formState.status,
			});

			if (!parsedUpdate.success) {
				setErrorMessage(
					parsedUpdate.error.issues[0]?.message ?? "ข้อมูลหมวดบริการไม่ถูกต้อง",
				);
				return;
			}

			setErrorMessage(null);
			try {
				const updatedCategory = await updateMutation.mutateAsync(
					parsedUpdate.data,
				);
				if (
					updatedCategory.parentCategoryId !== null &&
					updatedCategory.parentCategoryId !== editingCategory.parentCategoryId
				) {
					expandCategory(updatedCategory.parentCategoryId);
				}
				const nextBaseline = buildBaselineState({
					isEdit: true,
					editingCategoryId: updatedCategory.serviceCategoryId,
					defaultParentCategoryId: null,
					firstRootOptionId,
					categories: [updatedCategory],
				});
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
			completeDetailEditSave,
			createMutation,
			editingCategory,
			expandCategory,
			firstRootOptionId,
			forcePopOrCloseAfterSave,
			formState,
			isEdit,
			isStandardRoot,
			updateMutation,
		],
	);

	return {
		formId: CLINIC_SERVICE_CATEGORY_FORM_ID,
		isEdit,
		isStandardRoot,
		editingCategory,
		formState,
		standardRootOptions,
		statusOptions: CATEGORY_STATUS_OPTIONS,
		errorMessage,
		isDirty,
		isPending,
		isFormDisabled: (isEdit && !isDetailFormEditing) || isPending,
		handleCategoryNameChange,
		handleParentCategoryChange,
		handleDescriptionChange,
		handleDisplayOrderChange,
		handleStatusChange,
		handleSubmit,
		handleCancel: requestNavigateBackInSheet,
	};
}
