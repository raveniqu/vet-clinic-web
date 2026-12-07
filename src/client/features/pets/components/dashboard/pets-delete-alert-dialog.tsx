import { usePetDeleteDialog } from "#/client/features/pets/hooks/use-pet-delete-dialog";
import { AppConfirmDialog } from "#/client/shared/components/app-confirm-dialog";

export function PetsDeleteAlertDialog() {
	const { isOpen, isPending, title, description, onOpenChange, onConfirm } =
		usePetDeleteDialog();

	return (
		<AppConfirmDialog
			open={isOpen}
			onOpenChange={onOpenChange}
			title={title}
			description={description}
			confirmLabel="ยืนยันการลบ"
			cancelLabel="ยกเลิก"
			isPending={isPending}
			variant="destructive"
			onConfirm={onConfirm}
		/>
	);
}
