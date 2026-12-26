import type { ChangeEvent, FormEvent } from "react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useCreateServiceCategoryMutation } from "#/client/caches/core/mutates/create-service-category.mutate";
import { standardServiceCategoryCodeSchema } from "#/shared/schemas/core/core-enums.schema";
import { createServiceCategoryInputSchema } from "#/shared/schemas/core/core-inputs.schema";
import { useClinicServicesBrowserContext } from "../contexts/clinic-services-browser.context";
import { useClinicServicesCreateFormContext } from "../contexts/clinic-services-create-form.context";
import { getNextDisplayOrder } from "../helpers/clinic-services.helper";
import { CLINIC_SERVICE_INLINE_CATEGORY_FORM_ID } from "../models/clinic-services.model";

export function useClinicServicesCategoryCreatePanel() {
	const { categories, expandCategory } = useClinicServicesBrowserContext();
	const {
		cancelInPlaceCategoryCreate,
		handleCategoryCreatedInPlace,
		setIsInlineCategoryPending,
	} = useClinicServicesCreateFormContext();
	const createCategoryMutation = useCreateServiceCategoryMutation();

	useEffect(() => {
		setIsInlineCategoryPending(createCategoryMutation.isPending);
	}, [createCategoryMutation.isPending, setIsInlineCategoryPending]);

	useEffect(
		() => () => {
			setIsInlineCategoryPending(false);
		},
		[setIsInlineCategoryPending],
	);

	const standardRootOptions = useMemo(
		() =>
			categories
				.filter(
					(cat) =>
						cat.parentCategoryId === null &&
						cat.status === "ACTIVE" &&
						standardServiceCategoryCodeSchema.safeParse(cat.categoryCode)
							.success,
				)
				.sort((a, b) => a.displayOrder - b.displayOrder)
				.map((cat) => ({
					value: String(cat.serviceCategoryId),
					label: cat.categoryName,
				})),
		[categories],
	);

	const [categoryName, setCategoryName] = useState("");
	const [parentCategoryId, setParentCategoryId] = useState<string>(
		() => standardRootOptions[0]?.value ?? "1",
	);
	const [description, setDescription] = useState("");
	const [errorMessage, setErrorMessage] = useState<string | null>(null);

	const handleCategoryNameChange = useCallback(
		(event: ChangeEvent<HTMLInputElement>) => {
			setCategoryName(event.target.value);
			setErrorMessage(null);
		},
		[],
	);

	const handleParentCategoryChange = useCallback((value: string | null) => {
		if (!value) return;
		setParentCategoryId(value);
		setErrorMessage(null);
	}, []);

	const handleDescriptionChange = useCallback(
		(event: ChangeEvent<HTMLTextAreaElement>) => {
			setDescription(event.target.value);
		},
		[],
	);

	const handleSubmitCreate = useCallback(
		async (event: FormEvent<HTMLFormElement>) => {
			event.preventDefault();
			event.stopPropagation();

			const parsed = createServiceCategoryInputSchema.safeParse({
				categoryName,
				description: description.trim() || null,
				parentCategoryId: Number(parentCategoryId),
				displayOrder: getNextDisplayOrder(categories),
			});
			if (!parsed.success) {
				setErrorMessage(
					parsed.error.issues[0]?.message ?? "ข้อมูลหมวดบริการไม่ถูกต้อง",
				);
				return;
			}

			setErrorMessage(null);
			try {
				const created = await createCategoryMutation.mutateAsync(parsed.data);
				if (created.parentCategoryId !== null) {
					expandCategory(created.parentCategoryId);
				}
				handleCategoryCreatedInPlace(created);
			} catch (error) {
				setErrorMessage(
					error instanceof Error ? error.message : "ไม่สามารถสร้างหมวดหมู่ได้",
				);
			}
		},
		[
			categories,
			categoryName,
			createCategoryMutation,
			description,
			expandCategory,
			handleCategoryCreatedInPlace,
			parentCategoryId,
		],
	);

	return {
		formId: CLINIC_SERVICE_INLINE_CATEGORY_FORM_ID,
		categoryName,
		parentCategoryId,
		description,
		standardRootOptions,
		errorMessage,
		isPending: createCategoryMutation.isPending,
		handleCategoryNameChange,
		handleParentCategoryChange,
		handleDescriptionChange,
		handleCancel: cancelInPlaceCategoryCreate,
		handleSubmitCreate,
	};
}
