import { useClinicServicesError } from "#/client/features/settings/clinic-services/hooks/use-clinic-services-error";
import { AppErrorCard } from "#/client/shared/components/app-error-card";

export function ClinicServicesErrorCard() {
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
	} = useClinicServicesError();

	return (
		<AppErrorCard
			presentation={presentation}
			pathname={pathname}
			canGoBack={canGoBack}
			isDetailsOpen={isDetailsOpen}
			isRetrying={isRetrying}
			isTechnicalCopied={isTechnicalCopied}
			headerTitle="สถานะการโหลดข้อมูล"
			onDetailsOpenChange={setIsDetailsOpen}
			onRetry={retryError}
			onGoBack={goBack}
			onCopyTechnicalDetails={copyTechnicalDetails}
		/>
	);
}
