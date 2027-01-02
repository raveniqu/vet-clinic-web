import { Check, Loader2 } from "lucide-react";
import { useClinicServicesServiceActivateDialog } from "#/client/features/settings/clinic-services/hooks/use-clinic-services-service-activate-dialog";
import { BUTTON_TRANSLUCENT_HOVER } from "#/client/shared/components/app-link";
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

export function ClinicServicesServiceActivateDialog() {
	const {
		isOpen,
		serviceName,
		activePriceText,
		isPending,
		onOpenChange,
		onConfirmActivate,
	} = useClinicServicesServiceActivateDialog();

	return (
		<AlertDialog open={isOpen} onOpenChange={onOpenChange}>
			<AlertDialogContent>
				<AlertDialogHeader>
					<AlertDialogTitle>เปิดใช้งานบริการนี้ทันทีหรือไม่?</AlertDialogTitle>
					<AlertDialogDescription className="text-sm leading-relaxed">
						บริการ &ldquo;{serviceName}&rdquo; มีราคามาตรฐาน (
						{activePriceText || "พร้อมใช้งาน"}) แล้ว ต้องการเปลี่ยนสถานะจากฉบับร่างเป็น
						&ldquo;เปิดใช้งาน&rdquo; เพื่อให้เลือกใช้งานในหน้านัดหมายได้ทันทีหรือไม่
					</AlertDialogDescription>
				</AlertDialogHeader>
				<AlertDialogFooter className="flex-col-reverse gap-2 sm:flex-row sm:justify-end">
					<AlertDialogCancel
						disabled={isPending}
						variant="ghost"
						className={BUTTON_TRANSLUCENT_HOVER}
					>
						ไว้เปิดใช้ภายหลัง
					</AlertDialogCancel>
					<Button
						type="button"
						disabled={isPending}
						onClick={() => void onConfirmActivate()}
					>
						{isPending ? (
							<>
								<Loader2
									className="animate-spin"
									data-icon="inline-start"
									aria-hidden="true"
								/>
								<span>กำลังเปิดใช้งาน...</span>
							</>
						) : (
							<>
								<Check data-icon="inline-start" aria-hidden="true" />
								<span>เปิดใช้งานบริการ</span>
							</>
						)}
					</Button>
				</AlertDialogFooter>
			</AlertDialogContent>
		</AlertDialog>
	);
}
