import { ApiProperty } from "@nestjs/swagger";
import { BoardRole } from "@prisma/client";
import { IsEmail, IsEnum } from "class-validator";

export class InviteMemberDto {
	@ApiProperty({ example: "compañero@univalle.edu.co" })
	@IsEmail()
	email: string;

	@ApiProperty({ enum: BoardRole, example: BoardRole.MEMBER })
	@IsEnum(BoardRole)
	role: BoardRole;
}

export class UpdateMemberRoleDto {
	@ApiProperty({ enum: BoardRole, example: BoardRole.ADMIN })
	@IsEnum(BoardRole)
	role: BoardRole;
}
