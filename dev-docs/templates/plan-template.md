# [Feature Name]

**Created**: [Date]
**Status**: Planning | In Progress | Complete
**Owner**: [Your Name]

## Executive Summary

[2-3 paragraphs summarizing what this feature is, why we're building it, and what success looks like]

## Background & Context

### Current State
[Describe the current situation and pain points]

### Desired State
[Describe what we want to achieve]

### Business Value
[Why this matters - user impact, business metrics, technical debt reduction, etc.]

## Requirements

### Functional Requirements
- [ ] FR1: [Specific functional requirement]
- [ ] FR2: [Specific functional requirement]
- [ ] FR3: [Specific functional requirement]

### Non-Functional Requirements
- [ ] NFR1: Performance - [Specific performance target]
- [ ] NFR2: Security - [Specific security requirement]
- [ ] NFR3: Scalability - [Specific scalability requirement]
- [ ] NFR4: Accessibility - [Specific a11y requirement]

### Out of Scope
- [Thing we're explicitly NOT doing]
- [Another thing out of scope]

## Architecture

### High-Level Approach
[Describe the overall architectural approach]

### System Components

#### Backend
- **Controllers**: [What controllers and their responsibilities]
- **Services**: [What services and their responsibilities]
- **Repositories**: [What repositories and their responsibilities]
- **Models**: [What data models]

#### Frontend
- **Pages**: [What new pages or routes]
- **Components**: [What new reusable components]
- **State Management**: [How state is managed]
- **API Integration**: [How frontend calls backend]

### Data Model

```typescript
// Key interfaces/types
interface FeatureData {
  // ...
}
```

### API Endpoints

| Method | Endpoint | Description | Request | Response |
|--------|----------|-------------|---------|----------|
| GET | /api/resource | List resources | Query params | Array of resources |
| GET | /api/resource/:id | Get one resource | Path param | Single resource |
| POST | /api/resource | Create resource | Body: CreateDTO | Created resource |
| PUT | /api/resource/:id | Update resource | Body: UpdateDTO | Updated resource |
| DELETE | /api/resource/:id | Delete resource | Path param | 204 No Content |

## Implementation Phases

### Phase 1: Foundation

**Goal**: Set up database schema, models, and basic infrastructure

**Estimated Time**: [X hours/days]

**Tasks**:
- [ ] 1.1: Design and create database schema
- [ ] 1.2: Create Prisma models
- [ ] 1.3: Run migrations
- [ ] 1.4: Create repository layer
- [ ] 1.5: Set up basic error handling

**Files to Create**:
- `prisma/schema.prisma` - Database schema updates
- `src/repositories/FeatureRepository.ts` - Data access layer

**Files to Modify**:
- `prisma/migrations/` - New migration files

**Success Criteria**:
- Database schema created and migrated
- Repository layer can perform basic CRUD operations
- No TypeScript errors

### Phase 2: Backend Implementation

**Goal**: Implement business logic and API endpoints

**Estimated Time**: [X hours/days]

**Tasks**:
- [ ] 2.1: Create service layer with business logic
- [ ] 2.2: Implement validation logic
- [ ] 2.3: Create controller layer
- [ ] 2.4: Define API routes
- [ ] 2.5: Add authentication/authorization
- [ ] 2.6: Implement error handling
- [ ] 2.7: Add logging

**Files to Create**:
- `src/services/FeatureService.ts` - Business logic
- `src/controllers/FeatureController.ts` - HTTP handling
- `src/routes/feature.routes.ts` - Route definitions
- `src/dto/feature.dto.ts` - Data transfer objects
- `src/validators/feature.validator.ts` - Input validation

**Files to Modify**:
- `src/routes/index.ts` - Register new routes
- `src/app.ts` - Add middleware if needed

**Success Criteria**:
- All API endpoints work as expected
- Proper error handling in place
- Authentication/authorization working
- No TypeScript errors
- Sentry error tracking configured

### Phase 3: Frontend Implementation

**Goal**: Build UI components and integrate with backend

**Estimated Time**: [X hours/days]

**Tasks**:
- [ ] 3.1: Create API client functions
- [ ] 3.2: Create TanStack Query hooks
- [ ] 3.3: Build list/grid component
- [ ] 3.4: Build detail component
- [ ] 3.5: Build create/edit form component
- [ ] 3.6: Add routes
- [ ] 3.7: Implement loading states
- [ ] 3.8: Implement error handling
- [ ] 3.9: Add success/error toasts

**Files to Create**:
- `src/api/feature.api.ts` - API client
- `src/hooks/useFeatureQuery.ts` - TanStack Query hooks
- `src/features/feature/FeatureList.tsx` - List component
- `src/features/feature/FeatureDetail.tsx` - Detail component
- `src/features/feature/FeatureForm.tsx` - Form component
- `src/routes/feature/` - Route files

**Files to Modify**:
- `src/routes/__root.tsx` - Add navigation links

**Success Criteria**:
- All components render without errors
- CRUD operations work end-to-end
- Loading/error states handled properly
- Responsive design works on mobile
- No TypeScript errors

### Phase 4: Testing

**Goal**: Comprehensive test coverage

**Estimated Time**: [X hours/days]

**Tasks**:
- [ ] 4.1: Write service unit tests
- [ ] 4.2: Write repository unit tests
- [ ] 4.3: Write controller integration tests
- [ ] 4.4: Write API end-to-end tests
- [ ] 4.5: Write component unit tests
- [ ] 4.6: Write feature integration tests

**Files to Create**:
- `src/services/FeatureService.test.ts` - Service tests
- `src/repositories/FeatureRepository.test.ts` - Repository tests
- `src/controllers/FeatureController.test.ts` - Controller tests
- `src/api/feature.api.test.ts` - API E2E tests
- `src/features/feature/FeatureList.test.tsx` - Component tests

**Success Criteria**:
- > 80% code coverage
- All critical paths tested
- Edge cases covered
- Tests run and pass in CI/CD

### Phase 5: Polish & Documentation

**Goal**: Refinements, documentation, and preparation for release

**Estimated Time**: [X hours/days]

**Tasks**:
- [ ] 5.1: Add loading skeletons
- [ ] 5.2: Optimize performance
- [ ] 5.3: Add analytics tracking
- [ ] 5.4: Update API documentation
- [ ] 5.5: Write user guide
- [ ] 5.6: Create demo video/screenshots

**Files to Create/Update**:
- `docs/api/feature.md` - API documentation
- `docs/guides/feature-guide.md` - User guide

**Success Criteria**:
- Polish and UX refinements complete
- Documentation up to date
- Analytics tracking in place
- Ready for QA testing

## Testing Strategy

### Unit Tests
- Service layer business logic
- Repository layer data access
- Utility functions
- Custom hooks

### Integration Tests
- Controller → Service → Repository flow
- Component integration with hooks
- Form validation and submission

### End-to-End Tests
- Complete user workflows
- API endpoint responses
- Error scenarios

### Manual Testing Checklist
- [ ] Create new resource via UI
- [ ] Read/view resource details
- [ ] Update existing resource
- [ ] Delete resource
- [ ] Test error scenarios (network errors, validation errors)
- [ ] Test loading states
- [ ] Test on mobile devices
- [ ] Test with screen reader
- [ ] Test keyboard navigation

## Security Considerations

- [ ] Input validation on all user inputs
- [ ] SQL injection prevention (using Prisma)
- [ ] XSS prevention (proper escaping)
- [ ] CSRF protection (if needed)
- [ ] Authentication required on all endpoints
- [ ] Authorization checks (user can only access their data)
- [ ] Rate limiting (if needed)
- [ ] Sensitive data encryption (if applicable)

## Performance Considerations

- [ ] Database queries optimized (proper indexes)
- [ ] N+1 query problems avoided
- [ ] Large lists use pagination
- [ ] Frontend uses virtual scrolling if needed
- [ ] Images optimized and lazy loaded
- [ ] API responses cached appropriately
- [ ] Bundle size impact measured

## Rollout Plan

### Pre-Deployment Checklist
- [ ] All tests passing
- [ ] Code reviewed and approved
- [ ] Database migrations tested
- [ ] Environment variables configured
- [ ] Feature flags set up (if using)
- [ ] Monitoring/alerts configured

### Deployment Steps
1. Run database migrations
2. Deploy backend changes
3. Deploy frontend changes
4. Verify endpoints in production
5. Enable feature flag (if using)

### Rollback Plan
- Disable feature flag
- Revert frontend deployment
- Revert backend deployment
- Roll back migrations if needed

## Success Criteria

### Must Have (MVP)
- [ ] Users can create new resources
- [ ] Users can view resource list
- [ ] Users can view resource details
- [ ] Users can edit resources
- [ ] Users can delete resources
- [ ] Proper error handling throughout
- [ ] Loading states for all async operations

### Nice to Have (Future)
- [ ] Bulk operations
- [ ] Advanced filtering
- [ ] Export functionality
- [ ] Import functionality

### Metrics
- Page load time: < 2 seconds
- API response time: < 500ms (p95)
- Error rate: < 1%
- Test coverage: > 80%

## Risks & Mitigation

### Risk 1: [Risk Description]
**Impact**: High | Medium | Low
**Probability**: High | Medium | Low
**Mitigation**: [How we'll address this risk]

### Risk 2: Database Migration Issues
**Impact**: High
**Probability**: Medium
**Mitigation**:
- Test migrations in staging first
- Have rollback script ready
- Schedule during low-traffic window
- Keep backup of production database

### Risk 3: [Risk Description]
**Impact**: High | Medium | Low
**Probability**: High | Medium | Low
**Mitigation**: [How we'll address this risk]

## Dependencies

### External Dependencies
- [ ] Dependency 1 must be completed first
- [ ] Dependency 2 must be available

### Team Dependencies
- [ ] Need design mockups from Design team
- [ ] Need API keys from DevOps team

## Timeline

| Phase | Estimated Time | Target Completion |
|-------|----------------|-------------------|
| Phase 1 | [X hours/days] | [Date] |
| Phase 2 | [X hours/days] | [Date] |
| Phase 3 | [X hours/days] | [Date] |
| Phase 4 | [X hours/days] | [Date] |
| Phase 5 | [X hours/days] | [Date] |
| **Total** | **[X hours/days]** | **[Date]** |

## Open Questions

- [ ] Q1: [Question that needs answering]
- [ ] Q2: [Another open question]

## References

- [Link to design mockups]
- [Link to requirements doc]
- [Link to related tickets]
- [Link to technical RFC]
