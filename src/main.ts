import { createNestApp } from './bootstrap';

async function bootstrap() {
  const { app } = await createNestApp();
  const port = Number(process.env.API_PORT || process.env.PORT || 4000);
  await app.listen(port, '0.0.0.0');
  // eslint-disable-next-line no-console
  console.log(`[spring-cms] API ready at http://localhost:${port}/api`);
}

bootstrap();
