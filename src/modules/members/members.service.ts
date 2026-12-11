import {
	BadRequestException,
	ConflictException,
	Injectable,
	NotFoundException,
} from "@nestjs/common";
import { AuditActionType, BoardRole } from "@prisma/client";
import { PrismaService } from "../../prisma/prisma.service";
import { AuditService } from "../audit/audit.service";
import { InviteMemberDto } from "./dto/member.dto";

@Injectable()
export class MembersService {
	constructor(
		private readonly prisma: PrismaService,
		private readonly audit: AuditService,
	) {}

	async findAll(boardId: string, filters?: { q?: string; role?: BoardRole }) {
		const q = filters?.q?.trim();

		return this.prisma.boardMember.findMany({
			where: {
				boardId,
				...(filters?.role ? { role: filters.role } : {}),
				...(q
					? {
							user: {
								OR: [
									{ fullName: { contains: q, mode: "insensitive" } },
									{ email: { contains: q, mode: "insensitive" } },
								],
							},
						}
					: {}),
			},
			include: {
				user: { select: { id: true, fullName: true, email: true } },
			},
			orderBy: { joinedAt: "asc" },
		});
	}

	async invite(boardId: string, actorId: string, dto: InviteMemberDto) {
		const email = dto.email.trim().toLowerCase();

		const user = await this.prisma.user.findUnique({
			where: { email },
			select: { id: true, fullName: true, email: true },
		});
		if (!user) {
			throw new NotFoundException(
				"No existe un usuario registrado con ese correo",
			);
		}

		const existing = await this.prisma.boardMember.findUnique({
			where: { boardId_userId: { boardId, userId: user.id } },
		});
		if (existing) {
			throw new ConflictException("Ese usuario ya es miembro de este tablero");
		}

		const member = await this.prisma.boardMember.create({
			data: { boardId, userId: user.id, role: dto.role },
			include: {
				user: { select: { id: true, fullName: true, email: true } },
			},
		});

		await this.audit.log({
			boardId,
			actorId,
			actionType: AuditActionType.MEMBER,
			summary: `Invitó a ${user.fullName} con rol ${dto.role}.`,
		});

		return member;
	}

	async updateRole(
		boardId: string,
		actorId: string,
		memberUserId: string,
		newRole: BoardRole,
	) {
		const current = await this.prisma.boardMember.findUnique({
			where: { boardId_userId: { boardId, userId: memberUserId } },
			include: { user: { select: { fullName: true } } },
		});
		if (!current) {
			throw new NotFoundException("Miembro no encontrado en este tablero");
		}

		if (current.role === BoardRole.ADMIN && newRole !== BoardRole.ADMIN) {
			await this.ensureNotLastAdmin(boardId);
		}

		const updated = await this.prisma.boardMember.update({
			where: { boardId_userId: { boardId, userId: memberUserId } },
			data: { role: newRole },
			include: {
				user: { select: { id: true, fullName: true, email: true } },
			},
		});

		await this.audit.log({
			boardId,
			actorId,
			actionType: AuditActionType.MEMBER,
			summary: `Cambió el rol de ${current.user.fullName} a ${newRole}.`,
		});

		return updated;
	}

	async remove(boardId: string, actorId: string, memberUserId: string) {
		const current = await this.prisma.boardMember.findUnique({
			where: { boardId_userId: { boardId, userId: memberUserId } },
			include: { user: { select: { fullName: true } } },
		});
		if (!current) {
			throw new NotFoundException("Miembro no encontrado en este tablero");
		}

		if (current.role === BoardRole.ADMIN) {
			await this.ensureNotLastAdmin(boardId);
		}

		await this.prisma.boardMember.delete({
			where: { boardId_userId: { boardId, userId: memberUserId } },
		});

		await this.audit.log({
			boardId,
			actorId,
			actionType: AuditActionType.MEMBER,
			summary: `Removió a ${current.user.fullName} del tablero.`,
		});

		return { message: "Miembro removido del tablero" };
	}

	private async ensureNotLastAdmin(boardId: string) {
		const adminCount = await this.prisma.boardMember.count({
			where: { boardId, role: BoardRole.ADMIN },
		});
		if (adminCount <= 1) {
			throw new BadRequestException(
				"El tablero debe conservar al menos un administrador",
			);
		}
	}
}
