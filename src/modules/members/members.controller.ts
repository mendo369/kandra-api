import {
	Body,
	Controller,
	Delete,
	Get,
	Param,
	Patch,
	Post,
	Query,
	UseGuards,
} from "@nestjs/common";
import { ApiBearerAuth, ApiQuery, ApiTags } from "@nestjs/swagger";
import { BoardRole } from "@prisma/client";
import { BoardRoles } from "../../common/decorators/board-roles.decorator";
import {
	type AuthUser,
	CurrentUser,
} from "../../common/decorators/current-user.decorator";
import { BoardRoleGuard } from "../../common/guards/board-role.guard";
import { JwtAuthGuard } from "../../common/guards/jwt-auth.guard";
import { InviteMemberDto, UpdateMemberRoleDto } from "./dto/member.dto";
import { MembersService } from "./members.service";

@ApiTags("Members")
@ApiBearerAuth("JWT-auth")
@Controller("boards/:boardId/members")
@UseGuards(JwtAuthGuard, BoardRoleGuard)
export class MembersController {
	constructor(private readonly membersService: MembersService) {}

	@Get()
	@ApiQuery({ name: "q", required: false, type: String })
	@ApiQuery({ name: "role", required: false, enum: BoardRole })
	@BoardRoles(BoardRole.ADMIN, BoardRole.MEMBER, BoardRole.OBSERVER)
	findAll(
		@Param("boardId") boardId: string,
		@Query("q") q?: string,
		@Query("role") role?: BoardRole,
	) {
		return this.membersService.findAll(boardId, { q, role });
	}

	@Post()
	@BoardRoles(BoardRole.ADMIN)
	invite(
		@Param("boardId") boardId: string,
		@CurrentUser() user: AuthUser,
		@Body() dto: InviteMemberDto,
	) {
		return this.membersService.invite(boardId, user.id, dto);
	}

	@Patch(":memberUserId")
	@BoardRoles(BoardRole.ADMIN)
	updateRole(
		@Param("boardId") boardId: string,
		@Param("memberUserId") memberUserId: string,
		@CurrentUser() user: AuthUser,
		@Body() dto: UpdateMemberRoleDto,
	) {
		return this.membersService.updateRole(
			boardId,
			user.id,
			memberUserId,
			dto.role,
		);
	}

	@Delete(":memberUserId")
	@BoardRoles(BoardRole.ADMIN)
	remove(
		@Param("boardId") boardId: string,
		@Param("memberUserId") memberUserId: string,
		@CurrentUser() user: AuthUser,
	) {
		return this.membersService.remove(boardId, user.id, memberUserId);
	}
}
