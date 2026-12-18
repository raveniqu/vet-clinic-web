import type { FormEvent } from "react";
import { useCallback } from "react";
import { useClinicProfileFormContext } from "../contexts/clinic-profile-form.context";

export function useClinicProfileFormRoot() {
	const { submitForm } = useClinicProfileFormContext();

	const handleSubmit = useCallback(
		(event: FormEvent<HTMLFormElement>) => {
			event.preventDefault();
			event.stopPropagation();
			void submitForm();
		},
		[submitForm],
	);

	return {
		handleSubmit,
	};
}
