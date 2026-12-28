import { AppErrorCard } from "#/client/shared/components/app-error-card";
import { useClinicProfileError } from "../hooks/use-clinic-profile-error";

export function ClinicProfileErrorCard() {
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
	} = useClinicProfileError();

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
