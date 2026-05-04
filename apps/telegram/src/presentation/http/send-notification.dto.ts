import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsUUID, MaxLength, MinLength } from 'class-validator';

export class SendNotificationBodyDto {
  @ApiProperty({ format: 'uuid' })
  @IsUUID('4')
  messageId!: string;

  @ApiProperty({ maxLength: 4096 })
  @IsString()
  @MinLength(1)
  @MaxLength(4096)
  text!: string;
}
