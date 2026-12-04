import { KeyRound, LifeBuoy } from "lucide-react";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import {
	Dialog,
	DialogClose,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "#/client/shared/shadcn/components/ui/dialog";
import {
	Item,
	ItemContent,
	ItemDescription,
	ItemGroup,
	ItemMedia,
	ItemTitle,
} from "#/client/shared/shadcn/components/ui/item";
import { useSignInContext } from "../contexts/sign-in.context";
import { FORGOT_PASSWORD_STEPS } from "../models/sign-in.model";

export function SignInForgotPasswordDialog() {
	const { isForgotPasswordOpen, setForgotPasswordOpen } = useSignInContext();

	return (
		<Dialog open={isForgotPasswordOpen} onOpenChange={setForgotPasswordOpen}>
			<DialogContent>
				<DialogHeader>
					<DialogTitle className="flex items-center gap-2">
						<KeyRound className="size-4 text-primary" aria-hidden="true" />
						<span>ไม่สามารถเข้าสู่ระบบหรือลืมรหัสผ่าน?</span>
					</DialogTitle>
					<DialogDescription className="leading-relaxed text-pretty">
						เพื่อความปลอดภัยของเวชระเบียนสัตว์เลี้ยง
						บัญชีเจ้าหน้าที่ไม่สามารถรีเซ็ตรหัสผ่านด้วยตนเองผ่านหน้าสาธารณะได้
						กรุณาดำเนินการตามขั้นตอนด้านล่าง
					</DialogDescription>
				</DialogHeader>

				<ItemGroup className="gap-4">
					{FORGOT_PASSWORD_STEPS.map((stepDescription, index) => (
						<Item key={stepDescription} variant="muted" className="gap-4 p-4">
							<ItemMedia variant="icon" className="text-primary">
								<LifeBuoy aria-hidden="true" />
							</ItemMedia>
							<ItemContent className="gap-2">
								<ItemTitle>ขั้นตอนที่ {index + 1}</ItemTitle>
								<ItemDescription className="line-clamp-none leading-relaxed">
									{stepDescription}
								</ItemDescription>
							</ItemContent>
						</Item>
					))}
				</ItemGroup>

				<DialogFooter>
					<DialogClose
						render={
							<Button
								type="button"
								className="min-h-11 w-full sm:min-h-9 sm:w-auto"
							/>
						}
					>
						เข้าใจแล้ว
					</DialogClose>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}
