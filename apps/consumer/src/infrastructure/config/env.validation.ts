import { plainToInstance } from 'class-transformer';
import { IsInt, IsString, IsUrl, Max, Min, validateSync } from 'class-validator';

export class ConsumerEnvironmentVariables {
  @IsString()
  RMQ_URL!: string;

  @IsString()
  RMQ_QUEUE!: string;

  @IsString()
  RMQ_NOTIFICATION_PATTERN!: string;

  @IsInt()
  @Min(1)
  @Max(1000)
  RMQ_PREFETCH!: number;

  @IsUrl({ require_tld: false })
  TELEGRAM_SERVICE_BASE_URL!: string;

  @IsString()
  INTERNAL_SERVICE_TOKEN!: string;

  @IsUrl({ require_tld: false })
  REDIS_URL!: string;

  @IsInt()
  @Min(60)
  @Max(2592000)
  IDEMPOTENCY_TTL_SECONDS!: number;
}

export function validateConsumerEnv(config: Record<string, unknown>): ConsumerEnvironmentVariables {
  const validated = plainToInstance(ConsumerEnvironmentVariables, config, {
    enableImplicitConversion: true,
  });
  const errors = validateSync(validated, { skipMissingProperties: false });
  if (errors.length > 0) {
    throw new Error(
      errors.map((e) => Object.values(e.constraints ?? {}).join(', ')).join('; '),
    );
  }
  return validated;
}
