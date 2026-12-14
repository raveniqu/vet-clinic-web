import { HelpCircle, Info, OctagonAlert } from "lucide-react";
import { usePetAllergyRecordsContext } from "#/client/features/pets/contexts/pet-allergy-records.context";
import {
	formatAllergySeverityLabel,
	formatAllergyVerificationLabel,
	formatDataSourceLabel,
	formatSafetyLongDate,
} from "#/client/features/pets/helpers/pet-allergy-records.helper";
import {
	Alert,
	AlertDescription,
	AlertTitle,
} from "#/client/shared/shadcn/components/ui/alert";
import {
	Item,
	ItemContent,
	ItemDescription,
	ItemGroup,
	ItemTitle,
} from "#/client/shared/shadcn/components/ui/item";
import { Separator } from "#/client/shared/shadcn/components/ui/separator";

export function PetAllergyDetailBody() {
	const { selectedDetail } = usePetAllergyRecordsContext();

	if (selectedDetail?.kind !== "ALLERGY") {
		return null;
	}

	const allergy = selectedDetail.data;

	return (
		<div className="flex flex-1 flex-col gap-6 overflow-y-auto p-6">
			{allergy.severity === "LIFE_THREATENING" ||
			allergy.severity === "SEVERE" ? (
				<Alert variant="destructive" className="gap-2 has-[>svg]:gap-x-4">
					<OctagonAlert aria-hidden="true" />
					<AlertTitle>
						ความเสี่ยงระดับ
						{formatAllergySeverityLabel(allergy.severity)}
					</AlertTitle>
					<AlertDescription className="leading-relaxed">
						ต้องแจ้งเตือนสัตวแพทย์และห้องยาทุกครั้งก่อนสั่งจ่ายยาหรือทำหัตถการที่อาจเกี่ยวข้องกับสารนี้
					</AlertDescription>
				</Alert>
			) : null}

			{allergy.verificationStatus === "SUSPECTED" ? (
				<Alert className="gap-2 has-[>svg]:gap-x-4">
					<HelpCircle aria-hidden="true" />
					<AlertTitle>สถานะสงสัย / รอสัตวแพทย์ยืนยัน</AlertTitle>
					<AlertDescription className="leading-relaxed">
						รายการนี้ยังไม่ผ่านการยืนยันทางคลินิกอย่างเป็นทางการ
						ควรซักประวัติเพิ่มเติมในห้องตรวจเพื่อยืนยันหรือยกเลิกสถานะ
					</AlertDescription>
				</Alert>
			) : null}

			{allergy.refutedOrResolvedReason ? (
				<Alert className="gap-2 has-[>svg]:gap-x-4">
					<Info aria-hidden="true" />
					<AlertTitle>
						เหตุผลการเปลี่ยนสถานะ (
						{formatAllergyVerificationLabel(allergy.verificationStatus)})
					</AlertTitle>
					<AlertDescription className="leading-relaxed">
						{allergy.refutedOrResolvedReason}
					</AlertDescription>
				</Alert>
			) : null}

			<section className="flex flex-col gap-2">
				<h3 className="text-sm font-semibold text-foreground">
					อาการและปฏิกิริยาที่พบ
				</h3>
				<p className="text-sm leading-relaxed text-muted-foreground">
					{allergy.reactionDescription}
				</p>
			</section>

			<Separator />

			<section className="flex flex-col gap-4">
				<h3 className="text-sm font-semibold text-foreground">
					แหล่งที่มาและการยืนยันข้อมูล
				</h3>
				<ItemGroup className="grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2">
					<Item size="xs" className="gap-2 p-0">
						<ItemContent className="gap-2">
							<ItemDescription>แหล่งข้อมูล</ItemDescription>
							<ItemTitle>{formatDataSourceLabel(allergy.dataSource)}</ItemTitle>
						</ItemContent>
					</Item>

					<Item size="xs" className="gap-2 p-0">
						<ItemContent className="gap-2">
							<ItemDescription>วันที่เริ่มพบอาการ</ItemDescription>
							<ItemTitle className="tabular-nums">
								{allergy.identifiedDate ? (
									<time dateTime={allergy.identifiedDate}>
										{formatSafetyLongDate(allergy.identifiedDate)}
									</time>
								) : (
									"ไม่ระบุวันที่"
								)}
							</ItemTitle>
						</ItemContent>
					</Item>

					<Item size="xs" className="gap-2 p-0">
						<ItemContent className="gap-2">
							<ItemDescription>ผู้บันทึกข้อมูล</ItemDescription>
							<ItemTitle>{allergy.recordedByName}</ItemTitle>
						</ItemContent>
					</Item>

					<Item size="xs" className="gap-2 p-0">
						<ItemContent className="gap-2">
							<ItemDescription>สัตวแพทย์ผู้ยืนยัน / ทบทวน</ItemDescription>
							<ItemTitle>{allergy.verifiedByName ?? "ยังไม่ยืนยัน"}</ItemTitle>
						</ItemContent>
					</Item>

					<Item size="xs" className="gap-2 p-0">
						<ItemContent className="gap-2">
							<ItemDescription>วันที่ยืนยันล่าสุด</ItemDescription>
							<ItemTitle className="tabular-nums">
								{allergy.verifiedAt ? (
									<time dateTime={allergy.verifiedAt}>
										{formatSafetyLongDate(allergy.verifiedAt)}
									</time>
								) : (
									"—"
								)}
							</ItemTitle>
						</ItemContent>
					</Item>

					<Item size="xs" className="gap-2 p-0">
						<ItemContent className="gap-2">
							<ItemDescription>รหัสเวชระเบียน (Encounter)</ItemDescription>
							<ItemTitle className="font-mono tabular-nums">
								{allergy.encounterCode ?? "—"}
							</ItemTitle>
						</ItemContent>
					</Item>
				</ItemGroup>
			</section>

			{allergy.notes ? (
				<>
					<Separator />
					<section className="flex flex-col gap-2">
						<h3 className="text-sm font-semibold text-foreground">
							ข้อควรระวังและหมายเหตุเพิ่มเติม
						</h3>
						<p className="text-sm leading-relaxed text-muted-foreground">
							{allergy.notes}
						</p>
					</section>
				</>
			) : null}
		</div>
	);
}
