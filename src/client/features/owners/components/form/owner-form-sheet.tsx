import { UserRoundPen, UserRoundPlus } from "lucide-react";
import { useOwnerFormShell } from "#/client/features/owners/hooks/use-owner-form-shell";
import { GhostBadge } from "#/client/shared/components/app-badge";
import {
	AppSheetContent,
	AppSheetDescription,
	AppSheetFooter,
	AppSheetHeader,
	AppSheetTitle,
} from "#/client/shared/components/app-sheet";
import { Sheet } from "#/client/shared/shadcn/components/ui/sheet";
import { OwnerFormActions } from "./owner-form-actions";
import { OwnerFormBody } from "./owner-form-body";
import { OwnerStepIndicator } from "./owner-step-indicator";

export function OwnerFormSheet() {
	const {
		isOpen,
		setIsOpen,
		isEdit,
		ownerCode,
		isLoadingOwner,
		isLoadOwnerError,
		handleFormSubmit,
	} = useOwnerFormShell();

	return (
		<Sheet open={isOpen} onOpenChange={setIsOpen}>
			<AppSheetContent>
				<form className="contents" noValidate onSubmit={handleFormSubmit}>
					<AppSheetHeader className="hidden md:flex">
						<div className="flex flex-wrap items-center gap-2">
							<AppSheetTitle icon={isEdit ? UserRoundPen : UserRoundPlus}>
								{isEdit ? "แก้ไขข้อมูลเจ้าของสัตว์เลี้ยง" : "ลงทะเบียนเจ้าของสัตว์เลี้ยงใหม่"}
							</AppSheetTitle>
							{isEdit && ownerCode ? (
								<GhostBadge className="text-xs tabular-nums">
									{ownerCode}
								</GhostBadge>
							) : null}
						</div>
						<AppSheetDescription>
							{isEdit
								? "อัปเดตข้อมูลระบุตัวตน ช่องทางการติดต่อ ที่อยู่ และความยินยอม PDPA"
								: "กรอกข้อมูลส่วนตัว ช่องทางติดต่อ ที่อยู่ และความยินยอม PDPA ของเจ้าของสัตว์เลี้ยง"}
						</AppSheetDescription>
					</AppSheetHeader>

					<div className="flex flex-col p-4">
						<OwnerStepIndicator />
					</div>

					<div className="flex-1 overflow-y-auto p-4">
						<OwnerFormBody />
					</div>

					{!isLoadingOwner && !isLoadOwnerError ? (
						<AppSheetFooter>
							<OwnerFormActions />
						</AppSheetFooter>
					) : null}
				</form>
			</AppSheetContent>
		</Sheet>
	);
}
