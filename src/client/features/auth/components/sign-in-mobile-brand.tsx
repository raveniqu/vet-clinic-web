import {
	AppBrand,
	AppBrandIdentity,
	AppBrandLogo,
} from "#/client/shared/components/app-brand";

export function SignInMobileBrand() {
	return (
		<AppBrand className="flex items-center gap-2.5 lg:hidden">
			<AppBrandLogo size="sm" />
			<div className="flex min-w-0 flex-col">
				<AppBrandIdentity className="text-base leading-tight">
					Vet Care ERP
				</AppBrandIdentity>
				<span className="truncate text-xs text-muted-foreground">
					ระบบคลินิกสัตวแพทย์
				</span>
			</div>
		</AppBrand>
	);
}
