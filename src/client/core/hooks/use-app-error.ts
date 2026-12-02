import { useMemo } from "react";
import { classifyAppError } from "#/client/shared/helpers/app-error";
import { useAppErrorState } from "#/client/shared/hooks/use-app-error-state";
import { useAppErrorContext } from "../contexts/app-error.context";

export function useAppError() {
	const { error, reset } = useAppErrorContext();

	const presentation = useMemo(() => classifyAppError(error), [error]);

	const state = useAppErrorState({
		reset,
		presentation,
	});

	return {
		presentation,
		...state,
	};
}
