import { ConflictException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './entities/user.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { ListUsersQueryDto } from './dto/list-users-query.dto';
import { TaskStatus } from '../common/enums/task-status.enum';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
  ) {}

  async create(createUserDto: CreateUserDto) {
    const existing = await this.usersRepository.findOne({
      where: { email: createUserDto.email },
    });

    if (existing) {
      throw new ConflictException('Email already exists');
    }

    const user = this.usersRepository.create(createUserDto);
    return this.usersRepository.save(user);
  }

  async findAll(query: ListUsersQueryDto) {
    const limit = query.limit ?? 10;
    const offset = query.offset ?? 0;

    const totalQb = this.usersRepository.createQueryBuilder('user');

    if (query.name) {
      totalQb.andWhere('LOWER(user.name) LIKE LOWER(:name)', {
        name: `%${query.name}%`,
      });
    }

    if (query.email) {
      totalQb.andWhere('LOWER(user.email) LIKE LOWER(:email)', {
        email: `%${query.email}%`,
      });
    }

    if (query.role) {
      totalQb.andWhere('user.role = :role', { role: query.role });
    }

    const total = await totalQb.getCount();

    const qb = this.usersRepository
      .createQueryBuilder('user')
      .leftJoin('user.tasks', 'task')
      .select('user.id', 'id')
      .addSelect('user.name', 'name')
      .addSelect('user.email', 'email')
      .addSelect('user.role', 'role')
      .addSelect(
        `COUNT(DISTINCT CASE WHEN task.status = :completedStatus THEN task.id END)`,
        'completedTasksCount',
      )
      .addSelect(
        `COALESCE(SUM(CASE WHEN task.status = :completedStatus THEN task.cost ELSE 0 END), 0)`,
        'completedTasksCostSum',
      )
      .setParameter('completedStatus', TaskStatus.COMPLETED)
      .groupBy('user.id')
      .addGroupBy('user.name')
      .addGroupBy('user.email')
      .addGroupBy('user.role')
      .orderBy('user.id', 'ASC')
      .limit(limit)
      .offset(offset);

    if (query.name) {
      qb.andWhere('LOWER(user.name) LIKE LOWER(:name)', {
        name: `%${query.name}%`,
      });
    }

    if (query.email) {
      qb.andWhere('LOWER(user.email) LIKE LOWER(:email)', {
        email: `%${query.email}%`,
      });
    }

    if (query.role) {
      qb.andWhere('user.role = :role', { role: query.role });
    }

    const rows = await qb.getRawMany();

    const data = rows.map((row) => ({
      id: Number(row.id),
      name: row.name,
      email: row.email,
      role: row.role,
      completedTasksCount: Number(row.completedTasksCount),
      completedTasksCostSum: Number(row.completedTasksCostSum),
    }));

    return {
      data,
      meta: {
        total,
        limit,
        offset,
      },
    };
  }
}