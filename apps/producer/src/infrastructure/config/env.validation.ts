import { plainToInstance } from 'class-transformer';
import { IsInt, IsOptional, IsString, Max, Min, validateSync } from 'class-validator';

export class EnvironmentVariables {
  @IsInt()
  @Min(1)
  @Max(65535)
  PRODUCER_HTTP_PORT!: number;

  @IsString()
  RMQ_URL!: string;

  @IsString()
  RMQ_QUEUE!: string;

  @IsString()
  RMQ_NOTIFICATION_PATTERN!: string;

  @IsOptional()
  @IsString()
  PRODUCER_API_KEY?: string;
}

export function validateProducerEnv(config: Record<string, unknown>): EnvironmentVariables {
  const validated = plainToInstance(EnvironmentVariables, config, {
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
