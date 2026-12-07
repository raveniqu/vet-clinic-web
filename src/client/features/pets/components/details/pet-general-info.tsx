import { Info, OctagonAlert, ShieldAlert, TriangleAlert } from "lucide-react";
import { usePetGeneralInfoContext } from "#/client/features/pets/contexts/pet-general-info.context";
import {
	Alert,
	AlertDescription,
	AlertTitle,
} from "#/client/shared/shadcn/components/ui/alert";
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
				<Alert
					variant="destructive"
					className="gap-2 border-0 bg-destructive/5 ring ring-destructive/20 has-[>svg]:gap-x-4"
				>
					<OctagonAlert aria-hidden="true" />
					<AlertTitle>สัตว์เลี้ยงอยู่ในสถานะแจ้งสูญหาย</AlertTitle>
					<AlertDescription className="leading-relaxed">
						หากพบสัตว์เลี้ยงที่มีตำหนิหรือหมายเลขไมโครชิปตรงกับ {pet.petName}{" "}
						กรุณาติดต่อเจ้าของ ({ownerDisplayName}) โทร {formattedOwnerPhone} ทันที
					</AlertDescription>
				</Alert>
			) : null}

			{isDeceased ? (
				<Alert
					variant="destructive"
					className="gap-2 border-0 bg-destructive/5 ring ring-destructive/20 has-[>svg]:gap-x-4"
				>
					<Info aria-hidden="true" />
					<AlertTitle>สัตว์เลี้ยงอยู่ในสถานะเสียชีวิต</AlertTitle>
					<AlertDescription className="leading-relaxed">
						ระบบระงับการนัดหมายและแจ้งเตือนใหม่โดยอัตโนมัติ และล็อกการแก้ไขข้อมูลประจำตัว
						(คงเก็บรักษาประวัติและข้อมูลเจ้าของไว้สำหรับการตรวจสอบย้อนหลัง
						หากลงบันทึกผิดพลาดสามารถเปลี่ยนสถานะกลับได้ที่ปุ่ม &ldquo;เปลี่ยนสถานะ&rdquo;)
					</AlertDescription>
				</Alert>
			) : null}

			{pet.status === "TRANSFERRED" || pet.status === "INACTIVE" ? (
				<Alert className="gap-2 has-[>svg]:gap-x-4">
					<Info aria-hidden="true" />
					<AlertTitle>
						{pet.status === "TRANSFERRED"
							? "สัตว์เลี้ยงย้ายคลินิกถาวรแล้ว"
							: "บัญชีสัตว์เลี้ยงถูกปิดใช้งานชั่วคราว"}
					</AlertTitle>
					<AlertDescription className="leading-relaxed">
						กรุณาตรวจสอบสถานะกับเจ้าของก่อนสร้างนัดหมายหรือเปิดเวชระเบียนใหม่
					</AlertDescription>
				</Alert>
			) : null}

			{!isDeceased && hasTemperamentCaution ? (
				<Alert
					variant={isHighTemperamentRisk ? "destructive" : "default"}
					className="gap-2 has-[>svg]:gap-x-4"
				>
					{isHighTemperamentRisk ? (
						<ShieldAlert aria-hidden="true" />
					) : (
						<TriangleAlert aria-hidden="true" />
					)}
					<AlertTitle>ข้อควรระวังการจับบังคับ: {temperamentLabel}</AlertTitle>
					<AlertDescription className="leading-relaxed">
						{temperamentGuidance}
					</AlertDescription>
				</Alert>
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
