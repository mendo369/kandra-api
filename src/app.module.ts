import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { AppController } from "./app.controller";
import { AppService } from "./app.service";
import { AuditModule } from "./modules/audit/audit.module";
import { AuthModule } from "./modules/auth/auth.module";
import { BoardsModule } from "./modules/boards/boards.module";
import { CardsModule } from "./modules/cards/cards.module";
import { ListsModule } from "./modules/lists/lists.module";
import { MembersModule } from "./modules/members/members.module";
import { PrismaModule } from "./prisma/prisma.module";

@Module({
	imports: [
		ConfigModule.forRoot({ isGlobal: true }),
		PrismaModule,
		AuthModule,
		AuditModule,
		BoardsModule,
		MembersModule,
		ListsModule,
		CardsModule,
	],
	controllers: [AppController],
	providers: [AppService],
})
export class AppModule {}
