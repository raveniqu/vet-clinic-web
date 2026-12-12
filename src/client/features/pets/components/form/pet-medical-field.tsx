import { Info, Pill } from "lucide-react";
import { usePetCautionForm } from "#/client/features/pets/hooks/use-pet-caution-form";
import {
	AppFieldDescription,
	AppFieldLabel,
	AppFieldLegend,
	AppFieldSet,
} from "#/client/shared/components/app-field";
import { INPUT_GROUP_CLASSNAME } from "#/client/shared/components/app-input-group";
import {
	Alert,
	AlertDescription,
	AlertTitle,
} from "#/client/shared/shadcn/components/ui/alert";
import { Field } from "#/client/shared/shadcn/components/ui/field";
import { Textarea } from "#/client/shared/shadcn/components/ui/textarea";

export function PetMedicalField() {
	const {
		isEdit,
		allergies,
		handleAllergiesChange,
		medicalNotes,
		handleMedicalNotesChange,
	} = usePetCautionForm();

	return (
		<AppFieldSet>
			<AppFieldLegend>
				<Pill aria-hidden="true" />
				<span>
					{isEdit
						? "ข้อควรระวังทางการแพทย์และประวัติการแพ้"
						: "ข้อมูลสุขภาพเบื้องต้นที่เจ้าของแจ้ง"}
				</span>
			</AppFieldLegend>

			{isEdit ? (
				<Alert className="gap-2 has-[>svg]:gap-x-4">
					<Info aria-hidden="true" />
					<AlertTitle>
						ประวัติการแพ้ยาและโรคประจำตัวจัดการผ่านระบบเวชระเบียน
					</AlertTitle>
					<AlertDescription className="leading-relaxed">
						เพื่อความปลอดภัยทางคลินิกและรักษาประวัติการยืนยันโดยสัตวแพทย์ กรุณาดูข้อมูลที่แท็บ
						&ldquo;แพ้ยา/โรคเรื้อรัง&rdquo; หรือเพิ่ม/แก้ไขรายการผ่านหน้าเวชระเบียน
					</AlertDescription>
				</Alert>
			) : (
				<>
					<Field className="gap-2">
						<AppFieldLabel htmlFor="pet-allergies">
							ประวัติแพ้ยา วัคซีน หรืออาหารเบื้องต้น (ไม่บังคับ)
						</AppFieldLabel>
						<Textarea
							id="pet-allergies"
							value={allergies}
							onChange={handleAllergiesChange}
							placeholder="เช่น ยาเพนิซิลลิน, เซฟาเลกซิน, ไอเวอร์เมกติน, โปรตีนจากไก่"
							className={`min-h-18 ${INPUT_GROUP_CLASSNAME}`}
							aria-describedby="pet-allergies-description"
						/>
						<AppFieldDescription id="pet-allergies-description">
							บันทึกเป็นข้อมูลเบื้องต้นในสถานะ &ldquo;เจ้าของแจ้ง (รอยืนยัน)&rdquo;
							เพื่อให้สัตวแพทย์ตรวจสอบในเวชระเบียน
						</AppFieldDescription>
					</Field>

					<Field className="gap-2">
						<AppFieldLabel htmlFor="pet-notes">
							โรคประจำตัวหรือภาวะสุขภาพเดิมเบื้องต้น (ไม่บังคับ)
						</AppFieldLabel>
						<Textarea
							id="pet-notes"
							value={medicalNotes}
							onChange={handleMedicalNotesChange}
							placeholder="เช่น โรคไตเรื้อรัง, เคยขาหักมาก่อน, ผิวหนังแพ้ง่าย"
							className={`min-h-18 ${INPUT_GROUP_CLASSNAME}`}
							aria-describedby="pet-notes-description"
						/>
						<AppFieldDescription id="pet-notes-description">
							บันทึกเป็นข้อมูลเบื้องต้นในสถานะ &ldquo;เจ้าของแจ้ง (รอยืนยัน)&rdquo;
							หากพบเพิ่มเติมภายหลังให้บันทึกในเวชระเบียน
						</AppFieldDescription>
					</Field>
				</>
			)}
		</AppFieldSet>
	);
}
