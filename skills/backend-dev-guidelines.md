# Skill: Backend Development Guidelines

## Skill Metadata
- **Domain**: Backend Development
- **Priority**: High
- **Type**: Domain Skill
- **Enforcement**: Suggest
- **Related Skills**: database-verification, testing-guidelines

## Quick Reference

### Architecture Pattern (Hexagonal/Clean Architecture)
```mermaid
graph LR
    A[HTTP Request] --> B[Controller Adapter]
    B --> C[Application Service]
    C --> D[Domain Layer]
    D --> E[Repository Port]
    E --> F[Repository Adapter]
    F --> G[Database]

    D --> H[Domain Events]
    H --> I[Event Handlers]

    style D fill:#f9f,stroke:#333,stroke-width:4px
    style E fill:#bbf,stroke:#333
    style C fill:#bfb,stroke:#333
```

**Layers Flow**:
```
HTTP Request → Controller Adapter → Application Service → Domain Entity → Repository Port → Repository Adapter → Database
```

### Key Principles
1. **Domain Layer**: Core business logic, entities, value objects, domain services
2. **Application Layer**: Use cases, orchestration, no business rules
3. **Adapters**: Controllers (input), Repositories (output), external services
4. **Ports**: Interfaces that define contracts between layers
5. **Dependency Inversion**: Inner layers never depend on outer layers
6. **Ubiquitous Language**: Use domain terminology consistently
7. **Error Reporting**: All errors captured using `reportError()` with context
8. **Telemetry**: OpenTelemetry spans for observability and distributed tracing
9. **Validation**: Zod schemas for request validation, domain validation in entities
10. **Immutability**: Value objects and domain events are immutable

## DDD Building Blocks

### 1. Domain Entities

Entities have identity and lifecycle. They encapsulate business logic and maintain invariants.

```typescript
import { Email } from './value-objects/Email';
import { DomainException } from '../core/exceptions/DomainException';

export class User {
  private constructor(
    private readonly _id: string,
    private _email: Email,
    private _name: string,
    private _isActive: boolean
  ) {}

  // Factory method for creation
  static create(email: Email, name: string): User {
    if (name.length < 2) {
      throw new DomainException('Name must be at least 2 characters');
    }

    return new User(
      crypto.randomUUID(),
      email,
      name,
      true
    );
  }

  // Business logic methods
  deactivate(): void {
    if (!this._isActive) {
      throw new DomainException('User is already inactive');
    }

    this._isActive = false;
  }

  activate(): void {
    if (this._isActive) {
      throw new DomainException('User is already active');
    }

    this._isActive = true;
  }

  updateEmail(newEmail: Email): void {
    this._email = newEmail;
  }

  updateName(newName: string): void {
    if (newName.length < 2) {
      throw new DomainException('Name must be at least 2 characters');
    }

    this._name = newName;
  }

  // Getters for encapsulation
  get id(): string {
    return this._id;
  }

  get email(): Email {
    return this._email;
  }

  get name(): string {
    return this._name;
  }

  get isActive(): boolean {
    return this._isActive;
  }
}
```

**Entity Principles**:
- Encapsulate business logic and enforce invariants
- Use factory methods for creation with validation
- Keep state private, expose through getters
- Business operations throw exceptions for rule violations
- No setters - use meaningful business methods instead
- Rich domain model with behavior, not anemic data holders

### 2. Value Objects

Value Objects are immutable and defined by their attributes, not identity.

```typescript
import { ValidationException } from '../core/exceptions/ValidationException';

export class Email {
  private constructor(private readonly value: string) {}

  static create(email: string): Email {
    if (!email) {
      throw new ValidationException('Email is required');
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      throw new ValidationException('Invalid email format');
    }

    return new Email(email.toLowerCase());
  }

  getValue(): string {
    return this.value;
  }

  equals(other: Email): boolean {
    if (!other) return false;
    return this.value === other.value;
  }

  toString(): string {
    return this.value;
  }
}
```

