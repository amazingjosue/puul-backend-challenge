import { Type } from 'class-transformer';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsDateString, IsEnum, IsNumber, IsOptional, IsString, Max, Min } from 'class-validator';
import { TaskStatus } from '../../common/enums/task-status.enum';

export class ListTasksQueryDto {
  @ApiPropertyOptional({
    example: 'users',
    description: 'Filter by task title',
  })
  @IsOptional()
  @IsString()
  title?: string;

  @ApiPropertyOptional({
    example: '2026-03-01',
    description: 'Due date lower bound',
  })
  @IsOptional()
  @IsDateString()
  dueDateFrom?: string;

  @ApiPropertyOptional({
    example: '2026-03-31',
    description: 'Due date upper bound',
  })
  @IsOptional()
  @IsDateString()
  dueDateTo?: string;

  @ApiPropertyOptional({
    example: 1,
    description: 'Filter by assigned user id',
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  assignedUserId?: number;

  @ApiPropertyOptional({
    example: 'josue',
    description: 'Filter by assigned user name',
  })
  @IsOptional()
  @IsString()
  assignedUserName?: string;

  @ApiPropertyOptional({
    example: 'test.com',
    description: 'Filter by assigned user email',
  })
  @IsOptional()
  @IsString()
  assignedUserEmail?: string;

  @ApiPropertyOptional({
    enum: TaskStatus,
    example: TaskStatus.ACTIVE,
    description: 'Filter by task status',
  })
  @IsOptional()
  @IsEnum(TaskStatus)
  status?: TaskStatus;

  @ApiPropertyOptional({
    example: 10,
    minimum: 1,
    maximum: 100,
    default: 10,
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  @Max(100)
  limit?: number = 10;

  @ApiPropertyOptional({
    example: 0,
    minimum: 0,
    default: 0,
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  offset?: number = 0;
}