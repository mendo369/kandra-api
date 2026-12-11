import { Controller, Get, Param, Query, UseGuards } from "@nestjs/common";
import { AuditActionType, BoardRole } from "@prisma/client";
import { BoardRoles } from "../../common/decorators/board-roles.decorator";
import { BoardRoleGuard } from "../../common/guards/board-role.guard";
import { JwtAuthGuard } from "../../common/guards/jwt-auth.guard";
import { AuditService } from "./audit.service";

@Controller("boards/:boardId/audit")
@UseGuards(JwtAuthGuard, BoardRoleGuard)
export class AuditController {
	constructor(private readonly auditService: AuditService) {}

	@Get()
	@BoardRoles(BoardRole.ADMIN, BoardRole.MEMBER, BoardRole.OBSERVER)
	findAll(
		@Param("boardId") boardId: string,
		@Query("actionType") actionType?: AuditActionType,
		@Query("q") q?: string,
	) {
		return this.auditService.findByBoard(boardId, { actionType, q });
	}
}
