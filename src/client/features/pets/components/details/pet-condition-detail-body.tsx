import { Info } from "lucide-react";
import { usePetAllergyRecordsContext } from "#/client/features/pets/contexts/pet-allergy-records.context";
import {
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

export function PetConditionDetailBody() {
	const { selectedDetail } = usePetAllergyRecordsContext();

	if (selectedDetail?.kind !== "CONDITION") {
		return null;
	}

	const condition = selectedDetail.data;

	return (
		<div className="flex flex-1 flex-col gap-6 overflow-y-auto p-6">
			{condition.resolvedReason ? (
				<Alert className="gap-2 has-[>svg]:gap-x-4">
					<Info aria-hidden="true" />
					<AlertTitle>บันทึกการปิดภาวะโรค</AlertTitle>
					<AlertDescription className="leading-relaxed">
						{condition.resolvedReason}
					</AlertDescription>
				</Alert>
			) : null}

			<section className="flex flex-col gap-2">
				<h3 className="text-sm font-semibold text-foreground">
					แนวทางการดูแลต่อเนื่องและข้อจำกัดทางการแพทย์
				</h3>
				<p className="text-sm leading-relaxed text-muted-foreground">
					{condition.managementNotes}
				</p>
			</section>

			<Separator />

			<section className="flex flex-col gap-4">
				<h3 className="text-sm font-semibold text-foreground">
					ข้อมูลการวินิจฉัยและแหล่งที่มา
				</h3>
				<ItemGroup className="grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2">
					<Item size="xs" className="gap-2 p-0">
						<ItemContent className="gap-2">
							<ItemDescription>แหล่งข้อมูล</ItemDescription>
							<ItemTitle>
								{formatDataSourceLabel(condition.dataSource)}
							</ItemTitle>
						</ItemContent>
					</Item>

					<Item size="xs" className="gap-2 p-0">
						<ItemContent className="gap-2">
							<ItemDescription>วันที่เริ่มวินิจฉัย</ItemDescription>
							<ItemTitle className="tabular-nums">
								{condition.diagnosedDate ? (
									<time dateTime={condition.diagnosedDate}>
										{formatSafetyLongDate(condition.diagnosedDate)}
									</time>
								) : (
									"ไม่ระบุวันที่"
								)}
							</ItemTitle>
						</ItemContent>
					</Item>

					{condition.externalClinicName ? (
						<Item size="xs" className="gap-2 p-0 sm:col-span-2">
							<ItemContent className="gap-2">
								<ItemDescription>สถานพยาบาลเดิมที่วินิจฉัย</ItemDescription>
								<ItemTitle>{condition.externalClinicName}</ItemTitle>
							</ItemContent>
						</Item>
					) : (
						<Item size="xs" className="gap-2 p-0">
							<ItemContent className="gap-2">
								<ItemDescription>สัตวแพทย์ผู้วินิจฉัย</ItemDescription>
								<ItemTitle>{condition.diagnosedByName ?? "—"}</ItemTitle>
							</ItemContent>
						</Item>
					)}

					<Item size="xs" className="gap-2 p-0">
						<ItemContent className="gap-2">
							<ItemDescription>ผู้บันทึกข้อมูล</ItemDescription>
							<ItemTitle>{condition.recordedByName}</ItemTitle>
						</ItemContent>
					</Item>

					<Item size="xs" className="gap-2 p-0">
						<ItemContent className="gap-2">
							<ItemDescription>รหัสเวชระเบียน (Encounter)</ItemDescription>
							<ItemTitle className="font-mono tabular-nums">
								{condition.encounterCode ?? "—"}
							</ItemTitle>
						</ItemContent>
					</Item>
				</ItemGroup>
			</section>
		</div>
	);
}
