import { Dot, Eye } from "lucide-react";
import { usePetsDataMock } from "#/client/features/pets/hooks/use-pets-data.mock";
import {
	GhostBadge,
	NegativeBadge,
	SuccessBadge,
} from "#/client/shared/components/app-badge";
import {
	AppCard,
	AppCardContent,
	AppCardFooter,
} from "#/client/shared/components/app-card";
import { AppButtonLink } from "#/client/shared/components/app-link";
import {
	formatPetAge,
	formatPhoneNumber,
} from "#/client/shared/helpers/formatters";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "#/client/shared/shadcn/components/ui/table";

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
							<TableHead>อายุ/น้ำหนัก</TableHead>
							<TableHead>สถานะทำหมัน</TableHead>
							<TableHead>เจ้าของ/เบอร์โทร</TableHead>
							<TableHead></TableHead>
						</TableRow>
					</TableHeader>
					<TableBody>
						{petsDataMock.map((item) => (
							<TableRow key={item.petId}>
								<TableCell className="min-w-12">
									<div className="flex flex-col">
										<span className="font-semibold">{item.petName}</span>
										<span className="font-mono text-xs text-muted-foreground">
											{item.petCode}
										</span>
									</div>
								</TableCell>
								<TableCell className="min-w-16">
									<span className="text-muted-foreground">
										{item.speciesName} ({item.breedName})
									</span>
								</TableCell>
								<TableCell>
									<div className="flex flex-row">
										<span>
											{formatPetAge(
												item.dateOfBirth,
												item.birthDateIsEstimated,
											)}
										</span>
										<Dot />
										<span>
											{item.initialWeight.toFixed(1)} {item.weightUnit}
										</span>
									</div>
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
									{item.ownerName} ({formatPhoneNumber(item.ownerContact)})
								</TableCell>
								<TableCell>
									<AppButtonLink
										to="/pets/$petId"
										params={{ petId: item.petId.toString() }}
										size="icon"
										variant="ghost"
									>
										<Eye />
									</AppButtonLink>
								</TableCell>
							</TableRow>
						))}
					</TableBody>
				</Table>
			</AppCardContent>
			<AppCardFooter></AppCardFooter>
		</AppCard>
	);
}
