import { Link } from "@tanstack/react-router";
import { cn } from "cn";
import { ChevronRight, Clock } from "lucide-react";
import { usePetsDataMock } from "#/client/features/pets/hooks/use-pets-data.mock";
import {
	formatPetStatusShortLabel,
	formatSpeciesDisplayLabel,
	getSpeciesBadgeToneClass,
	resolveSpeciesGroupFromCode,
} from "#/client/features/pets/models/pet-display.model";
import {
	GhostBadge,
	NegativeBadge,
	SuccessBadge,
	WarningBadge,
} from "#/client/shared/components/app-badge";
import { AppButtonLink } from "#/client/shared/components/app-link";
import { AppSpeciesIcon } from "#/client/shared/components/app-species-icon";
import { formatPetAge } from "#/client/shared/helpers/formatters";
import {
	Card,
	CardAction,
	CardContent,
	CardFooter,
	CardHeader,
	CardTitle,
} from "#/client/shared/shadcn/components/ui/card";
import { Item } from "#/client/shared/shadcn/components/ui/item";
import { PetsEmpty } from "./pets-empty";

export function PetsCardView() {
	const { petsDataMock } = usePetsDataMock();

	if (petsDataMock.length === 0) {
		return (
			<Card size="sm" className="col-span-full">
				<CardContent>
					<PetsEmpty />
				</CardContent>
			</Card>
		);
	}

	return (
		<div className="col-span-full flex flex-col gap-4">
			{petsDataMock.map((item) => {
				const speciesGroup = resolveSpeciesGroupFromCode(item.speciesCode);
				const statusLabel = formatPetStatusShortLabel(item.status);

				return (
					<Card key={item.petId} size="sm">
						<CardHeader className="items-center">
							<div className="flex min-w-0 items-center gap-3">
								<div
									className={cn(
										"flex size-11 shrink-0 items-center justify-center rounded-xl",
										getSpeciesBadgeToneClass(speciesGroup),
									)}
								>
									<AppSpeciesIcon
										code={item.speciesCode}
										className="size-6 stroke-1"
										aria-hidden="true"
									/>
								</div>
								<CardTitle className="flex min-w-0 flex-wrap items-center gap-2 text-base leading-snug">
									<Link
										to="/pets/$petId"
										params={{ petId: String(item.petId) }}
										className="truncate font-semibold text-primary underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
									>
										{item.petName}
									</Link>
									{item.status === "ACTIVE" ? (
										<SuccessBadge>{statusLabel}</SuccessBadge>
									) : item.status === "LOST" || item.status === "DECEASED" ? (
										<NegativeBadge>{statusLabel}</NegativeBadge>
									) : item.status === "TRANSFERRED" ? (
										<WarningBadge>{statusLabel}</WarningBadge>
									) : (
										<GhostBadge>{statusLabel}</GhostBadge>
									)}
								</CardTitle>
							</div>
							<CardAction>
								{item.reproductiveStatus === "INTACT" ? (
									<NegativeBadge>ยังไม่ทำหมัน</NegativeBadge>
								) : null}
								{item.reproductiveStatus === "NEUTERED" ? (
									<SuccessBadge>ทำหมันแล้ว</SuccessBadge>
								) : null}
								{item.reproductiveStatus === "UNKNOWN" ? (
									<GhostBadge>ยังไม่ทราบ</GhostBadge>
								) : null}
							</CardAction>
						</CardHeader>

						<CardContent>
							<Item variant="muted" className="block p-3">
								<dl className="grid grid-cols-2 gap-x-4 gap-y-3">
									<div className="flex min-w-0 flex-col gap-1">
										<dt className="text-xs text-muted-foreground">ประเภท</dt>
										<dd className="text-sm font-medium text-foreground">
											{formatSpeciesDisplayLabel(item.speciesCode)}
										</dd>
									</div>
									<div className="flex min-w-0 flex-col gap-1">
										<dt className="text-xs text-muted-foreground">อายุ</dt>
										<dd className="text-sm font-medium text-foreground tabular-nums">
											{formatPetAge(
												item.dateOfBirth,
												item.isEstimatedDateOfBirth,
												"ไม่ทราบอายุ",
											)}
										</dd>
									</div>
									<div className="col-span-2 flex min-w-0 flex-col gap-1">
										<dt className="text-xs text-muted-foreground">พันธุ์</dt>
										<dd className="text-sm leading-relaxed font-medium text-foreground">
											{item.breedCode ?? "ไม่ระบุ"}
										</dd>
									</div>
								</dl>
							</Item>
						</CardContent>

						<CardFooter className="flex flex-wrap items-center justify-between gap-2">
							<WarningBadge>
								<Clock aria-hidden="true" />
								<span>นัดวัคซีน: รอเชื่อม API</span>
							</WarningBadge>
							<AppButtonLink
								to="/pets/$petId"
								params={{ petId: String(item.petId) }}
								variant="link"
								size="xs"
								className="shrink-0 px-2"
							>
								<span>ดูข้อมูล</span>
								<ChevronRight data-icon="inline-end" aria-hidden="true" />
							</AppButtonLink>
						</CardFooter>
					</Card>
				);
			})}
		</div>
	);
}
