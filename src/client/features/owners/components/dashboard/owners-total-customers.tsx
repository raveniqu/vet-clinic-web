import { cn } from "cn";
import {
	Building2,
	Check,
	RotateCw,
	UserRound,
	UsersRound,
} from "lucide-react";
import { useOwnersTotalCustomers } from "#/client/features/owners/hooks/use-owners-total-customers";
import {
	AppCard,
	AppCardContent,
	AppCardDescription,
	AppCardFooter,
	AppCardFooterDescription,
	AppCardHeader,
	AppCardTitle,
} from "#/client/shared/components/app-card";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import {
	Item,
	ItemContent,
	ItemDescription,
	ItemGroup,
	ItemTitle,
} from "#/client/shared/shadcn/components/ui/item";
import { Skeleton } from "#/client/shared/shadcn/components/ui/skeleton";

export function OwnersTotalCustomers() {
	const {
		isMobile,
		totalOwnersCount,
		individualCount,
		juristicCount,
		isPending,
		isError,
		activeOwnerTypeLabel,
		isIndividualSelected,
		isJuristicSelected,
		handleToggleIndividual,
		handleToggleJuristic,
		handleClearOwnerType,
		handleRetry,
	} = useOwnersTotalCustomers();

	return (
		<AppCard>
			<AppCardHeader>
				<AppCardTitle>
					<UsersRound className="size-4 text-primary" aria-hidden="true" />
					<span>ลูกค้าทั้งหมด</span>
				</AppCardTitle>
				<AppCardDescription>สรุปจำนวนเจ้าของสัตว์เลี้ยงที่ใช้งานอยู่</AppCardDescription>
			</AppCardHeader>
			<AppCardContent className="justify-between">
				<div className="flex items-baseline justify-between gap-2">
					{isPending ? (
						<Skeleton className="h-9 w-20" />
					) : (
						<div className="flex items-baseline gap-2">
							<span className="text-2xl font-bold tracking-tight text-foreground tabular-nums sm:text-3xl">
								{totalOwnersCount ?? "—"}
							</span>
							<span className="text-sm text-muted-foreground">ราย</span>
						</div>
					)}
					{isError ? (
						<Button
							type="button"
							size="sm"
							variant="outline"
							onClick={handleRetry}
						>
							<RotateCw data-icon="inline-start" aria-hidden="true" />
							<span>ลองใหม่</span>
						</Button>
					) : activeOwnerTypeLabel ? (
						<Button
							type="button"
							size="sm"
							variant="ghost"
							onClick={handleClearOwnerType}
						>
							ดูทั้งหมด
						</Button>
					) : null}
				</div>

				<ItemGroup className="grid grid-cols-1 gap-2 xs:grid-cols-2">
					<Item
						variant={isIndividualSelected ? "muted" : "outline"}
						render={
							isMobile ? undefined : (
								<button
									type="button"
									aria-pressed={isIndividualSelected}
									aria-label={`กรองเฉพาะบุคคลธรรมดา (${individualCount ?? 0} ราย)`}
									onClick={handleToggleIndividual}
								/>
							)
						}
						className={cn(
							"gap-2 rounded-lg px-3 py-2 text-left transition-colors",
							!isMobile && "cursor-pointer hover:bg-muted/60",
							isIndividualSelected &&
								"bg-primary/10 text-primary hover:bg-primary/15",
						)}
					>
						<ItemContent className="flex flex-row items-center justify-between gap-2">
							<ItemDescription
								className={cn(
									"flex items-center gap-2 text-sm",
									isIndividualSelected && "font-medium text-primary",
								)}
							>
								{isIndividualSelected ? (
									<Check className="size-4 shrink-0" aria-hidden="true" />
								) : (
									<UserRound className="size-4 shrink-0" aria-hidden="true" />
								)}
								<span>บุคคลธรรมดา</span>
							</ItemDescription>
							<ItemTitle
								className={cn(
									"shrink-0 text-sm font-semibold tabular-nums",
									isIndividualSelected ? "text-primary" : "text-foreground",
								)}
							>
								{isPending ? (
									<Skeleton className="h-4 w-8" />
								) : (
									(individualCount ?? "—")
								)}
							</ItemTitle>
						</ItemContent>
					</Item>

					<Item
						variant={isJuristicSelected ? "muted" : "outline"}
						render={
							isMobile ? undefined : (
								<button
									type="button"
									aria-pressed={isJuristicSelected}
									aria-label={`กรองเฉพาะนิติบุคคล (${juristicCount ?? 0} ราย)`}
									onClick={handleToggleJuristic}
								/>
							)
						}
						className={cn(
							"gap-2 rounded-lg px-3 py-2 text-left transition-colors",
							!isMobile && "cursor-pointer hover:bg-muted/60",
							isJuristicSelected &&
								"bg-primary/10 text-primary hover:bg-primary/15",
						)}
					>
						<ItemContent className="flex flex-row items-center justify-between gap-2">
							<ItemDescription
								className={cn(
									"flex items-center gap-2 text-sm",
									isJuristicSelected && "font-medium text-primary",
								)}
							>
								{isJuristicSelected ? (
									<Check className="size-4 shrink-0" aria-hidden="true" />
								) : (
									<Building2 className="size-4 shrink-0" aria-hidden="true" />
								)}
								<span>นิติบุคคล</span>
							</ItemDescription>
							<ItemTitle
								className={cn(
									"shrink-0 text-sm font-semibold tabular-nums",
									isJuristicSelected ? "text-primary" : "text-foreground",
								)}
							>
								{isPending ? (
									<Skeleton className="h-4 w-8" />
								) : (
									(juristicCount ?? "—")
								)}
							</ItemTitle>
						</ItemContent>
					</Item>
				</ItemGroup>
			</AppCardContent>
			{isError || !isMobile ? (
				<AppCardFooter>
					<AppCardFooterDescription className="tabular-nums">
						{isError
							? "ไม่สามารถโหลดข้อมูลสรุปล่าสุดได้ กรุณากดลองใหม่"
							: activeOwnerTypeLabel
								? `กำลังกรอง: ${activeOwnerTypeLabel} · คลิกซ้ำเพื่อแสดงทั้งหมด`
								: "คลิกประเภทลูกค้าเพื่อกรองรายชื่อในตาราง"}
					</AppCardFooterDescription>
				</AppCardFooter>
			) : null}
		</AppCard>
	);
}
