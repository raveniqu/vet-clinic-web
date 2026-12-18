import { normalizeRequiredString } from "#/server/domain/common/domain-guards";
import { Entity } from "#/server/domain/common/entity.base";
import { ValidationDomainError } from "#/server/domain/common/errors";
import { AUTH_USERNAME_MAX_LENGTH } from "#/shared/schemas/auth/auth-enums.schema";
import type { AuthStaffRole } from "../types/auth.types";
import { AUTH_STAFF_ROLE_LABELS, isAuthStaffRole } from "../types/auth.types";

const FULL_NAME_MAX_LENGTH = 200;

export interface AuthenticatedStaffProps {
	readonly username: string;
	readonly fullName: string;
	readonly role: AuthStaffRole;
}

export class AuthenticatedStaff extends Entity<
	AuthenticatedStaffProps,
	number
> {
	private constructor(staffId: number, props: AuthenticatedStaffProps) {
		super(staffId, props);
	}

	static reconstitute(
		staffId: number,
		props: AuthenticatedStaffProps,
	): AuthenticatedStaff {
		if (!Number.isInteger(staffId) || staffId <= 0) {
			throw new ValidationDomainError("รหัสผู้ใช้งานต้องเป็นจำนวนเต็มบวก");
		}
		if (!isAuthStaffRole(props.role)) {
			throw new ValidationDomainError(`บทบาทผู้ใช้งาน "${props.role}" ไม่ถูกต้อง`);
		}

		return new AuthenticatedStaff(staffId, {
			username: normalizeRequiredString(
				props.username,
				"username",
				AUTH_USERNAME_MAX_LENGTH,
			),
			fullName: normalizeRequiredString(
				props.fullName,
				"fullName",
				FULL_NAME_MAX_LENGTH,
			),
			role: props.role,
		});
	}

	get username(): string {
		return this.props.username;
	}

	get fullName(): string {
		return this.props.fullName;
	}

	get role(): AuthStaffRole {
		return this.props.role;
	}

	get roleLabel(): string {
		return AUTH_STAFF_ROLE_LABELS[this.props.role];
	}
}
