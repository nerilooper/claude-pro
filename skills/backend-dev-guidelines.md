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
7. **All errors** captured to monitoring (Sentry/etc)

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

Controllers extend BaseController and handle HTTP concerns only:

```typescript
import { BaseController } from '../core/BaseController';
import { UserService } from '../services/UserService';

export class UserController extends BaseController {
  constructor(private userService: UserService) {
    super();
  }

  async getUser(req: Request, res: Response) {
    try {
      const userId = req.params.id;
      const user = await this.userService.getUserById(userId);

      return this.ok(res, user);
    } catch (error) {
      return this.handleError(res, error);
    }
  }
}
```

**Controller Responsibilities**:
- Validate request parameters
- Call service methods
- Return appropriate HTTP responses
- Handle errors and return proper status codes

**Controllers should NOT**:
- Contain business logic
- Access database directly
- Perform complex calculations
- Make external API calls (delegate to services)

### 2. Application Services (Use Cases)

Application Services orchestrate domain objects and infrastructure. They contain NO business logic.

```typescript
import { User } from '../domain/entities/User';
import { Email } from '../domain/value-objects/Email';
import { IUserRepository } from '../domain/repositories/IUserRepository';
import { IEmailService } from '../domain/services/IEmailService';
import { UserRegistrationDomainService } from '../domain/services/UserRegistrationDomainService';
import Sentry from '@sentry/node';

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
      Sentry.captureException(error, {
        tags: { useCase: 'RegisterUserUseCase' },
        extra: { email: dto.email }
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
import Sentry from '@sentry/node';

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
      Sentry.captureException(error, {
        tags: { useCase: 'GetUserByIdUseCase' },
        extra: { userId }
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
import Sentry from '@sentry/node';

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
      Sentry.captureException(error, {
        tags: { useCase: 'UpdateUserEmailUseCase' },
        extra: { userId: dto.userId }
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
import Sentry from '@sentry/node';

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
      Sentry.captureException(error, {
        tags: { repository: 'PrismaUserRepository', method: 'findById' },
        extra: { id }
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
      Sentry.captureException(error, {
        tags: { repository: 'PrismaUserRepository', method: 'findByEmail' },
        extra: { email: email.getValue() }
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
      Sentry.captureException(error, {
        tags: { repository: 'PrismaUserRepository', method: 'save' },
        extra: { userId: user.id }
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
      Sentry.captureException(error, {
        tags: { repository: 'PrismaUserRepository', method: 'delete' },
        extra: { id }
      });
      throw error;
    }
  }

  async findAll(): Promise<User[]> {
    try {
      const usersData = await this.prisma.user.findMany();
      return usersData.map(userData => UserMapper.toDomain(userData));
    } catch (error) {
      Sentry.captureException(error, {
        tags: { repository: 'PrismaUserRepository', method: 'findAll' }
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

### 4. Error Handling

**Always capture errors to monitoring**:

```typescript
import Sentry from '@sentry/node';

try {
  // Operation
} catch (error) {
  Sentry.captureException(error, {
    tags: {
      service: 'ServiceName',
      method: 'methodName'
    },
    extra: {
      // Relevant context
      userId,
      operation: 'description'
    }
  });
  throw error; // Re-throw after capturing
}
```

**Use custom error classes**:

```typescript
export class NotFoundError extends Error {
  statusCode = 404;
  constructor(message: string) {
    super(message);
    this.name = 'NotFoundError';
  }
}

export class ValidationError extends Error {
  statusCode = 400;
  constructor(message: string) {
    super(message);
    this.name = 'ValidationError';
  }
}
```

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

1. ❌ Database queries in controllers
2. ❌ Business logic in repositories
3. ❌ Not capturing errors to monitoring
4. ❌ Accessing req/res in services
5. ❌ Mixing concerns across layers
6. ❌ Not using transactions for multi-step operations
7. ❌ Forgetting to validate input data

## Checklist for New Endpoints

- [ ] Router defined with proper HTTP method
- [ ] Controller extends BaseController
- [ ] Service contains business logic
- [ ] Repository handles database operations
- [ ] Errors captured to Sentry
- [ ] Request validation implemented
- [ ] Response DTOs defined
- [ ] Authentication/authorization middleware applied
- [ ] Tests written (unit + integration)
- [ ] API documentation updated

## When to Break the Rules

This pattern works for most cases, but there are exceptions:

- **Simple CRUD with no business logic**: Can combine controller + service
- **Read-only endpoints with simple queries**: Can skip service layer
- **Utility endpoints**: May not need full pattern

Always prefer consistency unless there's a compelling reason to deviate.