```typescript
import { ValidationException } from '../core/exceptions/ValidationException';
import { DomainException } from '../core/exceptions/DomainException';

export class Money {
  private constructor(
    private readonly amount: number,
    private readonly currency: string
  ) {}

  static create(amount: number, currency: string): Money {
    if (amount < 0) {
      throw new ValidationException('Amount cannot be negative');
    }

    const validCurrencies = ['USD', 'EUR', 'GBP'];
    if (!validCurrencies.includes(currency)) {
      throw new ValidationException(`Invalid currency. Must be one of: ${validCurrencies.join(', ')}`);
    }

    return new Money(amount, currency);
  }

  add(other: Money): Money {
    if (this.currency !== other.currency) {
      throw new DomainException('Cannot add different currencies');
    }

    return Money.create(this.amount + other.amount, this.currency);
  }

  subtract(other: Money): Money {
    if (this.currency !== other.currency) {
      throw new DomainException('Cannot subtract different currencies');
    }

    return Money.create(this.amount - other.amount, this.currency);
  }

  multiply(factor: number): Money {
    return Money.create(this.amount * factor, this.currency);
  }

  getAmount(): number {
    return this.amount;
  }

  getCurrency(): string {
    return this.currency;
  }

  equals(other: Money): boolean {
    if (!other) return false;
    return this.amount === other.amount && this.currency === other.currency;
  }
}
```

**Value Object Principles**:
- Immutable - no methods that change state
- Validation in factory method throws exceptions
- Equality based on attributes, not identity
- Business operations return new instances
- Self-validating - invalid state cannot exist

### 3. Aggregates and Aggregate Roots

Aggregates enforce consistency boundaries. The Aggregate Root is the only entry point.

```typescript
import { OrderLine } from './OrderLine';
import { Money } from './value-objects/Money';
import { DomainException } from '../core/exceptions/DomainException';

type OrderStatus = 'draft' | 'confirmed' | 'shipped' | 'cancelled';

export class Order {
  private _lines: OrderLine[] = [];
  private _status: OrderStatus = 'draft';

  private constructor(
    private readonly _id: string,
    private readonly _customerId: string,
    private readonly _createdAt: Date
  ) {}

  static create(customerId: string): Order {
    if (!customerId) {
      throw new DomainException('Customer ID is required');
    }

    return new Order(
      crypto.randomUUID(),
      customerId,
      new Date()
    );
  }

  // Aggregate Root controls all modifications
  addLine(productId: string, quantity: number, price: Money): void {
    if (this._status !== 'draft') {
      throw new DomainException('Cannot modify confirmed order');
    }

    if (quantity <= 0) {
      throw new DomainException('Quantity must be positive');
    }

    const line = OrderLine.create(productId, quantity, price);
    this._lines.push(line);
  }

  removeLine(productId: string): void {
    if (this._status !== 'draft') {
      throw new DomainException('Cannot modify confirmed order');
    }

    const index = this._lines.findIndex(line => line.productId === productId);
    if (index === -1) {
      throw new DomainException('Product not found in order');
    }

    this._lines.splice(index, 1);
  }

  confirm(): void {
    if (this._status !== 'draft') {
      throw new DomainException('Order is not in draft status');
    }

    if (this._lines.length === 0) {
      throw new DomainException('Cannot confirm empty order');
    }

    this._status = 'confirmed';
  }

  cancel(): void {
    if (this._status === 'shipped') {
      throw new DomainException('Cannot cancel shipped order');
    }

    if (this._status === 'cancelled') {
      throw new DomainException('Order is already cancelled');
    }

    this._status = 'cancelled';
  }

  ship(): void {
    if (this._status !== 'confirmed') {
      throw new DomainException('Only confirmed orders can be shipped');
    }

    this._status = 'shipped';
  }

  calculateTotal(): Money {
    if (this._lines.length === 0) {
      return Money.create(0, 'USD');
    }

    return this._lines.reduce(
      (total, line) => total.add(line.getSubtotal()),
      Money.create(0, this._lines[0].getSubtotal().getCurrency())
    );
  }

  get id(): string {
    return this._id;
  }

  get customerId(): string {
    return this._customerId;
  }

  get status(): OrderStatus {
    return this._status;
  }

  get lines(): readonly OrderLine[] {
    return Object.freeze([...this._lines]);
  }

  get createdAt(): Date {
    return this._createdAt;
  }
}
```

