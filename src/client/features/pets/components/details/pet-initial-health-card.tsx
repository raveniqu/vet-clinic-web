import { ClipboardList } from "lucide-react";
import { usePetGeneralInfoContext } from "#/client/features/pets/contexts/pet-general-info.context";
import { InfoBadge } from "#/client/shared/components/app-badge";
import {
	AppCard,
	AppCardAction,
	AppCardContent,
	AppCardHeader,
	AppCardTitle,
} from "#/client/shared/components/app-card";
import { Item } from "#/client/shared/shadcn/components/ui/item";

export function PetInitialHealthCard() {
	const { pet } = usePetGeneralInfoContext();

	const allergyHistory = pet.initialAllergyHistory?.trim() ?? "";
	const medicalHistory = pet.initialMedicalHistory?.trim() ?? "";

	return (
		<AppCard>
			<AppCardHeader className="items-center">
				<AppCardTitle>
					<ClipboardList
						className="size-4 shrink-0 text-primary"
						aria-hidden="true"
					/>
					<span className="truncate">ข้อมูลสุขภาพเบื้องต้นตอนลงทะเบียน</span>
				</AppCardTitle>
				<AppCardAction>
					<InfoBadge>ข้อมูลแรกรับ (เจ้าของแจ้ง)</InfoBadge>
				</AppCardAction>
			</AppCardHeader>

			<AppCardContent className="gap-4">
				<p className="text-sm leading-relaxed text-muted-foreground">
					บันทึกคำบอกเล่าเบื้องต้น ณ วันที่ลงทะเบียนครั้งแรก
					หากต้องการยืนยันหรือแก้ไขประวัติการรักษาให้ดำเนินการในแท็บ
					&ldquo;แพ้ยา/โรคเรื้อรัง&rdquo; และหน้าเวชระเบียน
				</p>

				<dl className="grid grid-cols-1 gap-4">
					<Item variant="muted" className="block p-4">
						<div className="flex flex-col gap-2">
							<dt className="text-xs font-medium text-muted-foreground">
								ประวัติแพ้ยา วัคซีน หรืออาหารเบื้องต้น
							</dt>
							<dd
								className={
									allergyHistory
										? "text-sm leading-relaxed font-medium text-foreground"
										: "text-sm leading-relaxed text-muted-foreground"
								}
							>
								{allergyHistory || "ไม่ได้แจ้งประวัติการแพ้เบื้องต้น"}
							</dd>
						</div>
					</Item>

					<Item variant="muted" className="block p-4">
						<div className="flex flex-col gap-2">
							<dt className="text-xs font-medium text-muted-foreground">
								โรคประจำตัวหรือภาวะสุขภาพเดิมเบื้องต้น
							</dt>
							<dd
								className={
									medicalHistory
										? "text-sm leading-relaxed font-medium text-foreground"
										: "text-sm leading-relaxed text-muted-foreground"
								}
							>
								{medicalHistory || "ไม่ได้แจ้งโรคประจำตัวหรือภาวะสุขภาพเดิมเบื้องต้น"}
							</dd>
						</div>
					</Item>
				</dl>
			</AppCardContent>
		</AppCard>
	);
}
