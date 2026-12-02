import { ShieldCheck } from "lucide-react";
import { GhostBadge } from "#/client/shared/components/app-badge";
import {
	AppCard,
	AppCardAction,
	AppCardContent,
	AppCardFooter,
	AppCardHeader,
	AppCardTitle,
} from "#/client/shared/components/app-card";
import { CardDescription } from "#/client/shared/shadcn/components/ui/card";
import { SignInForm } from "./sign-in-form";

export function SignInFormCard() {
	return (
		<AppCard className="w-full shadow-md ring-0 dark:ring dark:ring-border/50">
			<AppCardHeader className="gap-y-2 py-5">
				<AppCardTitle className="max-w-none">
					<ShieldCheck
						className="size-4 shrink-0 text-primary"
						aria-hidden="true"
					/>
					<h1 className="font-heading text-lg font-semibold tracking-tight text-balance text-foreground sm:text-xl">
						เข้าสู่ระบบผู้ใช้งาน
					</h1>
				</AppCardTitle>
				<CardDescription className="text-xs leading-relaxed text-pretty">
					กรอกรหัสพนักงานหรือชื่อผู้ใช้เพื่อเข้าใช้งานระบบงานคลินิก
				</CardDescription>
				<AppCardAction>
					<GhostBadge>เฉพาะเจ้าหน้าที่</GhostBadge>
				</AppCardAction>
			</AppCardHeader>

			<AppCardContent className="p-5 sm:p-6">
				<SignInForm />
			</AppCardContent>

			<AppCardFooter className="py-3.5">
				<p className="text-xs leading-relaxed text-pretty text-muted-foreground">
					ใช้งานภายในคลินิกสัตวแพทย์เท่านั้น เพื่อความปลอดภัยของเวชระเบียน
				</p>
			</AppCardFooter>
		</AppCard>
	);
}