**Aggregate Principles**:
- Aggregate Root is the only public interface
- Enforce invariants across all entities in the aggregate
- Keep aggregates small - only what needs transactional consistency
- External references use IDs, not object references
- All modifications go through the root
- One transaction = one aggregate

### 4. Domain Services

Domain Services contain business logic that doesn't naturally belong to a single entity.

```typescript
import { User } from '../entities/User';
import { Email } from '../value-objects/Email';

// Port (interface in domain layer)
export interface IUserRepository {
  findByEmail(email: Email): Promise<User | null>;
  findById(id: string): Promise<User | null>;
  save(user: User): Promise<void>;
}

export class UserRegistrationDomainService {
  constructor(private readonly userRepository: IUserRepository) {}

  async ensureEmailIsUnique(email: Email): Promise<void> {
    const existingUser = await this.userRepository.findByEmail(email);

    if (existingUser) {
      throw new DomainException('Email is already registered');
    }
  }
}
```

```typescript
import { Order } from '../entities/Order';
import { Money } from '../value-objects/Money';

export class OrderPricingDomainService {
  calculateTotalWithDiscount(order: Order, discountPercentage: number): Money {
    if (discountPercentage < 0 || discountPercentage > 100) {
      throw new DomainException('Discount percentage must be between 0 and 100');
    }

    const total = order.calculateTotal();
    const discountFactor = 1 - (discountPercentage / 100);

    return total.multiply(discountFactor);
  }

  applyBulkDiscount(order: Order): Money {
    const total = order.calculateTotal();
    const lineCount = order.lines.length;

    if (lineCount >= 10) {
      return this.calculateTotalWithDiscount(order, 15); // 15% discount
    } else if (lineCount >= 5) {
      return this.calculateTotalWithDiscount(order, 10); // 10% discount
    }

    return total;
  }
}
```

**Domain Service Principles**:
- Use when logic involves multiple entities or doesn't naturally fit in one
- Stateless - all state passed as parameters
- Operate on domain objects (entities, value objects)
- Part of the domain layer, not application layer
- Express domain concepts using ubiquitous language

### 5. Domain Events

Domain Events represent something that happened in the domain that domain experts care about.

```typescript
export interface IDomainEvent {
  occurredOn: Date;
  aggregateId: string;
}

export class UserRegisteredEvent implements IDomainEvent {
  public readonly occurredOn: Date;

  constructor(
    public readonly aggregateId: string,
    public readonly email: string,
    public readonly name: string
  ) {
    this.occurredOn = new Date();
  }
}

export class OrderConfirmedEvent implements IDomainEvent {
  public readonly occurredOn: Date;

  constructor(
    public readonly aggregateId: string,
    public readonly customerId: string,
    public readonly totalAmount: number,
    public readonly currency: string
  ) {
    this.occurredOn = new Date();
  }
}
```

```typescript
// Adding events to entities
export class User {
  private _domainEvents: IDomainEvent[] = [];

  static create(email: Email, name: string): User {
    if (name.length < 2) {
      throw new DomainException('Name must be at least 2 characters');
    }

    const user = new User(crypto.randomUUID(), email, name, true);

    // Raise domain event
    user.addDomainEvent(
      new UserRegisteredEvent(user.id, email.getValue(), name)
    );

    return user;
  }

  private addDomainEvent(event: IDomainEvent): void {
    this._domainEvents.push(event);
  }

  getDomainEvents(): readonly IDomainEvent[] {
    return Object.freeze([...this._domainEvents]);
  }

  clearDomainEvents(): void {
    this._domainEvents = [];
  }
}
```

**Domain Event Principles**:
- Named in past tense (UserRegistered, OrderConfirmed)
- Immutable - no setters
- Contains data relevant to the event
- Generated by aggregates when state changes
- Processed asynchronously to decouple bounded contexts

