import type { INestApplication } from "@nestjs/common";
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger";

const SWAGGER_CDN_VERSION = "5.18.2";

export function setupSwagger(app: INestApplication) {
	const config = new DocumentBuilder()
		.setTitle("Kandra API")
		.setDescription(
			"API REST para la plataforma web de gestión de tareas con tableros Kanban (Tableros, Listas, Tarjetas, Roles RBAC, Límite WIP y Auditoría).",
		)
		.setVersion("1.0")
		.addBearerAuth(
			{
				type: "http",
				scheme: "bearer",
				bearerFormat: "JWT",
				description: "Ingresa el accessToken JWT obtenido en /api/auth/login",
			},
			"JWT-auth",
		)
		.build();

	const document = SwaggerModule.createDocument(app, config);

	SwaggerModule.setup("api/docs", app, document, {
		customSiteTitle: "Kandra API Docs",
		customCssUrl: `https://cdnjs.cloudflare.com/ajax/libs/swagger-ui/${SWAGGER_CDN_VERSION}/swagger-ui.min.css`,
		customJs: [
			`https://cdnjs.cloudflare.com/ajax/libs/swagger-ui/${SWAGGER_CDN_VERSION}/swagger-ui-bundle.min.js`,
			`https://cdnjs.cloudflare.com/ajax/libs/swagger-ui/${SWAGGER_CDN_VERSION}/swagger-ui-standalone-preset.min.js`,
		],
		swaggerOptions: {
			persistAuthorization: true,
		},
	});
}
