import {
	Calendar,
	Check,
	ChevronLeft,
	ChevronRight,
	ClipboardList,
	Search,
} from "lucide-react";
import { useAppointmentHeaderContext } from "#/client/features/appointments-new/contexts/dashboard-header.context";
import { NewAppointmentSheetProvider } from "#/client/features/appointments-new/contexts/new-appointment-sheet.context";
import { AppDashboardHeader } from "#/client/shared/components/app-dashboard";
import {
	AppButtonLink,
	BUTTON_TRANSLUCENT_CLASSNAME,
} from "#/client/shared/components/app-link";
import {
	AppSelectContent,
	AppSelectTrigger,
} from "#/client/shared/components/app-select";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import { ButtonGroup } from "#/client/shared/shadcn/components/ui/button-group";
import {
	Item,
	ItemContent,
	ItemGroup,
} from "#/client/shared/shadcn/components/ui/item";
import {
	Select,
	SelectItem,
	SelectSeparator,
	SelectValue,
} from "#/client/shared/shadcn/components/ui/select";
import { NewAppointmentSheet } from "../appointment/sheets/new-appointment-sheet";
import { NewQueueSheet } from "../queue/sheets/new-queue-sheet";
import { TodayAppointmentSheet } from "../queue/sheets/today-appointment-sheet";

export function DashboardHeader() {
	const { rangeSelectItems, selectedMode, setSelectedMode } =
		useAppointmentHeaderContext();

	return (
		<AppDashboardHeader className="flex-row gap-4">
			{selectedMode === "queue" ? (
				<div className="ml-auto flex items-center gap-4">
					<Button
						variant="ghost"
						className={BUTTON_TRANSLUCENT_CLASSNAME}
						size="icon"
					>
						<Search />
					</Button>
					<TodayAppointmentSheet />
					<NewQueueSheet />
				</div>
			) : null}

			{selectedMode === "appointment" ? (
				<div className="flex w-full items-center justify-between gap-2">
					<div className="flex items-center gap-4">
						<AppButtonLink
							to="/appointments"
							search={(prev) => ({
								...prev,
								range: "today",
							})}
							className={`${BUTTON_TRANSLUCENT_CLASSNAME} min-w-16`}
							variant="ghost"
							inactiveProps={{
								className:
									"bg-primary/10 shadow-primary inset-shadow-primary shadow-md/20 inset-shadow-sm/10",
							}}
						>
							วันนี้
						</AppButtonLink>
						<div className="flex items-center gap-2">
							<Button variant="ghost" size="icon">
								<ChevronLeft className="size-5" />
							</Button>
							<Button variant="ghost" size="icon">
								<ChevronRight className="size-5" />
							</Button>
						</div>
						<p className="text-xl">12 ธันวาคม</p>
					</div>
					<div className="flex items-center gap-4">
						<Button
							variant="ghost"
							className={BUTTON_TRANSLUCENT_CLASSNAME}
							size="icon"
						>
							<Search />
						</Button>
						<Select
							items={rangeSelectItems}
							defaultValue={rangeSelectItems[1].value}
						>
							<AppSelectTrigger className="min-w-24! font-semibold">
								<SelectValue />
							</AppSelectTrigger>
							<AppSelectContent>
								{rangeSelectItems.map((item) => (
									<SelectItem
										className="rounded-full!"
										key={item.value}
										value={item.value}
									>
										{item.label}
									</SelectItem>
								))}
								<SelectSeparator />
								<ItemGroup className="gap-0!">
									<Item size="xs" className="border-0 p-0">
										<ItemContent>
											<Button
												className="h-9.5 w-full justify-start font-light"
												size="sm"
												variant="ghost"
											>
												<Check className="size-4" />
												<span>แสดงวันหยุดประจำสัปดาห์</span>
											</Button>
										</ItemContent>
									</Item>
									<Item size="xs" className="border-0 p-0">
										<ItemContent>
											<Button
												className="h-9.5 w-full justify-start font-light"
												size="sm"
												variant="ghost"
											>
												<Check className="size-4" />
												<span>แสดงนัดที่ถูกปฏิเสธ</span>
											</Button>
										</ItemContent>
									</Item>
									<Item size="xs" className="border-0 p-0">
										<ItemContent>
											<Button
												className="h-9.5 w-full justify-start font-light"
												size="sm"
												variant="ghost"
											>
												<Check className="size-4" />
												<span>แสดงนัดที่สำเร็จแล้ว</span>
											</Button>
										</ItemContent>
									</Item>
								</ItemGroup>
							</AppSelectContent>
						</Select>
						<NewAppointmentSheetProvider>
							<NewAppointmentSheet />
						</NewAppointmentSheetProvider>
					</div>
				</div>
			) : null}

			<ButtonGroup className={`${BUTTON_TRANSLUCENT_CLASSNAME} rounded-full`}>
				<AppButtonLink
					to="/appointments"
					search={{
						mode: "queue",
					}}
					variant="ghost"
					activeProps={{
						className:
							"border-0 bg-primary/10 shadow-md/20 inset-shadow-sm/10 shadow-primary inset-shadow-primary",
					}}
					onClick={() => setSelectedMode("queue")}
				>
					<ClipboardList />
					<span className="sr-only">คิวตรวจ</span>
				</AppButtonLink>
				<AppButtonLink
					to="/appointments"
					search={(prev) => ({
						...prev,
						mode: "appointment",
						range: "today",
					})}
					variant="ghost"
					activeProps={{
						className:
							"border-0 bg-primary/10 shadow-md/20 inset-shadow-sm/10 shadow-primary inset-shadow-primary",
					}}
					onClick={() => setSelectedMode("appointment")}
				>
					<Calendar />
					<span className="sr-only">นัดหมาย</span>
				</AppButtonLink>
			</ButtonGroup>
		</AppDashboardHeader>
	);
}
