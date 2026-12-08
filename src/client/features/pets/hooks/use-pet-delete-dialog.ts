import { usePetDeleteContext } from "../contexts/pet-delete.context";

export function usePetDeleteDialog() {
	const { deletingTarget, isPending, closeDeleteDialog, confirmDelete } =
		usePetDeleteContext();

	const isOpen = deletingTarget !== null;
	const targetLabel = deletingTarget
		? deletingTarget.petCode
			? `${deletingTarget.petName} (${deletingTarget.petCode})`
			: deletingTarget.petName
		: "";

	return {
		isOpen,
		isPending,
		title: "ยืนยันการลบข้อมูลสัตว์เลี้ยง",
		description: `คุณต้องการลบข้อมูลของ "${targetLabel}" ออกจากระบบใช่หรือไม่? ประวัติการบันทึกน้ำหนักทั้งหมดของสัตว์เลี้ยงตัวนี้จะถูกลบออกด้วย`,
		onOpenChange: (nextOpen: boolean) => {
			if (!nextOpen) {
				closeDeleteDialog();
			}
		},
		onConfirm: confirmDelete,
	};
}
