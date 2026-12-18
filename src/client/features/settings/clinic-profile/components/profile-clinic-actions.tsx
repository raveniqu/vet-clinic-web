import { Loader2, Pencil, Save } from "lucide-react";
import { BUTTON_TRANSLUCENT_HOVER } from "#/client/shared/components/app-link";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import { useIsMobile } from "#/client/shared/shadcn/hooks/use-mobile";
import { useClinicProfileActions } from "../hooks/use-clinic-profile-actions";

export function ProfileClinicActions() {
	const isMobile = useIsMobile();
	const { isEditing, isSubmitting, startEditing, requestCancel } =
		useClinicProfileActions();
	const buttonSize = isMobile ? "sm" : "default";

	return (
		<div className="mt-auto flex w-full items-center justify-end gap-2">
			{isEditing ? (
				<>
					<Button
						type="button"
						variant="ghost"
						size={buttonSize}
						className={BUTTON_TRANSLUCENT_HOVER}
						disabled={isSubmitting}
						onClick={requestCancel}
					>
						<span>ยกเลิก</span>
					</Button>
					<Button type="submit" size={buttonSize} disabled={isSubmitting}>
						{isSubmitting ? (
							<>
								<Loader2
									data-icon="inline-start"
									className="animate-spin motion-reduce:animate-none"
									aria-hidden="true"
								/>
								<span>กำลังบันทึก...</span>
							</>
						) : (
							<>
								<Save data-icon="inline-start" aria-hidden="true" />
								<span>บันทึกการเปลี่ยนแปลง</span>
							</>
						)}
					</Button>
				</>
			) : (
				<Button
					type="button"
					variant="ghost"
					className={BUTTON_TRANSLUCENT_HOVER}
					size={buttonSize}
					onClick={startEditing}
				>
					<Pencil data-icon="inline-start" aria-hidden="true" />
					<span>แก้ไขข้อมูล</span>
				</Button>
			)}
		</div>
	);
}
