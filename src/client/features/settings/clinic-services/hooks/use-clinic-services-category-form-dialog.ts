import type { ChangeEvent, FormEvent } from "react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useCreateServiceCategoryMutation } from "#/client/caches/core/mutates/create-service-category.mutate";
import { useUpdateServiceCategoryMutation } from "#/client/caches/core/mutates/update-service-category.mutate";
import { getUserFriendlyErrorMessage } from "#/client/shared/helpers/rpc-error";
import {
	createServiceCategoryInputSchema,
	updateServiceCategoryInputSchema,
} from "#/shared/schemas/core/core-inputs.schema";
import { useClinicServicesCreateFormContext } from "../contexts/clinic-services-create-form.context";
import { useClinicServicesDataContext } from "../contexts/clinic-services-data.context";
import {
	useClinicServicesDialogsActionsContext,
	useClinicServicesDialogsStateContext,
} from "../contexts/clinic-services-dialogs.context";
import { useClinicServicesFilterContext } from "../contexts/clinic-services-filter.context";
import { isStandardSystemCategory } from "../helpers/clinic-services.helper";
import { CLINIC_SERVICE_CATEGORY_FORM_ID } from "../models/clinic-services.model";

interface CategoryDialogFormState {
	readonly categoryName: string;
	readonly parentCategoryId: string;
	readonly description: string;
}

type CategoryDialogErrorField =
	| "categoryName"
	| "parentCategoryId"
	| "description"
	| "form";

interface StandardRootOption {
	readonly value: string;
	readonly label: string;
}

function resolveDefaultParentId(
	preferredParentId: number | null,
	options: readonly StandardRootOption[],
): string {
	const preferredValue =
		preferredParentId !== null ? String(preferredParentId) : "";
	if (options.some((option) => option.value === preferredValue)) {
		return preferredValue;
	}
	return options[0]?.value ?? "";
}

function resolveErrorField(
	pathKey: PropertyKey | undefined,
): CategoryDialogErrorField {
	if (
		pathKey === "categoryName" ||
		pathKey === "parentCategoryId" ||
		pathKey === "description"
	) {
		return pathKey;
	}
	return "form";
}

