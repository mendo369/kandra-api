import {
	type CanActivate,
	type ExecutionContext,
	ForbiddenException,
	Injectable,
} from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { BoardRole } from "@prisma/client";
import { PrismaService } from "../../prisma/prisma.service";
import { BOARD_ROLES_KEY } from "../decorators/board-roles.decorator";

@Injectable()
export class BoardRoleGuard implements CanActivate {
	constructor(
		private readonly reflector: Reflector,
		private readonly prisma: PrismaService,
	) {}

	async canActivate(context: ExecutionContext): Promise<boolean> {
		const request = context.switchToHttp().getRequest();
		const user = request.user as { id: string } | undefined;
		const boardId = request.params?.boardId as string | undefined;

		if (!user || !boardId) {
			throw new ForbiddenException("Acceso denegado al tablero");
		}

		const membership = await this.prisma.boardMember.findUnique({
			where: {
				boardId_userId: { boardId, userId: user.id },
			},
			select: { role: true },
		});

		if (!membership) {
			throw new ForbiddenException("No perteneces a este tablero");
		}

		const requiredRoles = this.reflector.getAllAndOverride<BoardRole[]>(
			BOARD_ROLES_KEY,
			[context.getHandler(), context.getClass()],
		);

		if (requiredRoles?.length && !requiredRoles.includes(membership.role)) {
			throw new ForbiddenException(
				`Tu rol (${membership.role}) no tiene permisos para esta acción`,
			);
		}

		request.boardRole = membership.role;
		return true;
	}
}
