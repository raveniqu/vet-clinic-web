import {
	CircleCheck,
	Construction,
	LayoutDashboard,
	PawPrint,
	UsersRound,
} from "lucide-react";
import { useUnderDevelopmentRoute } from "#/client/core/hooks/use-under-development-route";
import { GhostBadge, InfoBadge } from "#/client/shared/components/app-badge";
import {
	AppCard,
	AppCardAction,
	AppCardContent,
	AppCardHeader,
	AppCardTitle,
} from "#/client/shared/components/app-card";
import {
	AppDashboardContent,
	AppDashboardDescription,
	AppDashboardHeader,
	AppDashboardRoot,
	AppDashboardTitle,
} from "#/client/shared/components/app-dashboard";
import { AppButtonLink } from "#/client/shared/components/app-link";
import {
	Empty,
	EmptyContent,
	EmptyDescription,
	EmptyHeader,
	EmptyMedia,
	EmptyTitle,
} from "#/client/shared/shadcn/components/ui/empty";
import { Separator } from "#/client/shared/shadcn/components/ui/separator";

export function AppUnderDevelopmentScreen() {
	const { meta, isHomeRoute } = useUnderDevelopmentRoute();

	return (
		<AppDashboardRoot className="mx-auto max-w-7xl">
			<AppDashboardHeader>
				<AppDashboardTitle>{meta.title}</AppDashboardTitle>
				<AppDashboardDescription>{meta.description}</AppDashboardDescription>
			</AppDashboardHeader>
			<AppDashboardContent>
				<AppCard className="col-span-full">
					<AppCardHeader>
						<AppCardTitle>
							<Construction
								className="size-4 shrink-0 text-primary"
								aria-hidden="true"
							/>
							<span className="truncate">สถานะการพัฒนาโมดูล</span>
						</AppCardTitle>
						<AppCardAction>
							<InfoBadge>กำลังพัฒนา</InfoBadge>
						</AppCardAction>
					</AppCardHeader>
					<AppCardContent>
						<Empty className="py-10">
							<EmptyHeader className="max-w-xl">
								<EmptyMedia variant="icon">
									<Construction aria-hidden="true" />
								</EmptyMedia>
								<GhostBadge>{meta.domainLabel}</GhostBadge>
								<EmptyTitle>หน้า "{meta.title}" กำลังอยู่ระหว่างการพัฒนา</EmptyTitle>
								<EmptyDescription className="leading-relaxed text-pretty">
									เมนูและเส้นทางนี้ถูกจัดวางโครงสร้างไว้เรียบร้อยแล้ว
									เพื่อรองรับการทำงานต่อเนื่องในระบบคลินิกสัตวแพทย์
									ส่วนรายละเอียดหน้าจอและขั้นตอนการทำงานกำลังทยอยพัฒนาให้ครบถ้วน
								</EmptyDescription>
							</EmptyHeader>
							<EmptyContent className="max-w-xl gap-5">
								{meta.highlights.length > 0 ? (
									<div className="w-full rounded-xl bg-muted/50 p-4 text-left">
										<p className="mb-3 text-xs font-medium text-muted-foreground">
											ขอบเขตความสามารถที่วางแผนไว้ในหน้านี้
										</p>
										<ul className="flex flex-col gap-2.5 text-sm leading-relaxed text-foreground">
											{meta.highlights.map((item) => (
												<li key={item} className="flex items-start gap-2.5">
													<CircleCheck
														className="mt-1 size-4 shrink-0 text-primary"
														aria-hidden="true"
													/>
													<span className="text-pretty">{item}</span>
												</li>
											))}
										</ul>
									</div>
								) : null}
								<Separator />
								<div className="flex flex-wrap items-center justify-center gap-3">
									<AppButtonLink to="/owners" className="min-h-11 sm:min-h-9">
										<UsersRound data-icon="inline-start" aria-hidden="true" />
										<span>ไปหน้าเจ้าของสัตว์</span>
									</AppButtonLink>
									<AppButtonLink
										to="/pets"
										variant="outline"
										className="min-h-11 sm:min-h-9"
									>
										<PawPrint data-icon="inline-start" aria-hidden="true" />
										<span>ไปหน้าสัตว์เลี้ยง</span>
									</AppButtonLink>
									{!isHomeRoute ? (
										<AppButtonLink
											to="/"
											variant="ghost"
											className="min-h-11 sm:min-h-9"
										>
											<LayoutDashboard
												data-icon="inline-start"
												aria-hidden="true"
											/>
											<span>กลับภาพรวมวันนี้</span>
										</AppButtonLink>
									) : null}
								</div>
							</EmptyContent>
						</Empty>
					</AppCardContent>
				</AppCard>
			</AppDashboardContent>
		</AppDashboardRoot>
	);
}
