import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { Task } from './entities/task.entity';
import { User } from '../users/entities/user.entity';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { ListTasksQueryDto } from './dto/list-tasks-query.dto';
import { TaskStatus } from '../common/enums/task-status.enum';

@Injectable()
export class TasksService {
  constructor(
    @InjectRepository(Task)
    private readonly tasksRepository: Repository<Task>,
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
  ) {}

  async create(dto: CreateTaskDto) {
    const assignees = await this.usersRepository.find({
      where: { id: In(dto.assigneeIds) },
    });

    if (assignees.length !== dto.assigneeIds.length) {
      throw new NotFoundException('One or more assignees were not found');
    }

    const task = this.tasksRepository.create({
      title: dto.title,
      description: dto.description,
      estimatedHours: dto.estimatedHours,
      dueDate: new Date(dto.dueDate),
      status: dto.status ?? TaskStatus.ACTIVE,
      cost: dto.cost,
      assignees,
    });

    return this.tasksRepository.save(task);
  }

  async findAll(query: ListTasksQueryDto) {
    const limit = query.limit ?? 10;
    const offset = query.offset ?? 0;

    const qb = this.tasksRepository
      .createQueryBuilder('task')
      .leftJoinAndSelect('task.assignees', 'assignee')
      .distinct(true)
      .orderBy('task.createdAt', 'DESC')
      .take(limit)
      .skip(offset);

    if (query.title) {
      qb.andWhere('LOWER(task.title) LIKE LOWER(:title)', {
        title: `%${query.title}%`,
      });
    }

    if (query.status) {
      qb.andWhere('task.status = :status', { status: query.status });
    }

    if (query.dueDateFrom) {
      qb.andWhere('task.dueDate >= :dueDateFrom', {
        dueDateFrom: query.dueDateFrom,
      });
    }

    if (query.dueDateTo) {
      qb.andWhere('task.dueDate <= :dueDateTo', {
        dueDateTo: query.dueDateTo,
      });
    }

    if (query.assignedUserId) {
      qb.andWhere('assignee.id = :assignedUserId', {
        assignedUserId: query.assignedUserId,
      });
    }

    if (query.assignedUserName) {
      qb.andWhere('LOWER(assignee.name) LIKE LOWER(:assignedUserName)', {
        assignedUserName: `%${query.assignedUserName}%`,
      });
    }

    if (query.assignedUserEmail) {
      qb.andWhere('LOWER(assignee.email) LIKE LOWER(:assignedUserEmail)', {
        assignedUserEmail: `%${query.assignedUserEmail}%`,
      });
    }

    const [data, total] = await qb.getManyAndCount();

    return {
      data,
      meta: {
        total,
        limit,
        offset,
      },
    };
  }

  async update(id: number, dto: UpdateTaskDto) {
    const task = await this.tasksRepository.findOne({
      where: { id },
      relations: ['assignees'],
    });

    if (!task) {
      throw new NotFoundException('Task not found');
    }

    if (dto.assigneeIds) {
      const assignees = await this.usersRepository.find({
        where: { id: In(dto.assigneeIds) },
      });

      if (assignees.length !== dto.assigneeIds.length) {
        throw new NotFoundException('One or more assignees were not found');
      }

      task.assignees = assignees;
    }

    if (dto.title !== undefined) task.title = dto.title;
    if (dto.description !== undefined) task.description = dto.description;
    if (dto.estimatedHours !== undefined) task.estimatedHours = dto.estimatedHours;
    if (dto.dueDate !== undefined) task.dueDate = new Date(dto.dueDate);
    if (dto.status !== undefined) task.status = dto.status;
    if (dto.cost !== undefined) task.cost = dto.cost;

    return this.tasksRepository.save(task);
  }

  async remove(id: number) {
    const task = await this.tasksRepository.findOne({ where: { id } });

    if (!task) {
      throw new NotFoundException('Task not found');
    }

    await this.tasksRepository.remove(task);

    return { message: 'Task deleted successfully' };
  }

  async getAnalytics() {
    const totalTasks = await this.tasksRepository.count();

    const completedTasks = await this.tasksRepository.count({
      where: { status: TaskStatus.COMPLETED },
    });

    const overdueActiveTasks = await this.tasksRepository
      .createQueryBuilder('task')
      .where('task.status = :status', { status: TaskStatus.ACTIVE })
      .andWhere('task.dueDate < NOW()')
      .getCount();

    return {
      completionRate:
        totalTasks === 0 ? 0 : Number(((completedTasks / totalTasks) * 100).toFixed(2)),
      overdueActiveTasks,
    };
  }
}