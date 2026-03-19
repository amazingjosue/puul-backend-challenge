import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import {
  ApiCreatedResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';
import { TasksService } from './tasks.service';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { ListTasksQueryDto } from './dto/list-tasks-query.dto';
import { TaskStatus } from '../common/enums/task-status.enum';

@ApiTags('Tasks')
@Controller('tasks')
export class TasksController {
  constructor(private readonly tasksService: TasksService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new task' })
  @ApiCreatedResponse({
    description: 'Task created successfully',
  })
  @ApiNotFoundResponse({
    description: 'One or more assignees were not found',
  })
  create(@Body() dto: CreateTaskDto) {
    return this.tasksService.create(dto);
  }

  @Get()
  @ApiOperation({
    summary: 'List tasks with filters, ordering and pagination',
  })
  @ApiQuery({ name: 'title', required: false, example: 'users' })
  @ApiQuery({ name: 'dueDateFrom', required: false, example: '2026-03-01' })
  @ApiQuery({ name: 'dueDateTo', required: false, example: '2026-03-31' })
  @ApiQuery({ name: 'assignedUserId', required: false, example: 1 })
  @ApiQuery({ name: 'assignedUserName', required: false, example: 'josue' })
  @ApiQuery({ name: 'assignedUserEmail', required: false, example: 'test.com' })
  @ApiQuery({
    name: 'status',
    required: false,
    enum: TaskStatus,
    example: TaskStatus.ACTIVE,
  })
  @ApiQuery({ name: 'limit', required: false, example: 10 })
  @ApiQuery({ name: 'offset', required: false, example: 0 })
  @ApiOkResponse({
    description: 'Tasks retrieved successfully',
  })
  findAll(@Query() query: ListTasksQueryDto) {
    return this.tasksService.findAll(query);
  }

  @Get('analytics')
  @ApiOperation({
    summary: 'Get task analytics',
    description: 'Returns completion rate and overdue active tasks',
  })
  @ApiOkResponse({
    description: 'Analytics retrieved successfully',
  })
  analytics() {
    return this.tasksService.getAnalytics();
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a task' })
  @ApiParam({ name: 'id', example: 1 })
  @ApiOkResponse({
    description: 'Task updated successfully',
  })
  @ApiNotFoundResponse({
    description: 'Task not found or assignee not found',
  })
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateTaskDto) {
    return this.tasksService.update(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a task' })
  @ApiParam({ name: 'id', example: 1 })
  @ApiOkResponse({
    description: 'Task deleted successfully',
  })
  @ApiNotFoundResponse({
    description: 'Task not found',
  })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.tasksService.remove(id);
  }
}