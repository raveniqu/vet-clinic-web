import { AlertTriangle, RotateCcw } from "lucide-react";
import { usePetFormShell } from "#/client/features/pets/hooks/use-pet-form-shell";
import {
	Alert,
	AlertDescription,
	AlertTitle,
} from "#/client/shared/shadcn/components/ui/alert";
import { Badge } from "#/client/shared/shadcn/components/ui/badge";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "#/client/shared/shadcn/components/ui/dialog";
import { Skeleton } from "#/client/shared/shadcn/components/ui/skeleton";
import { useIsMobile } from "#/client/shared/shadcn/hooks/use-mobile";
import { PetFormActions } from "./pet-form-actions";
import { PetFormSheet } from "./pet-form-sheet";
import { PetStepCaution } from "./pet-step-caution";
import { PetStepIdentityPhysical } from "./pet-step-identity-physical";
import { PetStepIndicator } from "./pet-step-indicator";

export function PetFormDialog() {
	const isMobile = useIsMobile();
	const {
		formRef,
		isOpen,
		setIsOpen,
		isEdit,
		petCode,
		isLoadingPet,
		isLoadPetError,
		conflictBanner,
		currentStep,
		handleFormSubmit,
		retryLoadPet,
	} = usePetFormShell();

	if (isMobile) {
		return <PetFormSheet />;
	}

	return (
		<Dialog open={isOpen} onOpenChange={setIsOpen}>
			<DialogContent className="flex max-h-[90vh] w-full! max-w-2xl! flex-col gap-0 overflow-hidden bg-secondary p-0">
				<form
					ref={formRef}
					className="contents"
					noValidate
					onSubmit={handleFormSubmit}
				>
					<DialogHeader className="px-6 pt-6 pb-4 text-left">
						<div className="flex flex-wrap items-center gap-2">
							<DialogTitle className="text-base sm:text-lg">
								{isEdit ? "แก้ไขข้อมูลสัตว์เลี้ยง" : "ลงทะเบียนสัตว์เลี้ยงใหม่"}
							</DialogTitle>
							{isEdit && petCode ? (
								<Badge variant="outline" className="font-mono text-xs">
									{petCode}
								</Badge>
							) : null}
						</div>
						<DialogDescription className="text-sm leading-relaxed">
							{isEdit
								? "อัปเดตประวัติสัตว์เลี้ยง ลักษณะทางกายภาพ และนิสัยการจับบังคับ"
								: "สร้างประวัติสัตว์เลี้ยง เชื่อมโยงเจ้าของหลัก และบันทึกข้อมูลเบื้องต้น"}
						</DialogDescription>
					</DialogHeader>

					<div className="flex flex-col px-6 py-2">
						<PetStepIndicator />
					</div>

					<div className="flex-1 overflow-y-auto px-6 py-4">
						{isLoadingPet ? (
							<div className="flex flex-col gap-4">
								<Skeleton className="h-32 w-full rounded-3xl" />
								<Skeleton className="h-56 w-full rounded-3xl" />
								<Skeleton className="h-44 w-full rounded-3xl" />
							</div>
						) : isLoadPetError ? (
							<Alert variant="destructive" className="gap-2 has-[>svg]:gap-x-4">
								<AlertTriangle className="size-4" aria-hidden="true" />
								<AlertTitle>ไม่สามารถโหลดข้อมูลสัตว์เลี้ยงได้</AlertTitle>
								<AlertDescription className="flex flex-col gap-4 leading-relaxed">
									<span>กรุณาลองโหลดใหม่อีกครั้ง หรือปิดหน้าต่างแล้วเลือกใหม่</span>
									<Button
										type="button"
										size="sm"
										variant="outline"
										className="w-fit"
										onClick={retryLoadPet}
									>
										<RotateCcw data-icon="inline-start" aria-hidden="true" />
										<span>ลองใหม่</span>
									</Button>
								</AlertDescription>
							</Alert>
						) : (
							<>
								{conflictBanner ? (
									<Alert
										variant="destructive"
										className="mb-4 gap-2 has-[>svg]:gap-x-4"
									>
										<AlertTriangle className="size-4" aria-hidden="true" />
										<AlertTitle>ไม่สามารถบันทึกข้อมูลได้</AlertTitle>
										<AlertDescription className="leading-relaxed">
											{conflictBanner}
										</AlertDescription>
									</Alert>
								) : null}
								{currentStep === 1 ? <PetStepIdentityPhysical /> : null}
								{currentStep === 2 ? <PetStepCaution /> : null}
							</>
						)}
					</div>

					{!isLoadingPet && !isLoadPetError ? (
						<DialogFooter className="bg-card/50 p-4">
							<PetFormActions />
						</DialogFooter>
					) : null}
				</form>
			</DialogContent>
		</Dialog>
	);
}
