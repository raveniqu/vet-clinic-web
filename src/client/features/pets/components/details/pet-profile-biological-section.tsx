import { usePetGeneralInfoContext } from "#/client/features/pets/contexts/pet-general-info.context";
import {
	GhostBadge,
	NegativeBadge,
	SuccessBadge,
} from "#/client/shared/components/app-badge";

export function PetProfileBiologicalSection() {
	const {
		pet,
		speciesDisplayLabel,
		breedDisplayLabel,
		sexLabel,
		reproductiveLabel,
		ageLabel,
		formattedDobLabel,
		initialWeightLabel,
	} = usePetGeneralInfoContext();

	return (
		<section className="flex flex-col gap-4">
			<h3 className="text-sm font-semibold text-muted-foreground">
				ข้อมูลชีวภาพและลักษณะเฉพาะตัว
			</h3>
			<dl className="grid grid-cols-1 items-start gap-x-6 gap-y-4 sm:grid-cols-2 lg:grid-cols-3">
				<div className="flex min-w-0 flex-col gap-1">
					<dt className="text-xs text-muted-foreground">ชนิดสัตว์</dt>
					<dd className="text-sm font-medium text-foreground">
						{speciesDisplayLabel}
					</dd>
				</div>

				<div className="flex min-w-0 flex-col gap-1">
					<dt className="text-xs text-muted-foreground">สายพันธุ์</dt>
					<dd className="text-sm leading-relaxed font-medium text-foreground">
						{breedDisplayLabel}
					</dd>
				</div>

				<div className="flex min-w-0 flex-col gap-1">
					<dt className="text-xs text-muted-foreground">เพศ</dt>
					<dd className="text-sm font-medium text-foreground">{sexLabel}</dd>
				</div>

				<div className="flex min-w-0 flex-col gap-1">
					<dt className="text-xs text-muted-foreground">สถานะการทำหมัน</dt>
					<dd className="pt-1">
						{pet.reproductiveStatus === "NEUTERED" ? (
							<SuccessBadge>{reproductiveLabel}</SuccessBadge>
						) : pet.reproductiveStatus === "INTACT" ? (
							<NegativeBadge>{reproductiveLabel}</NegativeBadge>
						) : (
							<GhostBadge>{reproductiveLabel}</GhostBadge>
						)}
					</dd>
				</div>

				<div className="flex min-w-0 flex-col gap-1">
					<dt className="text-xs text-muted-foreground">วันเกิดและอายุ</dt>
					<dd className="flex flex-col gap-1 tabular-nums">
						{pet.dateOfBirth ? (
							<>
								<time
									dateTime={pet.dateOfBirth}
									className="text-sm font-medium text-foreground"
								>
									{formattedDobLabel}
								</time>
								<span className="text-xs text-muted-foreground">
									อายุ {ageLabel}
									{pet.isEstimatedDateOfBirth ? " · โดยประมาณ" : ""}
								</span>
							</>
						) : (
							<span className="text-sm text-muted-foreground">ไม่ทราบวันเกิด</span>
						)}
					</dd>
				</div>

				<div className="flex min-w-0 flex-col gap-1">
					<dt className="text-xs text-muted-foreground">
						น้ำหนักแรกรับ (ตอนลงทะเบียน)
					</dt>
					<dd className="text-sm font-medium text-foreground tabular-nums">
						{initialWeightLabel}
					</dd>
				</div>

				<div className="flex min-w-0 flex-col gap-1 sm:col-span-2 lg:col-span-3">
					<dt className="text-xs text-muted-foreground">สีขนและตำหนิเด่น</dt>
					<dd className="text-sm leading-relaxed font-medium text-foreground">
						{pet.color || "ไม่ได้ระบุสีขนและลักษณะเด่น"}
					</dd>
				</div>
			</dl>
		</section>
	);
}
