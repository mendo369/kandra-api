import { BoardRole } from "@prisma/client";
import { IsEmail, IsEnum } from "class-validator";

export class InviteMemberDto {
	@IsEmail()
	email: string;

	@IsEnum(BoardRole)
	role: BoardRole;
}

export class UpdateMemberRoleDto {
	@IsEnum(BoardRole)
	role: BoardRole;
}
