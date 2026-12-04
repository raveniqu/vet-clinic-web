import {
	AppBrand,
	AppBrandIdentity,
	AppBrandLogo,
} from "#/client/shared/components/app-brand";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "#/client/shared/shadcn/components/ui/card";
import {
	Item,
	ItemContent,
	ItemDescription,
	ItemGroup,
	ItemMedia,
	ItemTitle,
} from "#/client/shared/shadcn/components/ui/item";
import { Separator } from "#/client/shared/shadcn/components/ui/separator";
import { CLINIC_HIGHLIGHTS } from "../models/sign-in.model";

export function SignInBrandPanel() {
	return (
		<aside
			aria-label="ข้อมูลระบบและสถานะคลินิก"
			className="hidden w-full flex-col justify-center bg-muted/40 p-10 lg:flex xl:p-14"
		>
			<div className="mx-auto flex w-full max-w-lg flex-col gap-6">
				<AppBrand className="flex items-center gap-4">
					<AppBrandLogo size="md" className="size-12 shrink-0" />
					<div className="flex min-w-0 flex-col">
						<AppBrandIdentity className="text-2xl tracking-tight">
							Vet Care ERP
						</AppBrandIdentity>
						<p className="text-sm leading-relaxed text-pretty text-muted-foreground">
							ระบบบริหารจัดการคลินิกสัตวแพทย์
						</p>
					</div>
				</AppBrand>

				<Card className="shadow-md/10 ring-0 inset-shadow-xs/10 dark:ring dark:ring-border">
					<CardHeader>
						<CardTitle>
							<h2 className="font-heading text-base font-semibold text-balance text-foreground">
								ศูนย์รวมงานหน้างานสัตวแพทย์และเคาน์เตอร์บริการ
							</h2>
						</CardTitle>
						<CardDescription className="leading-relaxed text-pretty">
							ออกแบบให้ทีมหน้าเคาน์เตอร์ สัตวแพทย์
							และคลังยาทำงานเชื่อมโยงกันบนฐานข้อมูลเดียวอย่างปลอดภัย
						</CardDescription>
					</CardHeader>
					<CardContent className="flex flex-col gap-4">
						<Separator />
						<ItemGroup className="gap-4">
							{CLINIC_HIGHLIGHTS.map((highlight) => {
								const HighlightIcon = highlight.icon;
								return (
									<Item
										key={highlight.id}
										variant="muted"
										className="gap-4 p-4"
									>
										<ItemMedia variant="icon" className="text-primary">
											<HighlightIcon aria-hidden="true" />
										</ItemMedia>
										<ItemContent className="gap-2">
											<ItemTitle>{highlight.title}</ItemTitle>
											<ItemDescription className="leading-relaxed">
												{highlight.description}
											</ItemDescription>
										</ItemContent>
									</Item>
								);
							})}
						</ItemGroup>
					</CardContent>
				</Card>
			</div>
		</aside>
	);
}
