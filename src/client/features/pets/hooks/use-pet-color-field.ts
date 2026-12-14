import type { ChangeEvent } from "react";
import { useCallback } from "react";
import {
	useFormFieldError,
	useFormValues,
} from "#/client/shared/hooks/use-multi-step-form";
import { usePetFormContext } from "../contexts/pet-form.context";
import { PET_COLOR_MAX_LENGTH } from "../models/pet-form.model";

const PET_COLOR_KEYS = ["color"] as const;

export function usePetColorField() {
	const { form, setFieldValue } = usePetFormContext();
	const values = useFormValues(form, PET_COLOR_KEYS);
	const colorError = useFormFieldError(form, "color");

	const handleColorChange = useCallback(
		(event: ChangeEvent<HTMLInputElement>) => {
			setFieldValue("color", event.target.value);
		},
		[setFieldValue],
	);

	const colorLength = values.color.trim().length;

	return {
		color: values.color,
		colorLength,
		isColorOverLimit: colorLength > PET_COLOR_MAX_LENGTH,
		colorError,
		handleColorChange,
	};
}
