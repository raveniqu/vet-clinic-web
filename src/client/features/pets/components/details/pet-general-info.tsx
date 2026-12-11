import { usePetGeneralInfoContext } from "#/client/features/pets/contexts/pet-general-info.context";
import { AppAlert } from "#/client/shared/components/app-alert";
import { PetInitialHealthCard } from "./pet-initial-health-card";
import { PetOwnerSummaryCard } from "./pet-owner-summary-card";
import { PetProfileDetailsCard } from "./pet-profile-details-card";
import { PetStatusDialog } from "./pet-status-dialog";

export function PetGeneralInfo() {
	const {
		pet,
		isDeceased,
		isLost,
		hasTemperamentCaution,
		isHighTemperamentRisk,
		temperamentLabel,
		temperamentGuidance,
		formattedOwnerPhone,
		ownerDisplayName,
	} = usePetGeneralInfoContext();

	return (
		<div className="flex flex-col gap-6 pt-4">
			{isLost ? (
				<AppAlert
					alertType="ghost"
					title="สัตว์เลี้ยงอยู่ในสถานะแจ้งสูญหาย"
					description={`หากพบสัตว์เลี้ยงที่มีตำหนิหรือหมายเลขไมโครชิปตรงกับ ${pet.petName} กรุณาติดต่อเจ้าของ (${ownerDisplayName}) โทร ${formattedOwnerPhone} ทันที`}
				/>
			) : null}

			{isDeceased ? (
				<AppAlert
					alertType="negative"
					title="สัตว์เลี้ยงอยู่ในสถานะเสียชีวิต"
					description="ระบบระงับการนัดหมายและแจ้งเตือนใหม่โดยอัตโนมัติ และล็อกการแก้ไขข้อมูลประจำตัว (คงเก็บรักษาประวัติและข้อมูลเจ้าของไว้สำหรับการตรวจสอบย้อนหลัง หากลงบันทึกผิดพลาดสามารถเปลี่ยนสถานะกลับได้ที่ปุ่ม &ldquo;เปลี่ยนสถานะ&rdquo;)"
				/>
			) : null}

			{pet.status === "TRANSFERRED" || pet.status === "INACTIVE" ? (
				<AppAlert
					alertType="info"
					title={
						pet.status === "TRANSFERRED"
							? "สัตว์เลี้ยงย้ายคลินิกถาวรแล้ว"
							: "บัญชีสัตว์เลี้ยงถูกปิดใช้งานชั่วคราว"
					}
					description="กรุณาตรวจสอบสถานะกับเจ้าของก่อนสร้างนัดหมายหรือเปิดเวชระเบียนใหม่"
				/>
			) : null}

			{!isDeceased && hasTemperamentCaution ? (
				<AppAlert
					alertType={isHighTemperamentRisk ? "negative" : "warning"}
					title={`ข้อควรระวังการจับบังคับ: ${temperamentLabel}`}
					description={temperamentGuidance}
				/>
			) : null}

			<div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
				<div className="flex flex-col gap-6 lg:col-span-7">
					<PetProfileDetailsCard />
					<PetInitialHealthCard />
				</div>
				<div className="lg:col-span-5">
					<PetOwnerSummaryCard />
				</div>
			</div>

			<PetStatusDialog />
		</div>
	);
}
