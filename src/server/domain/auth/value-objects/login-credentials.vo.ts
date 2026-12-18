import { normalizeRequiredString } from "#/server/domain/common/domain-guards";
import { ValidationDomainError } from "#/server/domain/common/errors";
import { ValueObject } from "#/server/domain/common/value-object.base";
import {
	AUTH_PASSWORD_MAX_LENGTH,
	AUTH_PASSWORD_MIN_LENGTH,
	AUTH_USERNAME_MAX_LENGTH,
} from "#/shared/schemas/auth/auth-enums.schema";

export interface LoginCredentialsProps {
	readonly username: string;
	readonly password: string;
	readonly rememberMe: boolean;
}

export class LoginCredentials extends ValueObject<LoginCredentialsProps> {
	private constructor(props: LoginCredentialsProps) {
		super(props);
	}

	static create(params: LoginCredentialsProps): LoginCredentials {
		const username = normalizeRequiredString(
			params.username,
			"username",
			AUTH_USERNAME_MAX_LENGTH,
		);

		if (
			params.password.length < AUTH_PASSWORD_MIN_LENGTH ||
			params.password.length > AUTH_PASSWORD_MAX_LENGTH
		) {
			throw new ValidationDomainError(
				`password ต้องมีความยาวระหว่าง ${AUTH_PASSWORD_MIN_LENGTH} ถึง ${AUTH_PASSWORD_MAX_LENGTH} ตัวอักษร`,
			);
		}

		return new LoginCredentials({
			username,
			password: params.password,
			rememberMe: Boolean(params.rememberMe),
		});
	}

	get username(): string {
		return this.props.username;
	}

	get password(): string {
		return this.props.password;
	}

	get rememberMe(): boolean {
		return this.props.rememberMe;
	}
}
