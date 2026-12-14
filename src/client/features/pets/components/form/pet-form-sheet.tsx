import { PawPrint, SquarePen } from "lucide-react";
import { usePetFormShell } from "#/client/features/pets/hooks/use-pet-form-shell";
import { GhostBadge } from "#/client/shared/components/app-badge";
import {
	AppSheetContent,
	AppSheetDescription,
	AppSheetFooter,
	AppSheetHeader,
	AppSheetTitle,
} from "#/client/shared/components/app-sheet";
import { Sheet } from "#/client/shared/shadcn/components/ui/sheet";
import { PetFormActions } from "./pet-form-actions";
import { PetFormBody } from "./pet-form-body";
import { PetStepIndicator } from "./pet-step-indicator";

export function PetFormSheet() {
	const {
		formRef,
		isOpen,
		setIsOpen,
		isEdit,
		petCode,
		isLockedDeceasedEdit,
		isLoadingPet,
		isLoadPetError,
		handleFormSubmit,
	} = usePetFormShell();

	return (
		<Sheet open={isOpen} onOpenChange={setIsOpen}>
			<AppSheetContent>
				<form
					ref={formRef}
					className="contents"
					noValidate
					onSubmit={handleFormSubmit}
				>
					<AppSheetHeader className="hidden md:flex">
						<div className="flex flex-wrap items-center gap-2">
							<AppSheetTitle icon={isEdit ? SquarePen : PawPrint}>
								{isEdit ? "แก้ไขข้อมูลสัตว์เลี้ยง" : "ลงทะเบียนสัตว์เลี้ยงใหม่"}
							</AppSheetTitle>
							{isEdit && petCode ? (
								<GhostBadge className="text-xs">{petCode}</GhostBadge>
							) : null}
						</div>
						<AppSheetDescription>
							{isEdit
								? "อัปเดตประวัติสัตว์เลี้ยง ลักษณะทางกายภาพ และนิสัยการจับบังคับ"
								: "สร้างประวัติสัตว์เลี้ยง เชื่อมโยงเจ้าของหลัก และบันทึกข้อมูลเบื้องต้น"}
						</AppSheetDescription>
					</AppSheetHeader>

					{!isLoadingPet && !isLoadPetError && !isLockedDeceasedEdit ? (
						<div className="flex flex-col p-4">
							<PetStepIndicator />
						</div>
					) : null}

					<div className="flex-1 overflow-y-auto p-6">
						<PetFormBody />
					</div>

					{!isLoadingPet && !isLoadPetError && !isLockedDeceasedEdit ? (
						<AppSheetFooter>
							<PetFormActions />
						</AppSheetFooter>
					) : null}
				</form>
			</AppSheetContent>
		</Sheet>
	);
}
