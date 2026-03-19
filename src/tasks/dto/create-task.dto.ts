import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  ArrayNotEmpty,
  IsArray,
  IsDateString,
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';
import { TaskStatus } from '../../common/enums/task-status.enum';

export class CreateTaskDto {
  @ApiProperty({
    example: 'Implement users endpoint',
    description: 'Task title',
  })
  @IsString()
  title: string;

  @ApiProperty({
    example: 'Create users CRUD and validate payloads',
    description: 'Detailed task description',
  })
  @IsString()
  description: string;

  @ApiProperty({
    example: 6,
    description: 'Estimated effort in hours',
    minimum: 0,
  })
  @IsNumber()
  @Min(0)
  estimatedHours: number;

  @ApiProperty({
    example: '2026-03-25T18:00:00.000Z',
    description: 'Task due date in ISO format',
  })
  @IsDateString()
  dueDate: string;

  @ApiPropertyOptional({
    enum: TaskStatus,
    example: TaskStatus.ACTIVE,
    description: 'Task status',
  })
  @IsOptional()
  @IsEnum(TaskStatus)
  status?: TaskStatus;

  @ApiProperty({
    example: 1500,
    description: 'Task cost',
    minimum: 0,
  })
  @IsNumber()
  @Min(0)
  cost: number;

  @ApiProperty({
    type: [Number],
    example: [1, 2],
    description: 'List of assigned user ids',
  })
  @IsArray()
  @ArrayNotEmpty()
  assigneeIds: number[];
}