## Core Patterns

### 1. Controller Adapter (Infrastructure Layer)

Controllers are adapters that transform HTTP requests into use case calls and responses.

```typescript
// infrastructure/http/controllers/UserController.ts
import { Request, Response } from 'express';
import { z } from 'zod';
import { BaseController } from '../core/BaseController';
import { RegisterUserUseCase } from '../../../application/use-cases/RegisterUserUseCase';
import { GetUserByIdUseCase } from '../../../application/use-cases/GetUserByIdUseCase';
import { UpdateUserEmailUseCase } from '../../../application/use-cases/UpdateUserEmailUseCase';
import { UserResponseDTO } from '../dto/UserResponseDTO';
import { reportError } from '../../../core/monitoring';

// Zod schemas for request validation
const RegisterUserSchema = z.object({
  email: z.string().email('Invalid email format'),
  name: z.string().min(2, 'Name must be at least 2 characters')
});

const UpdateEmailSchema = z.object({
  email: z.string().email('Invalid email format')
});

export class UserController extends BaseController {
  constructor(
    private readonly registerUserUseCase: RegisterUserUseCase,
    private readonly getUserByIdUseCase: GetUserByIdUseCase,
    private readonly updateUserEmailUseCase: UpdateUserEmailUseCase
  ) {
    super();
  }

  async register(req: Request, res: Response): Promise<Response> {
    try {
      // Validate input with Zod
      const validatedData = RegisterUserSchema.parse(req.body);

      // Execute use case
      const user = await this.registerUserUseCase.execute(validatedData);

      // Transform to response DTO
      const response = UserResponseDTO.fromDomain(user);

      return this.created(res, response);
    } catch (error) {
      reportError(error, {
        context: 'UserController.register',
        body: req.body
      });
      return this.handleError(res, error);
    }
  }

  async getById(req: Request, res: Response): Promise<Response> {
    try {
      const userId = req.params.id;

      if (!userId) {
        return this.badRequest(res, 'User ID is required');
      }

      const user = await this.getUserByIdUseCase.execute(userId);
      const response = UserResponseDTO.fromDomain(user);

      return this.ok(res, response);
    } catch (error) {
      reportError(error, {
        context: 'UserController.getById',
        userId: req.params.id
      });
      return this.handleError(res, error);
    }
  }

  async updateEmail(req: Request, res: Response): Promise<Response> {
    try {
      const userId = req.params.id;
      const validatedData = UpdateEmailSchema.parse(req.body);

      const user = await this.updateUserEmailUseCase.execute({
        userId,
        newEmail: validatedData.email
      });

      const response = UserResponseDTO.fromDomain(user);

      return this.ok(res, response);
    } catch (error) {
      reportError(error, {
        context: 'UserController.updateEmail',
        userId: req.params.id
      });
      return this.handleError(res, error);
    }
  }
}
```

**Request DTOs with Zod**:

```typescript
// infrastructure/http/dto/RegisterUserDTO.ts
import { z } from 'zod';

export const RegisterUserSchema = z.object({
  email: z.string().email('Invalid email format'),
  name: z.string().min(2, 'Name must be at least 2 characters').max(100)
});

export type RegisterUserDTO = z.infer<typeof RegisterUserSchema>;
```

**Response DTO (Data Transfer Object)**:

```typescript
// infrastructure/http/dto/UserResponseDTO.ts
import { User } from '../../../domain/entities/User';

export class UserResponseDTO {
  constructor(
    public readonly id: string,
    public readonly email: string,
    public readonly name: string,
    public readonly isActive: boolean
  ) {}

  static fromDomain(user: User): UserResponseDTO {
    return new UserResponseDTO(
      user.id,
      user.email.getValue(),
      user.name,
      user.isActive
    );
  }
}
```

**Controller Adapter Principles**:
- Use Zod schemas for request validation
- Transform HTTP requests to use case input (DTOs)
- Transform domain objects to HTTP responses (DTOs)
- Handle HTTP-specific concerns (status codes, headers)
- Delegate all logic to use cases
- Never expose domain entities directly in responses
- Use DTOs to decouple API contract from domain model
- Report all errors through generic error reporting mechanism

