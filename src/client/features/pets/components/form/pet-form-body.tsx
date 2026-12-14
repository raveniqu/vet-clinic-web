import { AlertTriangle, RotateCcw } from "lucide-react";
import { usePetFormShell } from "#/client/features/pets/hooks/use-pet-form-shell";
import { AppButtonLink } from "#/client/shared/components/app-link";
import {
	Alert,
	AlertDescription,
	AlertTitle,
} from "#/client/shared/shadcn/components/ui/alert";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import { Skeleton } from "#/client/shared/shadcn/components/ui/skeleton";
import { PetStepCaution } from "./pet-step-caution";
import { PetStepIdentityPhysical } from "./pet-step-identity-physical";

export function PetFormBody() {
	const {
		setIsOpen,
		editingPetId,
		isLockedDeceasedEdit,
		isLoadingPet,
		isLoadPetError,
		conflictBanner,
		currentStep,
		retryLoadPet,
	} = usePetFormShell();

	return (
		<>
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
			) : isLockedDeceasedEdit ? (
				<Alert variant="destructive" className="gap-2 has-[>svg]:gap-x-4">
					<AlertTriangle className="size-4" aria-hidden="true" />
					<AlertTitle>ไม่สามารถแก้ไขข้อมูลสัตว์เลี้ยงสถานะเสียชีวิตได้</AlertTitle>
					<AlertDescription className="flex flex-col gap-4 leading-relaxed">
						<span>
							ระบบล็อกการแก้ไขข้อมูลประจำตัวเมื่อสัตว์เลี้ยงมีสถานะเสียชีวิต
							หากต้องการแก้ไขกรุณาไปที่หน้าโปรไฟล์เพื่อเปลี่ยนสถานะก่อน
						</span>
						{editingPetId !== null ? (
							<AppButtonLink
								to="/pets/$petId"
								params={{ petId: String(editingPetId) }}
								size="sm"
								variant="outline"
								className="w-fit"
								onClick={() => setIsOpen(false)}
							>
								ดูโปรไฟล์และเปลี่ยนสถานะ
							</AppButtonLink>
						) : null}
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
		</>
	);
}
