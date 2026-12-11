import { AlertTriangle, Info, Loader2 } from "lucide-react";
import {
	PET_STATUS_OPTIONS,
	usePetStatusDialog,
} from "#/client/features/pets/hooks/use-pet-status-dialog";
import { GhostBadge } from "#/client/shared/components/app-badge";
import {
	AppFieldDescription,
	AppFieldError,
	AppFieldLabel,
} from "#/client/shared/components/app-field";
import { BUTTON_TRANSLUCENT_CLASSNAME } from "#/client/shared/components/app-link";
import {
	Alert,
	AlertDescription,
	AlertTitle,
} from "#/client/shared/shadcn/components/ui/alert";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import {
	Dialog,
	DialogClose,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "#/client/shared/shadcn/components/ui/dialog";
import {
	Field,
	FieldContent,
	FieldGroup,
	FieldTitle,
} from "#/client/shared/shadcn/components/ui/field";
import {
	RadioGroup,
	RadioGroupItem,
} from "#/client/shared/shadcn/components/ui/radio-group";

export function PetStatusDialog() {
	const {
		petName,
		petCode,
		currentStatus,
		currentStatusLabel,
		isOpen,
		isUpdatingStatus,
		selectedStatus,
		validationError,
		showDeceasedWarning,
		showLostOrTransferredNotice,
		handleOpenChange,
		handleSelectStatus,
		handleSubmit,
	} = usePetStatusDialog();

	return (
		<Dialog open={isOpen} onOpenChange={handleOpenChange}>
			<DialogContent className="sm:max-w-lg">
				<form onSubmit={handleSubmit} className="flex flex-col gap-6">
					<DialogHeader className="gap-2">
						<DialogTitle className="leading-snug">
							เปลี่ยนสถานะสัตว์เลี้ยง
						</DialogTitle>
						<DialogDescription className="text-sm leading-relaxed">
							ระบุสถานะปัจจุบันของ {petName} ({petCode}) — สถานะเดิมคือ{" "}
							<span className="font-medium text-foreground">
								{currentStatusLabel}
							</span>
						</DialogDescription>
					</DialogHeader>

					<FieldGroup className="gap-4">
						<Field data-invalid={Boolean(validationError)} className="gap-2">
							<RadioGroup
								value={selectedStatus}
								onValueChange={(value) => handleSelectStatus(String(value))}
								className="gap-2"
							>
								{PET_STATUS_OPTIONS.map((option) => {
									const inputId = `pet-status-${option.value}`;
									const isCurrent = option.value === currentStatus;

									return (
										<AppFieldLabel
											key={option.value}
											htmlFor={inputId}
											className="cursor-pointer"
										>
											<Field
												orientation="horizontal"
												className="items-start justify-between gap-4"
											>
												<FieldContent className="gap-2">
													<FieldTitle className="flex flex-wrap items-center gap-2 leading-relaxed text-foreground">
														<span>{option.label}</span>
														{isCurrent ? (
															<GhostBadge>สถานะปัจจุบัน</GhostBadge>
														) : null}
													</FieldTitle>
													<AppFieldDescription className="leading-relaxed">
														{option.description}
													</AppFieldDescription>
												</FieldContent>
												<RadioGroupItem value={option.value} id={inputId} />
											</Field>
										</AppFieldLabel>
									);
								})}
							</RadioGroup>

							{validationError ? (
								<AppFieldError>{validationError}</AppFieldError>
							) : null}
						</Field>
					</FieldGroup>

					{showDeceasedWarning ? (
						<Alert
							variant="destructive"
							className="gap-2 border-0 bg-destructive/5 ring ring-destructive/20 has-[>svg]:gap-x-4"
						>
							<AlertTriangle aria-hidden="true" />
							<AlertTitle className="leading-relaxed">
								ยืนยันการเปลี่ยนสถานะเป็น &ldquo;เสียชีวิต&rdquo;
							</AlertTitle>
							<AlertDescription className="leading-relaxed">
								ระบบจะซ่อนปุ่มแก้ไขข้อมูลประจำตัวบนหน้าโปรไฟล์
								และระงับนัดหมายหรือตารางวัคซีนในอนาคต (หากบันทึกผิดพลาด
								สามารถกดเปลี่ยนสถานะกลับได้ภายหลัง)
							</AlertDescription>
						</Alert>
					) : null}

					{showLostOrTransferredNotice ? (
						<Alert className="gap-2">
							<Info aria-hidden="true" />
							<AlertTitle className="leading-relaxed">
								แจ้งเตือนสถานะพิเศษ
							</AlertTitle>
							<AlertDescription className="leading-relaxed">
								สถานะนี้จะแสดงแถบแจ้งเตือนพิเศษบนหัวหน้าประวัติของ {petName}{" "}
								เพื่อให้ง่ายต่อการสังเกตของสัตวแพทย์และเจ้าหน้าที่ต้อนรับ
							</AlertDescription>
						</Alert>
					) : null}

					<DialogFooter>
						<DialogClose
							render={
								<Button
									type="button"
									variant="ghost"
									className={BUTTON_TRANSLUCENT_CLASSNAME}
									disabled={isUpdatingStatus}
								/>
							}
						>
							ยกเลิก
						</DialogClose>
						<Button
							type="submit"
							disabled={isUpdatingStatus}
							variant={
								selectedStatus === "DECEASED" ? "destructive" : "default"
							}
						>
							{isUpdatingStatus ? (
								<>
									<Loader2
										data-icon="inline-start"
										className="animate-spin"
										aria-hidden="true"
									/>
									<span>กำลังบันทึก...</span>
								</>
							) : selectedStatus === "DECEASED" ? (
								"ยืนยันสถานะเสียชีวิต"
							) : (
								"ยืนยันการเปลี่ยนสถานะ"
							)}
						</Button>
					</DialogFooter>
				</form>
			</DialogContent>
		</Dialog>
	);
}