### 2. Application Services (Use Cases)

Application Services orchestrate domain objects and infrastructure. They contain NO business logic.

```typescript
import { User } from '../domain/entities/User';
import { Email } from '../domain/value-objects/Email';
import { IUserRepository } from '../domain/repositories/IUserRepository';
import { IEmailService } from '../domain/services/IEmailService';
import { UserRegistrationDomainService } from '../domain/services/UserRegistrationDomainService';
import { reportError } from '../core/monitoring';

export interface RegisterUserDTO {
  email: string;
  name: string;
}

export class RegisterUserUseCase {
  constructor(
    private readonly userRepository: IUserRepository,
    private readonly emailService: IEmailService,
    private readonly userRegistrationDomainService: UserRegistrationDomainService
  ) {}

  async execute(dto: RegisterUserDTO): Promise<User> {
    try {
      // Create value objects
      const email = Email.create(dto.email);

      // Check business rules (Domain Service)
      await this.userRegistrationDomainService.ensureEmailIsUnique(email);

      // Create entity (business logic in entity)
      const user = User.create(email, dto.name);

      // Persist
      await this.userRepository.save(user);

      // Dispatch domain events
      const events = user.getDomainEvents();
      for (const event of events) {
        // Process event (e.g., send welcome email)
        if (event instanceof UserRegisteredEvent) {
          await this.emailService.sendWelcomeEmail(email.getValue(), dto.name);
        }
      }
      user.clearDomainEvents();

      return user;
    } catch (error) {
      reportError(error, {
        context: 'RegisterUserUseCase',
        email: dto.email
      });
      throw error;
    }
  }
}
```

```typescript
import { User } from '../domain/entities/User';
import { IUserRepository } from '../domain/repositories/IUserRepository';
import { NotFoundException } from '../core/exceptions/NotFoundException';
import { reportError } from '../core/monitoring';

export class GetUserByIdUseCase {
  constructor(private readonly userRepository: IUserRepository) {}

  async execute(userId: string): Promise<User> {
    try {
      const user = await this.userRepository.findById(userId);

      if (!user) {
        throw new NotFoundException('User not found');
      }

      return user;
    } catch (error) {
      reportError(error, {
        context: 'GetUserByIdUseCase',
        userId
      });
      throw error;
    }
  }
}
```

```typescript
import { Email } from '../domain/value-objects/Email';
import { User } from '../domain/entities/User';
import { IUserRepository } from '../domain/repositories/IUserRepository';
import { NotFoundException } from '../core/exceptions/NotFoundException';
import { reportError } from '../core/monitoring';

export interface UpdateUserEmailDTO {
  userId: string;
  newEmail: string;
}

export class UpdateUserEmailUseCase {
  constructor(private readonly userRepository: IUserRepository) {}

  async execute(dto: UpdateUserEmailDTO): Promise<User> {
    try {
      // Load aggregate
      const user = await this.userRepository.findById(dto.userId);
      if (!user) {
        throw new NotFoundException('User not found');
      }

      // Create value object
      const newEmail = Email.create(dto.newEmail);

      // Execute business operation (logic in entity)
      user.updateEmail(newEmail);

      // Persist
      await this.userRepository.save(user);

      return user;
    } catch (error) {
      reportError(error, {
        context: 'UpdateUserEmailUseCase',
        userId: dto.userId
      });
      throw error;
    }
  }
}
```

**Application Service (Use Case) Responsibilities**:
- Orchestrate domain objects and infrastructure
- Load and persist aggregates
- Coordinate transactions
- Dispatch domain events
- Handle cross-cutting concerns (logging, monitoring)
- Transform DTOs to domain objects

**Application Services should NOT**:
- Contain business logic (belongs in entities/domain services)
- Access database directly (use repository ports)
- Handle HTTP concerns (belongs in controllers)
- Contain complex if/else business rules (belongs in domain)

### 3. Repository Pattern (Port & Adapter)

**Port (Interface in Domain Layer)**:

