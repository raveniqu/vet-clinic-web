import { cn } from "cn";
import {
	CheckIcon,
	ChevronRightIcon,
	PawPrint,
	UserRoundIcon,
} from "lucide-react";
import { Fragment } from "react";
import { useWalkInClientModal } from "#/client/features/appointments-old/hooks/use-walk-in-client-modal";
import {
	Breadcrumb,
	BreadcrumbItem,
	BreadcrumbList,
	BreadcrumbSeparator,
} from "#/client/shared/shadcn/components/ui/breadcrumb";

const WALK_IN_CLIENT_MODAL_STEPS = [
	{
		step: 1,
		label: "ข้อมูลเจ้าของและติดต่อ",
		description: "ชื่อ-สกุล เบอร์โทร ที่อยู่ และความยินยอม",
		icon: UserRoundIcon,
	},
	{
		step: 2,
		label: "ข้อมูลสัตว์เลี้ยง",
		description: "ชื่อ ชนิด นิสัย และข้อมูลสุขภาพ",
		icon: PawPrint,
	},
] as const;

export function WalkInClientStepper() {
	const { currentStep, goToStep } = useWalkInClientModal();

	return (
		<Breadcrumb
			aria-label="ขั้นตอนการลงทะเบียนลูกค้าใหม่และสัตว์เลี้ยง"
			className="w-full"
		>
			<BreadcrumbList className="flex flex-col items-start gap-2 md:flex-row md:items-center md:justify-evenly md:gap-4">
				{WALK_IN_CLIENT_MODAL_STEPS.map((item, index) => {
					const isDone = currentStep > item.step;
					const isCurrent = currentStep === item.step;
					const isClickable = isDone;
					const StepIcon = item.icon;

					return (
						<Fragment key={item.step}>
							<BreadcrumbItem className="min-w-0">
								<button
									type="button"
									onClick={() => isClickable && goToStep(item.step)}
									disabled={!isClickable}
									aria-current={isCurrent ? "step" : undefined}
									className={cn(
										"flex items-center gap-4 text-left transition-opacity",
										isClickable
											? "cursor-pointer hover:opacity-80"
											: "cursor-default",
									)}
								>
									<span
										className={cn(
											"flex size-8 shrink-0 items-center justify-center rounded-full transition-colors sm:size-10",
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

							{index < WALK_IN_CLIENT_MODAL_STEPS.length - 1 ? (
								<BreadcrumbSeparator className="flex items-center text-muted-foreground/60">
									<ChevronRightIcon
										className="hidden md:block"
										aria-hidden="true"
									/>
									<div
										className={cn(
											"ml-4 block h-4 w-0.5 rounded-full transition-colors md:hidden",
											isDone ? "bg-primary/40" : "bg-muted",
										)}
										aria-hidden="true"
									/>
								</BreadcrumbSeparator>
							) : null}
						</Fragment>
					);
				})}
			</BreadcrumbList>
		</Breadcrumb>
	);
}
