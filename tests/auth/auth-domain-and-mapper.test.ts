import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { AuthMapper } from "#/server/application/mappers/auth.mapper";
import { AuthenticatedStaff } from "#/server/domain/auth/entities/authenticated-staff.entity";
import { LoginCredentials } from "#/server/domain/auth/value-objects/login-credentials.vo";
import { ValidationDomainError } from "#/server/domain/common/errors";

describe("Auth Domain & Mapper", () => {
	it("trims username and preserves password whitespace in LoginCredentials", () => {
		const credentials = LoginCredentials.create({
			username: "  somchai.admin  ",
			password: "  P@ssw0rd 123  ",
			rememberMe: true,
		});

		assert.equal(credentials.username, "somchai.admin");
		assert.equal(credentials.password, "  P@ssw0rd 123  ");
		assert.equal(credentials.rememberMe, true);
	});

	it("rejects blank username or empty password in LoginCredentials", () => {
		assert.throws(
			() =>
				LoginCredentials.create({
					username: "   ",
					password: "secret",
					rememberMe: false,
				}),
			ValidationDomainError,
		);

		assert.throws(
			() =>
				LoginCredentials.create({
					username: "somchai.admin",
					password: "",
					rememberMe: false,
				}),
			ValidationDomainError,
		);
	});

	it("reconstitutes AuthenticatedStaff and maps roleLabel via AuthMapper", () => {
		const admin = AuthenticatedStaff.reconstitute(1, {
			username: "somchai.admin",
			fullName: "สมชาย ใจดี",
			role: "ADMIN",
		});
		const receptionist = AuthenticatedStaff.reconstitute(2, {
			username: "naree.reception",
			fullName: "นารี รักสัตว์",
			role: "RECEPTIONIST",
		});

		assert.deepEqual(AuthMapper.toDto(admin), {
			staffId: 1,
			username: "somchai.admin",
			fullName: "สมชาย ใจดี",
			role: "ADMIN",
			roleLabel: "ผู้ดูแลระบบ",
		});

		assert.deepEqual(AuthMapper.toDto(receptionist), {
			staffId: 2,
			username: "naree.reception",
			fullName: "นารี รักสัตว์",
			role: "RECEPTIONIST",
			roleLabel: "เจ้าหน้าที่หน้าเคาน์เตอร์",
		});
	});

	it("rejects invalid staffId in AuthenticatedStaff.reconstitute", () => {
		assert.throws(
			() =>
				AuthenticatedStaff.reconstitute(0, {
					username: "somchai.admin",
					fullName: "สมชาย ใจดี",
					role: "ADMIN",
				}),
			ValidationDomainError,
		);
	});
});