```typescript
// domain/repositories/IUserRepository.ts
import { User } from '../entities/User';
import { Email } from '../value-objects/Email';

export interface IUserRepository {
  findById(id: string): Promise<User | null>;
  findByEmail(email: Email): Promise<User | null>;
  save(user: User): Promise<void>;
  delete(id: string): Promise<void>;
  findAll(): Promise<User[]>;
}
```

**Adapter (Implementation in Infrastructure Layer)**:

```typescript
// infrastructure/persistence/PrismaUserRepository.ts
import { PrismaClient } from '@prisma/client';
import { User } from '../../domain/entities/User';
import { Email } from '../../domain/value-objects/Email';
import { IUserRepository } from '../../domain/repositories/IUserRepository';
import { UserMapper } from '../mappers/UserMapper';
import { reportError } from '../../core/monitoring';

export class PrismaUserRepository implements IUserRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async findById(id: string): Promise<User | null> {
    try {
      const userData = await this.prisma.user.findUnique({
        where: { id }
      });

      if (!userData) {
        return null;
      }

      return UserMapper.toDomain(userData);
    } catch (error) {
      reportError(error, {
        context: 'PrismaUserRepository.findById',
        id
      });
      throw error;
    }
  }

  async findByEmail(email: Email): Promise<User | null> {
    try {
      const userData = await this.prisma.user.findUnique({
        where: { email: email.getValue() }
      });

      if (!userData) {
        return null;
      }

      return UserMapper.toDomain(userData);
    } catch (error) {
      reportError(error, {
        context: 'PrismaUserRepository.findByEmail',
        email: email.getValue()
      });
      throw error;
    }
  }

  async save(user: User): Promise<void> {
    try {
      const persistenceModel = UserMapper.toPersistence(user);

      await this.prisma.user.upsert({
        where: { id: persistenceModel.id },
        update: persistenceModel,
        create: persistenceModel
      });
    } catch (error) {
      reportError(error, {
        context: 'PrismaUserRepository.save',
        userId: user.id
      });
      throw error;
    }
  }

  async delete(id: string): Promise<void> {
    try {
      await this.prisma.user.delete({
        where: { id }
      });
    } catch (error) {
      reportError(error, {
        context: 'PrismaUserRepository.delete',
        id
      });
      throw error;
    }
  }

  async findAll(): Promise<User[]> {
    try {
      const usersData = await this.prisma.user.findMany();
      return usersData.map(userData => UserMapper.toDomain(userData));
    } catch (error) {
      reportError(error, {
        context: 'PrismaUserRepository.findAll'
      });
      throw error;
    }
  }
}
```

**Mapper (Transforms between Domain and Persistence)**:

```typescript
// infrastructure/mappers/UserMapper.ts
import { User } from '../../domain/entities/User';
import { Email } from '../../domain/value-objects/Email';

interface PrismaUser {
  id: string;
  email: string;
  name: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export class UserMapper {
  static toDomain(raw: PrismaUser): User {
    const email = Email.create(raw.email);

    // Reconstruct entity using factory or constructor
    return User.create(email, raw.name);
  }

  static toPersistence(user: User): PrismaUser {
    return {
      id: user.id,
      email: user.email.getValue(),
      name: user.name,
      isActive: user.isActive,
      createdAt: new Date(),
      updatedAt: new Date()
    };
  }
}
```

**Repository Port/Adapter Principles**:
- Port (interface) lives in domain layer
- Adapter (implementation) lives in infrastructure layer
- Domain never depends on infrastructure
- Mapper transforms between domain and persistence models
- Use upsert pattern for save() to handle both create/update
- Repository works with domain entities, not DTOs or database models
- Capture all errors to monitoring

### 4. Error Handling & Telemetry

**Generic Error Reporting**:

