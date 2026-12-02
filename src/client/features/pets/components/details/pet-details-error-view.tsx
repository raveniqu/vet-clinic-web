import { usePetDetailsError } from "#/client/features/pets/hooks/use-pet-details-error";
import type { AppErrorBackDestination } from "#/client/shared/components/app-error-card";
import { AppErrorCard } from "#/client/shared/components/app-error-card";

const PET_DETAILS_BACK_DESTINATION: AppErrorBackDestination = {
	to: "/pets",
	label: "กลับไปหน้าสัตว์เลี้ยง",
};

export function PetDetailsErrorView() {
	const {
		petIdBadge,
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
	} = usePetDetailsError();

	return (
		<AppErrorCard
			presentation={presentation}
			pathname={pathname}
			canGoBack={canGoBack}
			isDetailsOpen={isDetailsOpen}
			isRetrying={isRetrying}
			isTechnicalCopied={isTechnicalCopied}
			headerTitle="สถานะข้อมูลสัตว์เลี้ยง"
			contextBadgeLabel={petIdBadge}
			backDestination={PET_DETAILS_BACK_DESTINATION}
			onDetailsOpenChange={setIsDetailsOpen}
			onRetry={retryError}
			onGoBack={goBack}
			onCopyTechnicalDetails={copyTechnicalDetails}
		/>
	);
}
