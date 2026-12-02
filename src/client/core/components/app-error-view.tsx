import { AppErrorCard } from "#/client/shared/components/app-error-card";
import { useAppError } from "../hooks/use-app-error";

export function AppErrorView() {
	const {
		presentation,
		pathname,
		canGoBack,
		goBack,
		isDetailsOpen,
		setIsDetailsOpen,
		isRetrying,
		retryError,
		copyTechnicalDetails,
		isTechnicalCopied,
	} = useAppError();

	return (
		<AppErrorCard
			presentation={presentation}
			pathname={pathname}
			canGoBack={canGoBack}
			isDetailsOpen={isDetailsOpen}
			isRetrying={isRetrying}
			isTechnicalCopied={isTechnicalCopied}
			onDetailsOpenChange={setIsDetailsOpen}
			onRetry={retryError}
			onGoBack={goBack}
			onCopyTechnicalDetails={copyTechnicalDetails}
		/>
	);
}
