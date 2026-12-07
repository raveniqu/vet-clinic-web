import { Link } from "@tanstack/react-router";
import {
	ChevronDown,
	ChevronLeft,
	ChevronRight,
	Clock,
	ExternalLink,
} from "lucide-react";
import { usePetsDataMock } from "#/client/features/pets/hooks/use-pets-data.mock";
import {
	formatPetOwnerDisplayName,
	formatSpeciesDisplayLabel,
} from "#/client/features/pets/models/pet-display.model";
import {
	GhostBadge,
	NegativeBadge,
	SuccessBadge,
	WarningBadge,
} from "#/client/shared/components/app-badge";
import {
	AppCard,
	AppCardContent,
	AppCardFooter,
	AppCardFooterDetails,
} from "#/client/shared/components/app-card";
import { BUTTON_TRANSLUCENT_CLASSNAME } from "#/client/shared/components/app-link";
import {
	formatPetAge,
	formatPhoneNumber,
} from "#/client/shared/helpers/formatters";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "#/client/shared/shadcn/components/ui/table";
import { PetsEmpty } from "./pets-empty";

export function PetsTableView() {
	const { petsDataMock } = usePetsDataMock();
	return (
		<AppCard className="col-span-full!">
			<AppCardContent>
				<Table>
					<TableHeader>
						<TableRow>
							<TableHead>ชื่อ/รหัส</TableHead>
							<TableHead>ชนิด/สายพันธุ์</TableHead>
							<TableHead>อายุ</TableHead>
							<TableHead>น้ำหนัก</TableHead>
							<TableHead>สถานะทำหมัน</TableHead>
							<TableHead>ครบกำหนดวัคซีน</TableHead>
							<TableHead>เจ้าของ</TableHead>
							<TableHead>เบอร์ติดต่อ</TableHead>
						</TableRow>
					</TableHeader>
					<TableBody className="w-full">
						{petsDataMock.length !== 0 ? (
							petsDataMock.map((item) => (
								<TableRow key={item.petId} className="group/row">
									<TableCell className="min-w-12">
										<div className="flex flex-col">
											<Link
												to="/pets/$petId"
												params={{ petId: item.petId.toString() }}
												className="inline-flex items-center gap-2 text-base font-semibold group-hover/row:text-primary"
											>
												<span>{item.petName}</span>
												<ExternalLink className="size-4 stroke-1 opacity-0 transition-opacity group-hover/row:opacity-100" />
											</Link>
											<span className="font-mono text-sm text-muted-foreground">
												{item.petCode}
											</span>
										</div>
									</TableCell>
									<TableCell className="min-w-16 text-muted-foreground">
										{formatSpeciesDisplayLabel(item.speciesCode)} (
										{item.breedCode ?? "ไม่ระบุ"})
									</TableCell>
									<TableCell>
										{formatPetAge(
											item.dateOfBirth,
											item.isEstimatedDateOfBirth,
											"—",
										)}
									</TableCell>
									<TableCell className="tabular-nums">
										{item.latestWeightKg !== null
											? `${item.latestWeightKg} kg`
											: "—"}
									</TableCell>
									<TableCell>
										{item.reproductiveStatus === "NEUTERED" ? (
											<SuccessBadge>ทำแล้ว</SuccessBadge>
										) : null}
										{item.reproductiveStatus === "INTACT" ? (
											<NegativeBadge>ยังไม่ทำ</NegativeBadge>
										) : null}
										{item.reproductiveStatus === "UNKNOWN" ? (
											<GhostBadge>ยังไม่ทราบ</GhostBadge>
										) : null}
									</TableCell>
									<TableCell>
										<WarningBadge>
											<Clock />
											<span>รอเชื่อม API</span>
										</WarningBadge>
									</TableCell>
									<TableCell>{formatPetOwnerDisplayName(item.owner)}</TableCell>
									<TableCell>
										{formatPhoneNumber(item.owner.phoneNumber)}
									</TableCell>
								</TableRow>
							))
						) : (
							<TableRow className="hover:bg-transparent">
								<TableCell colSpan={8} className="p-0 whitespace-normal">
									<PetsEmpty />
								</TableCell>
							</TableRow>
						)}
					</TableBody>
				</Table>
			</AppCardContent>
			<AppCardFooter>
				<AppCardFooterDetails className="flex items-center gap-2 text-muted-foreground">
					<span className="text-sm">แสดงต่อหน้า</span>
					<Button
						variant="ghost"
						size="sm"
						className={BUTTON_TRANSLUCENT_CLASSNAME}
					>
						<span>10</span>
						<ChevronDown />
					</Button>
					<span className="text-sm">แสดง 1-10 จาก 25 รายการ</span>
				</AppCardFooterDetails>
				<AppCardFooterDetails className="flex items-center gap-2 text-muted-foreground">
					<ChevronLeft className="size-4" />
					<Button
						variant="ghost"
						size="sm"
						className={BUTTON_TRANSLUCENT_CLASSNAME}
					>
						1
					</Button>
					<Button
						variant="ghost"
						size="sm"
						className="border-0 dark:ring dark:ring-border"
					>
						2
					</Button>
					<Button
						variant="ghost"
						size="sm"
						className="border-0 dark:ring dark:ring-border"
					>
						3
					</Button>
					<ChevronRight className="size-4" />
				</AppCardFooterDetails>
			</AppCardFooter>
		</AppCard>
	);
}