```typescript
// core/monitoring.ts
import { trace, context, SpanStatusCode } from '@opentelemetry/api';

export function reportError(error: unknown, metadata?: Record<string, unknown>): void {
  // Get current span for telemetry
  const span = trace.getActiveSpan();

  if (span) {
    span.recordException(error as Error);
    span.setStatus({ code: SpanStatusCode.ERROR });

    // Add metadata as span attributes
    if (metadata) {
      Object.entries(metadata).forEach(([key, value]) => {
        span.setAttribute(key, JSON.stringify(value));
      });
    }
  }

  // Log to monitoring service (Sentry, DataDog, etc.)
  // This is configured in your monitoring setup
  console.error('Error reported:', {
    error,
    metadata,
    timestamp: new Date().toISOString()
  });
}
```

**Use in try-catch blocks**:

```typescript
import { reportError } from '../core/monitoring';

try {
  // Operation
} catch (error) {
  reportError(error, {
    context: 'ServiceName.methodName',
    userId,
    operation: 'description'
  });
  throw error; // Re-throw after reporting
}
```

**Custom Exception Classes**:

```typescript
// core/exceptions/DomainException.ts
export class DomainException extends Error {
  public readonly statusCode = 400;

  constructor(message: string) {
    super(message);
    this.name = 'DomainException';
    Error.captureStackTrace(this, this.constructor);
  }
}

// core/exceptions/NotFoundException.ts
export class NotFoundException extends Error {
  public readonly statusCode = 404;

  constructor(message: string) {
    super(message);
    this.name = 'NotFoundException';
    Error.captureStackTrace(this, this.constructor);
  }
}

// core/exceptions/ValidationException.ts
export class ValidationException extends Error {
  public readonly statusCode = 400;

  constructor(message: string) {
    super(message);
    this.name = 'ValidationException';
    Error.captureStackTrace(this, this.constructor);
  }
}

// core/exceptions/UnauthorizedException.ts
export class UnauthorizedException extends Error {
  public readonly statusCode = 401;

  constructor(message: string = 'Unauthorized') {
    super(message);
    this.name = 'UnauthorizedException';
    Error.captureStackTrace(this, this.constructor);
  }
}
```

**Telemetry Integration**:

```typescript
import { trace, context } from '@opentelemetry/api';

export class RegisterUserUseCase {
  async execute(dto: RegisterUserDTO): Promise<User> {
    const tracer = trace.getTracer('user-service');

    return tracer.startActiveSpan('RegisterUser', async (span) => {
      try {
        span.setAttributes({
          'user.email': dto.email,
          'operation': 'user.registration'
        });

        const email = Email.create(dto.email);
        await this.userRegistrationDomainService.ensureEmailIsUnique(email);
        const user = User.create(email, dto.name);
        await this.userRepository.save(user);

        span.setStatus({ code: SpanStatusCode.OK });
        return user;
      } catch (error) {
        reportError(error, {
          context: 'RegisterUserUseCase',
          email: dto.email
        });
        throw error;
      } finally {
        span.end();
      }
    });
  }
}
```

