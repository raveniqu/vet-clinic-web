import { cn } from "cn";
import {
	CheckIcon,
	ChevronRightIcon,
	MapPinIcon,
	ShieldCheckIcon,
	UserRoundIcon,
} from "lucide-react";
import { Fragment } from "react";
import { useOwnerFormShell } from "#/client/features/owners/hooks/use-owner-form-shell";
import { Badge } from "#/client/shared/shadcn/components/ui/badge";
import {
	Breadcrumb,
	BreadcrumbItem,
	BreadcrumbList,
	BreadcrumbSeparator,
} from "#/client/shared/shadcn/components/ui/breadcrumb";

const OWNER_FORM_STEPS = [
	{
		step: 1,
		label: "ข้อมูลส่วนตัวและติดต่อ",
		shortLabel: "ข้อมูลส่วนตัว",
		description: "ชื่อ-สกุล เลขภาษี และเบอร์โทร",
		icon: UserRoundIcon,
	},
	{
		step: 2,
		label: "ที่อยู่",
		shortLabel: "ที่อยู่",
		description: "ที่อยู่ปัจจุบันและใบเสร็จ",
		icon: MapPinIcon,
	},
	{
		step: 3,
		label: "ช่องทางรู้จักและ PDPA",
		shortLabel: "ความยินยอม",
		description: "ช่องทางรับทราบและความยินยอม",
		icon: ShieldCheckIcon,
	},
] as const;

export function OwnerStepIndicator() {
	const { currentStep, goToStep, isEdit } = useOwnerFormShell();
	const activeStepItem =
		OWNER_FORM_STEPS.find((item) => item.step === currentStep) ??
		OWNER_FORM_STEPS[0];

	return (
		<Breadcrumb aria-label="ขั้นตอนการกรอกข้อมูลเจ้าของสัตว์เลี้ยง" className="w-full">
			<div className="flex flex-col gap-3 md:hidden">
				<div className="flex flex-col gap-1">
					<div className="flex items-center justify-between gap-2">
						<span className="text-sm font-semibold text-foreground">
							{activeStepItem.label}
						</span>
						<Badge
							variant="outline"
							className="shrink-0 bg-card font-mono text-xs tabular-nums"
						>
							{currentStep}/{OWNER_FORM_STEPS.length}
						</Badge>
					</div>
					<p className="text-xs leading-relaxed text-muted-foreground">
						{activeStepItem.description}
					</p>
				</div>

				<div className="relative grid grid-cols-3 gap-2">
					<div
						className={cn(
							"pointer-events-none absolute top-6 left-[16.6667%] h-1 w-1/3 -translate-y-1/2 rounded-full transition-colors",
							currentStep > 1 ? "bg-primary/50" : "bg-foreground/10",
						)}
						aria-hidden="true"
					/>
					<div
						className={cn(
							"pointer-events-none absolute top-6 left-1/2 h-1 w-1/3 -translate-y-1/2 rounded-full transition-colors",
							currentStep > 2 ? "bg-primary/50" : "bg-foreground/10",
						)}
						aria-hidden="true"
					/>

					{OWNER_FORM_STEPS.map((item) => {
						const isDone = currentStep > item.step;
						const isCurrent = currentStep === item.step;
						const isClickable = isEdit || isDone;
						const StepIcon = item.icon;

						return (
							<button
								key={item.step}
								type="button"
								onClick={() => isClickable && goToStep(item.step)}
								disabled={!isClickable}
								aria-current={isCurrent ? "step" : undefined}
								aria-label={`ขั้นตอนที่ ${item.step}: ${item.label}`}
								className={cn(
									"relative z-10 flex flex-col items-center gap-1 rounded-xl pb-1 text-center transition-opacity focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
									isClickable
										? "cursor-pointer hover:opacity-85"
										: "cursor-default",
								)}
							>
								<span className="flex size-12 items-center justify-center rounded-full bg-secondary p-1">
									<span
										className={cn(
											"flex size-10 items-center justify-center rounded-full transition-all",
											isCurrent
												? "bg-primary text-primary-foreground shadow-md shadow-primary/25"
												: isDone
													? "bg-card text-primary shadow-xs"
													: "bg-card text-muted-foreground shadow-xs",
										)}
									>
										{isDone ? (
											<CheckIcon
												className="size-5 stroke-[2.25]"
												aria-hidden="true"
											/>
										) : (
											<StepIcon className="size-5" aria-hidden="true" />
										)}
									</span>
								</span>
								<span
									className={cn(
										"text-xs leading-tight transition-colors",
										isCurrent
											? "font-semibold text-primary"
											: isDone
												? "font-medium text-foreground"
												: "text-muted-foreground",
									)}
								>
									{item.shortLabel}
								</span>
							</button>
						);
					})}
				</div>
			</div>

			<BreadcrumbList className="hidden md:flex md:flex-row md:items-center md:justify-evenly md:gap-2">
				{OWNER_FORM_STEPS.map((item, index) => {
					const isDone = currentStep > item.step;
					const isCurrent = currentStep === item.step;
					const isClickable = isEdit || isDone;
					const StepIcon = item.icon;

					return (
						<Fragment key={item.step}>
							<BreadcrumbItem className="min-w-0 gap-2">
								<button
									type="button"
									onClick={() => isClickable && goToStep(item.step)}
									disabled={!isClickable}
									aria-current={isCurrent ? "step" : undefined}
									className={cn(
										"flex items-center gap-2 text-left transition-opacity",
										isClickable
											? "cursor-pointer hover:opacity-80"
											: "cursor-default",
									)}
								>
									<span
										className={cn(
											"flex size-10 shrink-0 items-center justify-center rounded-full transition-colors",
											isCurrent
												? "bg-primary text-primary-foreground shadow-xs"
												: isDone
													? "bg-primary/15 text-primary"
													: "bg-muted text-muted-foreground",
										)}
									>
										{isDone ? (
											<CheckIcon className="size-4" aria-hidden="true" />
										) : (
											<StepIcon className="size-4" aria-hidden="true" />
										)}
									</span>

									<div className="flex min-w-0 flex-col">
										<span
											className={cn(
												"truncate text-sm transition-colors",
												isCurrent
													? "font-semibold text-foreground"
													: isDone
														? "font-medium text-foreground"
														: "text-muted-foreground",
											)}
										>
											{item.label}
										</span>
										<span className="truncate text-xs leading-relaxed text-muted-foreground">
											{item.description}
										</span>
									</div>
								</button>
							</BreadcrumbItem>

							{index < OWNER_FORM_STEPS.length - 1 ? (
								<BreadcrumbSeparator className="flex items-center text-muted-foreground/60">
									<ChevronRightIcon aria-hidden="true" />
								</BreadcrumbSeparator>
							) : null}
						</Fragment>
					);
				})}
			</BreadcrumbList>
		</Breadcrumb>
	);
}
