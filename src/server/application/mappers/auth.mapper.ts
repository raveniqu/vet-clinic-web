import type { AuthenticatedStaff } from "#/server/domain/auth/entities/authenticated-staff.entity";
import { LoginCredentials } from "#/server/domain/auth/value-objects/login-credentials.vo";
import type { SignInCredentialsInput } from "#/shared/schemas/auth/auth-inputs.schema";
import type { AuthenticatedStaffDto } from "#/shared/schemas/auth/auth-responses.schema";

export class AuthMapper {
	static toCredentials(payload: SignInCredentialsInput): LoginCredentials {
		return LoginCredentials.create({
			username: payload.username,
			password: payload.password,
			rememberMe: payload.rememberMe,
		});
	}

	static toDto(staff: AuthenticatedStaff): AuthenticatedStaffDto {
		return {
			staffId: staff.id,
			username: staff.username,
			fullName: staff.fullName,
			role: staff.role,
			roleLabel: staff.roleLabel,
		};
	}
}
