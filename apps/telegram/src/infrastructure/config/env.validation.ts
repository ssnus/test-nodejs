import { plainToInstance } from 'class-transformer';
import { IsInt, IsString, Max, Min, validateSync } from 'class-validator';

export class TelegramServiceEnvironmentVariables {
  @IsInt()
  @Min(1)
  @Max(65535)
  TELEGRAM_HTTP_PORT!: number;

  @IsString()
  TELEGRAM_BOT_TOKEN!: string;

  @IsString()
  TELEGRAM_CHAT_ID!: string;

  @IsString()
  INTERNAL_SERVICE_TOKEN!: string;
}

export function validateTelegramServiceEnv(
  config: Record<string, unknown>,
): TelegramServiceEnvironmentVariables {
  const validated = plainToInstance(
    TelegramServiceEnvironmentVariables,
    config,
    {
      enableImplicitConversion: true,
    },
  );
  const errors = validateSync(validated, { skipMissingProperties: false });
  if (errors.length > 0) {
    throw new Error(
      errors
        .map((e) => Object.values(e.constraints ?? {}).join(', '))
        .join('; '),
    );
  }
  return validated;
}
