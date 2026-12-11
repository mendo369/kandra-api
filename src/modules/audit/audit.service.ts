import { Injectable } from "@nestjs/common";
import { AuditActionType } from "@prisma/client";
import { PrismaService } from "../../prisma/prisma.service";

interface LogAuditInput {
	boardId: string;
	actorId: string;
	actionType: AuditActionType;
	summary: string;
}

@Injectable()
export class AuditService {
	constructor(private readonly prisma: PrismaService) {}

	async log(input: LogAuditInput) {
		return this.prisma.auditLog.create({
			data: {
				boardId: input.boardId,
				actorId: input.actorId,
				actionType: input.actionType,
				summary: input.summary,
			},
		});
	}

	async findByBoard(
		boardId: string,
		filters?: { actionType?: AuditActionType; q?: string },
	) {
		return this.prisma.auditLog.findMany({
			where: {
				boardId,
				...(filters?.actionType ? { actionType: filters.actionType } : {}),
				...(filters?.q
					? { summary: { contains: filters.q.trim(), mode: "insensitive" } }
					: {}),
			},
			orderBy: { createdAt: "desc" },
			take: 100,
			include: {
				actor: {
					select: { id: true, fullName: true, email: true },
				},
			},
		});
	}
}
