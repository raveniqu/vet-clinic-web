import { Loader2, Trash2 } from "lucide-react";
import { useClinicServicesCategoryDeleteDialog } from "#/client/features/settings/clinic-services/hooks/use-clinic-services-category-delete-dialog";
import { AppAlert } from "#/client/shared/components/app-alert";
import {
	BUTTON_TRANSLUCENT_DESTRUCTIVE_HOVER,
	BUTTON_TRANSLUCENT_HOVER,
} from "#/client/shared/components/app-link";
import {
	AlertDialog,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogTitle,
} from "#/client/shared/shadcn/components/ui/alert-dialog";
import { Button } from "#/client/shared/shadcn/components/ui/button";

export function ClinicServicesCategoryDeleteDialog() {
	const {
		isOpen,
		categoryName,
		linkedServiceCount,
		isPending,
		errorMessage,
		onOpenChange,
		onConfirmDelete,
	} = useClinicServicesCategoryDeleteDialog();

	const cannotDelete = linkedServiceCount > 0;

	return (
		<AlertDialog open={isOpen} onOpenChange={onOpenChange}>
			<AlertDialogContent>
				<AlertDialogHeader>
					<AlertDialogTitle>ลบหมวดหมู่บริการถาวรหรือไม่?</AlertDialogTitle>
					<AlertDialogDescription className="text-sm leading-relaxed">
						คุณกำลังจะลบหมวดย่อย &quot;{categoryName}&quot; ออกจากระบบถาวร
						การกระทำนี้ไม่สามารถย้อนกลับได้
					</AlertDialogDescription>
				</AlertDialogHeader>

				{cannotDelete && (
					<AppAlert
						alertType="warning"
						title="ไม่สามารถลบหมวดหมู่นี้ได้"
						description={`มีรายการบริการผูกอยู่ ${linkedServiceCount} รายการ กรุณาย้ายรายการบริการทั้งหมดไปยังหมวดหมู่อื่นก่อนลบ`}
					/>
				)}

				{errorMessage && (
					<AppAlert
						alertType="negative"
						title="ลบหมวดหมู่ไม่สำเร็จ"
						description={errorMessage}
					/>
				)}

				<AlertDialogFooter>
					<AlertDialogCancel
						disabled={isPending}
						className={BUTTON_TRANSLUCENT_HOVER}
					>
						ยกเลิก
					</AlertDialogCancel>
					<Button
						type="button"
						variant="destructive"
						disabled={isPending || cannotDelete}
						className={BUTTON_TRANSLUCENT_DESTRUCTIVE_HOVER}
						onClick={() => void onConfirmDelete()}
					>
						{isPending ? (
							<Loader2
								className="animate-spin"
								data-icon="inline-start"
								aria-hidden="true"
							/>
						) : (
							<Trash2 data-icon="inline-start" aria-hidden="true" />
						)}
						<span>{isPending ? "กำลังลบ..." : "ลบหมวดหมู่"}</span>
					</Button>
				</AlertDialogFooter>
			</AlertDialogContent>
		</AlertDialog>
	);
}
