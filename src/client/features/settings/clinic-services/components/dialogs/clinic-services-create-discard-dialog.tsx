import { FileEdit, Loader2 } from "lucide-react";
import { useClinicServicesCreateDiscardDialog } from "#/client/features/settings/clinic-services/hooks/use-clinic-services-create-discard-dialog";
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

export function ClinicServicesCreateDiscardDialog() {
	const {
		isOpen,
		isPending,
		isDraftSaving,
		canSaveDraft,
		onOpenChange,
		onConfirmDiscard,
		onSaveDraft,
	} = useClinicServicesCreateDiscardDialog();

	return (
		<AlertDialog
			open={isOpen}
			onOpenChange={(nextOpen) => {
				if (isPending && !nextOpen) return;
				onOpenChange(nextOpen);
			}}
		>
			<AlertDialogContent>
				<AlertDialogHeader>
					<AlertDialogTitle>
						{canSaveDraft
							? "บันทึกเป็นฉบับร่างก่อนปิดหน้าต่างหรือไม่?"
							: "ยกเลิกการเพิ่มบริการใหม่หรือไม่?"}
					</AlertDialogTitle>
					<AlertDialogDescription className="text-sm leading-relaxed">
						{canSaveDraft
							? "คุณมีการกรอกข้อมูลบริการไว้บางส่วน สามารถบันทึกเป็นฉบับร่างเพื่อกลับมาตั้งค่าราคาหรือแก้ไขต่อภายหลังได้"
							: "ข้อมูลที่กรอกไว้ในขั้นตอนเพิ่มบริการจะถูกยกเลิกและไม่ได้รับการบันทึก"}
					</AlertDialogDescription>
				</AlertDialogHeader>
				<AlertDialogFooter className="flex-col-reverse gap-2 sm:flex-row sm:justify-end">
					<AlertDialogCancel
						disabled={isPending}
						variant="ghost"
						className={BUTTON_TRANSLUCENT_HOVER}
					>
						กลับไปกรอกต่อ
					</AlertDialogCancel>
					<Button
						type="button"
						variant="destructive"
						className={BUTTON_TRANSLUCENT_DESTRUCTIVE_HOVER}
						disabled={isPending}
						onClick={onConfirmDiscard}
					>
						ทิ้งข้อมูล
					</Button>
					{canSaveDraft && (
						<Button type="button" disabled={isPending} onClick={onSaveDraft}>
							{isDraftSaving ? (
								<>
									<Loader2
										className="animate-spin"
										data-icon="inline-start"
										aria-hidden="true"
									/>
									<span>กำลังบันทึกร่าง...</span>
								</>
							) : (
								<>
									<FileEdit data-icon="inline-start" aria-hidden="true" />
									<span>บันทึกร่างไว้</span>
								</>
							)}
						</Button>
					)}
				</AlertDialogFooter>
			</AlertDialogContent>
		</AlertDialog>
	);
}
