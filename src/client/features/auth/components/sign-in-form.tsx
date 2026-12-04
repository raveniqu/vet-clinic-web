import {
	AlertCircle,
	ArrowBigUpDash,
	Eye,
	EyeOff,
	Loader2,
	LogIn,
} from "lucide-react";
import {
	AppFieldDescription,
	AppFieldError,
	AppFieldLabel,
} from "#/client/shared/components/app-field";
import {
	AppInput,
	AppInputGroup,
	AppInputGroupInput,
} from "#/client/shared/components/app-input-group";
import {
	Alert,
	AlertDescription,
	AlertTitle,
} from "#/client/shared/shadcn/components/ui/alert";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import { Checkbox } from "#/client/shared/shadcn/components/ui/checkbox";
import { Field, FieldGroup } from "#/client/shared/shadcn/components/ui/field";
import {
	InputGroupAddon,
	InputGroupButton,
} from "#/client/shared/shadcn/components/ui/input-group";
import { useSignInContext } from "../contexts/sign-in.context";
import { useSignInForm } from "../hooks/use-sign-in-form";

export function SignInForm() {
	const { openForgotPassword } = useSignInContext();
	const {
		form,
		usernameInputRef,
		passwordInputRef,
		isPasswordVisible,
		isCapsLockOn,
		authError,
		isSubmitting,
		extractFormErrorMessage,
		handleUsernameChange,
		handlePasswordChange,
		handlePasswordKeyEvent,
		handlePasswordBlur,
		togglePasswordVisibility,
		handleFormSubmit,
	} = useSignInForm();

	return (
		<form
			noValidate
			onSubmit={handleFormSubmit}
			className="flex flex-col gap-6"
		>
			{authError ? (
				<Alert variant="destructive" className="gap-2 has-[>svg]:gap-x-4">
					<AlertCircle aria-hidden="true" />
					<AlertTitle>{authError.title}</AlertTitle>
					<AlertDescription className="leading-relaxed">
						{authError.description}
					</AlertDescription>
				</Alert>
			) : null}

			<FieldGroup className="gap-4">
				<form.Field name="username">
					{(field) => {
						const errorMessage = extractFormErrorMessage(
							field.state.meta.errors[0],
						);
						const isInvalid = Boolean(errorMessage);

						return (
							<Field data-invalid={isInvalid} className="gap-2">
								<AppFieldLabel htmlFor="sign-in-username">
									<span>รหัสพนักงานหรือชื่อผู้ใช้</span>
									<span className="font-bold text-destructive">*</span>
								</AppFieldLabel>
								<AppInput
									ref={usernameInputRef}
									id="sign-in-username"
									name={field.name}
									type="text"
									autoComplete="username"
									autoCapitalize="none"
									autoCorrect="off"
									spellCheck={false}
									disabled={isSubmitting}
									aria-invalid={isInvalid}
									aria-describedby={
										isInvalid
											? "sign-in-username-hint sign-in-username-error"
											: "sign-in-username-hint"
									}
									placeholder="เช่น VET-014 หรือ somsak.m"
									className="h-11 placeholder:text-sm sm:h-9"
									value={field.state.value}
									onBlur={field.handleBlur}
									onChange={(event) =>
										handleUsernameChange(event.target.value, field.handleChange)
									}
								/>
								{errorMessage ? (
									<AppFieldError id="sign-in-username-error">
										{errorMessage}
									</AppFieldError>
								) : null}
								<AppFieldDescription id="sign-in-username-hint">
									ใช้รหัสพนักงานหรือบัญชีที่ได้รับจากผู้ดูแลระบบคลินิก
								</AppFieldDescription>
							</Field>
						);
					}}
				</form.Field>

				<form.Field name="password">
					{(field) => {
						const errorMessage = extractFormErrorMessage(
							field.state.meta.errors[0],
						);
						const isInvalid = Boolean(errorMessage);
						const describedByIds = [
							isInvalid ? "sign-in-password-error" : null,
							isCapsLockOn ? "sign-in-password-caps-lock" : null,
						]
							.filter(Boolean)
							.join(" ");

						return (
							<Field data-invalid={isInvalid} className="gap-2">
								<AppFieldLabel htmlFor="sign-in-password">
									<span>รหัสผ่าน</span>
									<span className="font-bold text-destructive">*</span>
								</AppFieldLabel>
								<AppInputGroup className="h-11 sm:h-9">
									<AppInputGroupInput
										ref={passwordInputRef}
										id="sign-in-password"
										name={field.name}
										type={isPasswordVisible ? "text" : "password"}
										autoComplete="current-password"
										disabled={isSubmitting}
										aria-invalid={isInvalid}
										aria-describedby={describedByIds || undefined}
										placeholder="กรอกรหัสผ่านของคุณ"
										value={field.state.value}
										onBlur={() => {
											field.handleBlur();
											handlePasswordBlur();
										}}
										onKeyDown={handlePasswordKeyEvent}
										onKeyUp={handlePasswordKeyEvent}
										onChange={(event) =>
											handlePasswordChange(
												event.target.value,
												field.handleChange,
											)
										}
									/>
									<InputGroupAddon align="inline-end">
										<InputGroupButton
											type="button"
											size="icon-sm"
											disabled={isSubmitting}
											aria-label={
												isPasswordVisible ? "ซ่อนรหัสผ่าน" : "แสดงรหัสผ่าน"
											}
											aria-pressed={isPasswordVisible}
											className="relative after:absolute after:-inset-2 after:content-['']"
											onClick={togglePasswordVisibility}
										>
											{isPasswordVisible ? (
												<EyeOff aria-hidden="true" />
											) : (
												<Eye aria-hidden="true" />
											)}
										</InputGroupButton>
									</InputGroupAddon>
								</AppInputGroup>
								{isCapsLockOn ? (
									<p
										id="sign-in-password-caps-lock"
										role="status"
										aria-live="polite"
										className="flex items-center gap-2 text-xs leading-relaxed font-medium text-warning"
									>
										<ArrowBigUpDash
											className="size-4 shrink-0"
											aria-hidden="true"
										/>
										<span>เปิดใช้งาน Caps Lock อยู่ กรุณาตรวจสอบตัวพิมพ์ใหญ่-เล็ก</span>
									</p>
								) : null}
								{errorMessage ? (
									<AppFieldError id="sign-in-password-error">
										{errorMessage}
									</AppFieldError>
								) : null}
							</Field>
						);
					}}
				</form.Field>
			</FieldGroup>

			<div className="flex flex-wrap items-center justify-between gap-2">
				<form.Field name="rememberUsername">
					{(field) => (
						<Field
							orientation="horizontal"
							className="w-auto items-center gap-2"
						>
							<Checkbox
								id="sign-in-remember"
								checked={field.state.value}
								disabled={isSubmitting}
								onCheckedChange={(checked) =>
									field.handleChange(Boolean(checked))
								}
							/>
							<AppFieldLabel
								htmlFor="sign-in-remember"
								className="cursor-pointer font-normal text-foreground"
							>
								จดจำชื่อผู้ใช้ในเครื่องนี้
							</AppFieldLabel>
						</Field>
					)}
				</form.Field>

				<Button
					type="button"
					variant="link"
					size="sm"
					disabled={isSubmitting}
					onClick={openForgotPassword}
					className="h-auto min-h-11 px-1 sm:min-h-8"
				>
					ลืมรหัสผ่าน?
				</Button>
			</div>

			<Button
				type="submit"
				size="lg"
				disabled={isSubmitting}
				className="min-h-11 w-full"
			>
				{isSubmitting ? (
					<>
						<Loader2
							data-icon="inline-start"
							className="animate-spin motion-reduce:animate-none"
							aria-hidden="true"
						/>
						<span>กำลังตรวจสอบสิทธิ์...</span>
					</>
				) : (
					<>
						<LogIn data-icon="inline-start" aria-hidden="true" />
						<span>เข้าสู่ระบบ Vet Care</span>
					</>
				)}
			</Button>
		</form>
	);
}
