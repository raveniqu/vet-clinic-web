import { useCallback } from "react";
import { useFormValues } from "#/client/shared/hooks/use-multi-step-form";
import { usePetFormContext } from "../contexts/pet-form.context";
import {
	petSexSchema,
	reproductiveStatusSchema,
} from "../models/pet-form.model";

const PET_BIOLOGICAL_KEYS = ["sex", "reproductiveStatus"] as const;

export function usePetBiologicalForm() {
	const { form, setFieldValue } = usePetFormContext();
	const values = useFormValues(form, PET_BIOLOGICAL_KEYS);

	const handleSexChange = useCallback(
		(nextValue: unknown) => {
			const parsed = petSexSchema.safeParse(nextValue);
			if (parsed.success) {
				setFieldValue("sex", parsed.data);
			}
		},
		[setFieldValue],
	);

	const handleReproductiveStatusChange = useCallback(
		(nextValue: unknown) => {
			const parsed = reproductiveStatusSchema.safeParse(nextValue);
			if (parsed.success) {
				setFieldValue("reproductiveStatus", parsed.data);
			}
		},
		[setFieldValue],
	);

	return {
		sex: values.sex,
		handleSexChange,
		reproductiveStatus: values.reproductiveStatus,
		handleReproductiveStatusChange,
	};
}