**Error Handling Principles**:
- Always report errors with context using `reportError()`
- Use custom exception classes with appropriate status codes
- Integrate OpenTelemetry spans for distributed tracing
- Add relevant metadata/attributes to spans
- Re-throw errors after reporting (don't swallow them)
- Log at appropriate levels (error, warn, info, debug)

### 5. Route Definition

```typescript
import express from 'express';
import { UserController } from '../controllers/UserController';
import { authenticate } from '../middleware/auth';

const router = express.Router();
const userController = new UserController();

router.get('/users/:id', authenticate, (req, res) =>
  userController.getUser(req, res)
);

router.post('/users', authenticate, (req, res) =>
  userController.createUser(req, res)
);

export default router;
```

## Testing Authenticated Routes

Use the provided authentication test script:

```bash
node scripts/test-auth-route.js http://localhost:3002/api/endpoint
```

This script handles:
- Getting refresh token from authentication provider
- Signing token with JWT secret
- Creating cookie header
- Making authenticated request

See [Testing Resources](./resources/testing-auth-routes.md) for details.

## Resources

For detailed information on specific topics:

- [Controller Patterns](./resources/backend-controllers.md) - Detailed controller examples
- [Service Layer](./resources/backend-services.md) - Service patterns and orchestration
- [Repository Patterns](./resources/backend-repositories.md) - Database access patterns
- [Error Handling](./resources/backend-error-handling.md) - Error handling and monitoring
- [Testing Auth Routes](./resources/testing-auth-routes.md) - Authentication testing guide
- [Middleware Patterns](./resources/backend-middleware.md) - Custom middleware creation
- [API Validation](./resources/backend-validation.md) - Request validation patterns

## Common Mistakes to Avoid

### Architecture Violations
1. ❌ **Domain depending on infrastructure** - Domain should never import from infrastructure
2. ❌ **Business logic in use cases** - Use cases orchestrate, entities contain logic
3. ❌ **Anemic domain models** - Entities should have behavior, not just getters/setters
4. ❌ **Database queries in controllers** - Controllers should only call use cases
5. ❌ **Exposing entities in API responses** - Use DTOs to decouple API from domain

### Domain Layer Violations
6. ❌ **Mutable value objects** - Value objects must be immutable
7. ❌ **Public setters on entities** - Use meaningful business methods instead
8. ❌ **Large aggregates** - Keep aggregates focused on consistency boundaries
9. ❌ **Business rules in domain services** - Prefer entity methods when possible
10. ❌ **Missing invariant enforcement** - Always validate state in entities

### Infrastructure Violations
11. ❌ **Not using mappers** - Repository should map between domain and persistence
12. ❌ **Ports in infrastructure layer** - Interfaces belong in domain layer
13. ❌ **Framework dependencies in domain** - Keep domain pure TypeScript
14. ❌ **Not reporting errors with context** - Always use `reportError()` with metadata
15. ❌ **Missing telemetry spans** - Add spans for observability

### Validation Violations
16. ❌ **Skipping request validation** - Always validate with Zod schemas
17. ❌ **Not using factory methods** - Validate in factory, keep constructors private
18. ❌ **Validation in use cases** - Validation belongs in domain (entities/value objects)

## Checklist for New Features

### Domain Layer
- [ ] Entities defined with private constructors and factory methods
- [ ] Value objects are immutable and self-validating
- [ ] Aggregates enforce consistency boundaries
- [ ] Domain events raised for significant state changes
- [ ] Domain services for multi-entity logic
- [ ] Repository ports (interfaces) defined in domain

### Application Layer
- [ ] Use cases orchestrate without business logic
- [ ] Input DTOs defined with Zod schemas
- [ ] Domain events dispatched and processed
- [ ] Transactions coordinated at use case level
- [ ] Telemetry spans added for observability

### Infrastructure Layer
- [ ] Controllers use Zod for validation
- [ ] Response DTOs transform domain to API contract
- [ ] Repository adapters implement domain ports
- [ ] Mappers convert between domain and persistence
- [ ] Error reporting with `reportError()` and context
- [ ] Route defined with proper HTTP method
- [ ] Authentication/authorization middleware applied

### Cross-Cutting
- [ ] Tests written (unit for domain, integration for use cases)
- [ ] No dependency from domain to infrastructure
- [ ] Ubiquitous language used consistently
- [ ] OpenTelemetry instrumentation added
- [ ] API documentation updated

## When to Simplify

DDD and Clean Architecture add complexity. Simplify when appropriate:

- **Simple CRUD operations** - May not need rich domain model
- **Data-centric features** - Transaction scripts can be acceptable
- **Reporting/queries** - CQRS read models can bypass domain layer
- **Internal tools** - May not need full separation

**However**, always maintain:
- Clear separation of concerns
- Dependency inversion (depend on abstractions)
- Input validation with Zod
- Error reporting and telemetry
- Consistent naming and structure

## Layer Dependencies

```mermaid
graph TD
    A[Infrastructure Layer] -->|depends on| B[Application Layer]
    B -->|depends on| C[Domain Layer]
    C -->|no dependencies| D[Pure TypeScript]

    style C fill:#f9f,stroke:#333,stroke-width:4px
    style D fill:#9f9,stroke:#333
```

**Key Rule**: Dependencies always point inward. Domain never depends on outer layers.
