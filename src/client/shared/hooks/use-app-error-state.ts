import { useQueryClient } from "@tanstack/react-query";
import { useCanGoBack, useLocation, useRouter } from "@tanstack/react-router";
import { useCallback, useMemo, useState } from "react";
import type { AppErrorPresentation } from "../helpers/app-error";
import { formatAppErrorTechnicalDetails } from "../helpers/app-error";
import { useClipboardCopy } from "./use-clipboard-copy";

const COPY_TECHNICAL_DETAILS_KEY = "app-error-technical-details";

export interface UseAppErrorStateOptions {
	readonly reset?: (() => void) | undefined;
	readonly presentation: AppErrorPresentation;
}

export function useAppErrorState({
	reset,
	presentation,
}: UseAppErrorStateOptions) {
	const queryClient = useQueryClient();
	const router = useRouter();
	const canGoBack = useCanGoBack();
	const pathname = useLocation({
		select: (location) => location.pathname,
	});
	const redirectHref = useLocation({
		select: (location) => location.href,
	});

	const [isDetailsOpen, setIsDetailsOpen] = useState(false);
	const [isRetrying, setIsRetrying] = useState(false);
	const { copyValue, isCopied } = useClipboardCopy<string>();

	const retryError = useCallback(async () => {
		if (isRetrying) return;
		setIsRetrying(true);
		try {
			await queryClient.resetQueries({
				predicate: (query) => query.state.status === "error",
			});
			await router.invalidate();
			reset?.();
		} finally {
			setIsRetrying(false);
		}
	}, [isRetrying, queryClient, reset, router]);

	const goBack = useCallback(() => {
		router.history.back();
	}, [router]);

	const technicalDetailsText = useMemo(
		() => formatAppErrorTechnicalDetails(presentation, pathname),
		[pathname, presentation],
	);

	const copyTechnicalDetails = useCallback(
		() => copyValue(COPY_TECHNICAL_DETAILS_KEY, technicalDetailsText),
		[copyValue, technicalDetailsText],
	);

	const isTechnicalCopied = isCopied(COPY_TECHNICAL_DETAILS_KEY);

	return {
		pathname,
		redirectHref,
		canGoBack,
		goBack,
		isDetailsOpen,
		setIsDetailsOpen,
		isRetrying,
		retryError,
		copyTechnicalDetails,
		isTechnicalCopied,
	};
}