export function useClinicServicesCategoryFormDialog() {
	const { categoriesById, roots } = useClinicServicesDataContext();
	const { expandCategory } = useClinicServicesFilterContext();
	const { categoryDialog } = useClinicServicesDialogsStateContext();
	const { closeCategoryDialog } = useClinicServicesDialogsActionsContext();
	const { setFieldValue } = useClinicServicesCreateFormContext();

	const createMutation = useCreateServiceCategoryMutation();
	const updateMutation = useUpdateServiceCategoryMutation();
	const isPending = createMutation.isPending || updateMutation.isPending;

	const isEditMode = categoryDialog?.mode === "edit";
	const createSource =
		categoryDialog?.mode === "create" ? categoryDialog.source : null;

	const editingCategory =
		categoryDialog?.mode === "edit"
			? (categoriesById.get(categoryDialog.categoryId) ?? null)
			: null;

	const isOpen =
		categoryDialog !== null &&
		(categoryDialog.mode === "create" || editingCategory !== null);

	const isStandardRoot = editingCategory
		? isStandardSystemCategory(editingCategory)
		: false;

	const standardRootOptions = useMemo<readonly StandardRootOption[]>(
		() =>
			roots
				.filter(
					(cat) =>
						!cat.isCustom &&
						cat.serviceCategoryId !== editingCategory?.serviceCategoryId,
				)
				.map((cat) => ({
					value: String(cat.serviceCategoryId),
					label: cat.categoryName,
				})),
		[roots, editingCategory?.serviceCategoryId],
	);

	const [baseline, setBaseline] = useState<CategoryDialogFormState>({
		categoryName: "",
		parentCategoryId: "",
		description: "",
	});
	const [formState, setFormState] = useState<CategoryDialogFormState>(baseline);
	const [errorMessage, setErrorMessage] = useState<string | null>(null);
	const [errorField, setErrorField] = useState<CategoryDialogErrorField | null>(
		null,
	);

	const syncSignatureRef = useRef<string>("");
	useEffect(() => {
		if (!isOpen || !categoryDialog) {
			syncSignatureRef.current = "";
			setErrorMessage(null);
			setErrorField(null);
			return;
		}

		const signature =
			categoryDialog.mode === "edit"
				? editingCategory
					? `edit:${editingCategory.serviceCategoryId}`
					: ""
				: `create:${categoryDialog.source}:${categoryDialog.defaultParentCategoryId ?? "first"}`;

		if (!signature || syncSignatureRef.current === signature) return;
		syncSignatureRef.current = signature;

		const nextBaseline: CategoryDialogFormState =
			categoryDialog.mode === "edit" && editingCategory
				? {
						categoryName: editingCategory.categoryName,
						parentCategoryId:
							editingCategory.parentCategoryId !== null
								? String(editingCategory.parentCategoryId)
								: "",
						description: editingCategory.description ?? "",
					}
				: {
						categoryName: "",
						parentCategoryId: resolveDefaultParentId(
							categoryDialog.mode === "create"
								? categoryDialog.defaultParentCategoryId
								: null,
							standardRootOptions,
						),
						description: "",
					};

		setBaseline(nextBaseline);
		setFormState(nextBaseline);
		setErrorMessage(null);
		setErrorField(null);
	}, [categoryDialog, editingCategory, isOpen, standardRootOptions]);

	const isDirty = useMemo(
		() =>
			formState.categoryName !== baseline.categoryName ||
			formState.parentCategoryId !== baseline.parentCategoryId ||
			formState.description !== baseline.description,
		[baseline, formState],
	);

	const handleCategoryNameChange = useCallback(
		(event: ChangeEvent<HTMLInputElement>) => {
			const nextName = event.target.value;
			setFormState((prev) => ({ ...prev, categoryName: nextName }));
			setErrorMessage(null);
			setErrorField(null);
		},
		[],
	);

	const handleParentCategoryChange = useCallback((value: string | null) => {
		if (value === null) return;
		setFormState((prev) => ({ ...prev, parentCategoryId: value }));
		setErrorMessage(null);
		setErrorField(null);
	}, []);

	const handleDescriptionChange = useCallback(
		(event: ChangeEvent<HTMLTextAreaElement>) => {
			const nextDescription = event.target.value;
			setFormState((prev) => ({ ...prev, description: nextDescription }));
			setErrorMessage(null);
			setErrorField(null);
		},
		[],
	);

	const handleOpenChange = useCallback(
		(nextOpen: boolean) => {
			if (isPending && !nextOpen) return;
			if (!nextOpen) {
				closeCategoryDialog();
			}
		},
		[closeCategoryDialog, isPending],
	);

	const handleClose = useCallback(() => {
		if (isPending) return;
		closeCategoryDialog();
	}, [closeCategoryDialog, isPending]);

	const handleSubmit = useCallback(
		async (event: FormEvent<HTMLFormElement>) => {
			event.preventDefault();
			event.stopPropagation();

			if (!categoryDialog) return;

			if (categoryDialog.mode === "edit") {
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
				});

				if (!parsedUpdate.success) {
					const firstIssue = parsedUpdate.error.issues[0];
					setErrorMessage(firstIssue?.message ?? "ข้อมูลหมวดบริการไม่ถูกต้อง");
					setErrorField(resolveErrorField(firstIssue?.path[0]));
					return;
				}

				setErrorMessage(null);
				setErrorField(null);
				try {
					await updateMutation.mutateAsync(parsedUpdate.data);
					if (
						parsedUpdate.data.parentCategoryId !== null &&
						parsedUpdate.data.parentCategoryId !==
							editingCategory.parentCategoryId
					) {
						expandCategory(parsedUpdate.data.parentCategoryId);
					}
					closeCategoryDialog();
				} catch (error) {
					setErrorMessage(getUserFriendlyErrorMessage(error));
					setErrorField("form");
				}
				return;
			}

			const parsedParentId =
				formState.parentCategoryId.trim().length > 0
					? Number(formState.parentCategoryId)
					: null;

			const parsedCreate = createServiceCategoryInputSchema.safeParse({
				categoryName: formState.categoryName,
				description: formState.description.trim() || null,
				parentCategoryId: parsedParentId,
			});

			if (!parsedCreate.success) {
				const firstIssue = parsedCreate.error.issues[0];
				setErrorMessage(firstIssue?.message ?? "ข้อมูลหมวดบริการไม่ถูกต้อง");
				setErrorField(resolveErrorField(firstIssue?.path[0]));
				return;
			}

			setErrorMessage(null);
			setErrorField(null);
			try {
				const created = await createMutation.mutateAsync(parsedCreate.data);
				expandCategory(parsedCreate.data.parentCategoryId);
				if (categoryDialog.source === "create-wizard") {
					setFieldValue("serviceCategoryId", String(created.id));
				}
				closeCategoryDialog();
			} catch (error) {
				setErrorMessage(getUserFriendlyErrorMessage(error));
				setErrorField("form");
			}
		},
		[
			categoryDialog,
			closeCategoryDialog,
			createMutation,
			editingCategory,
			expandCategory,
			formState,
			isStandardRoot,
			setFieldValue,
			updateMutation,
		],
	);

	const titleText = isEditMode
		? editingCategory
			? `แก้ไขหมวด "${editingCategory.categoryName}"`
			: "แก้ไขหมวดหมู่บริการ"
		: "เพิ่มหมวดหมู่บริการใหม่";

	const descriptionText = isEditMode
		? isStandardRoot
			? "ปรับปรุงชื่อและคำอธิบายของหมวดมาตรฐานระบบนี้"
			: "ปรับปรุงชื่อ คำอธิบาย หรือหมวดมาตรฐานหลักของหมวดหมู่บริการนี้"
		: createSource === "create-wizard"
			? "สร้างหมวดย่อยภายใต้หมวดมาตรฐานคลินิก และเลือกใช้งานให้อัตโนมัติทันทีหลังบันทึก"
			: "สร้างหมวดย่อยภายใต้หมวดมาตรฐานคลินิกเพื่อจัดกลุ่มบริการให้ค้นหาได้สะดวกรวดเร็ว";

	const submitLabel = isPending
		? "กำลังบันทึก..."
		: isEditMode
			? "บันทึกการเปลี่ยนแปลง"
			: createSource === "create-wizard"
				? "บันทึกและเลือกหมวดหมู่นี้"
				: "สร้างหมวดหมู่ใหม่";

	const errorTitle = isEditMode
		? "ไม่สามารถบันทึกหมวดหมู่ได้"
		: "ไม่สามารถสร้างหมวดหมู่ได้";

	return {
		formId: CLINIC_SERVICE_CATEGORY_FORM_ID,
		isOpen,
		isEditMode,
		isStandardRoot,
		titleText,
		descriptionText,
		submitLabel,
		errorTitle,
		formState,
		standardRootOptions,
		errorMessage,
		errorField,
		isPending,
		isSubmitDisabled: isPending || (isEditMode && !isDirty),
		handleCategoryNameChange,
		handleParentCategoryChange,
		handleDescriptionChange,
		handleOpenChange,
		handleClose,
		handleSubmit,
	};
}
