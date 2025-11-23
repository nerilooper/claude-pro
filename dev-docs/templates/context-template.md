# [Feature Name] - Context

**Last Updated**: [Date and Time]

## Current Status

**Current Phase**: [Phase number and name]
**Current Task**: [Specific task being worked on]
**Progress**: [X]% complete

## Current State

- ✅ Phase 1: [Phase name] - Complete
- ✅ Phase 2: [Phase name] - Complete
- 🚧 Phase 3: [Phase name] - In Progress (Task 3.4)
- ⏳ Phase 4: [Phase name] - Not Started
- ⏳ Phase 5: [Phase name] - Not Started

## Key Files

### Backend

#### Models & Schema
- `prisma/schema.prisma` - [Brief description of models added]
- `src/models/Feature.ts` - [Description]

#### Repository Layer
- `src/repositories/FeatureRepository.ts` - [Description and current state]

#### Service Layer
- `src/services/FeatureService.ts` - [Description and current state]

#### Controller Layer
- `src/controllers/FeatureController.ts` - [Description and current state]

#### Routes
- `src/routes/feature.routes.ts` - [Description of routes]

#### DTOs & Validators
- `src/dto/feature.dto.ts` - [Description]
- `src/validators/feature.validator.ts` - [Description]

### Frontend

#### API Client
- `src/api/feature.api.ts` - [Description and current state]

#### Hooks
- `src/hooks/useFeatureQuery.ts` - [Description]
- `src/hooks/useFeatureMutation.ts` - [Description]

#### Components
- `src/features/feature/FeatureList.tsx` - [Description and current state]
- `src/features/feature/FeatureDetail.tsx` - [Description and current state]
- `src/features/feature/FeatureForm.tsx` - [Description and current state]

#### Routes
- `src/routes/feature/index.tsx` - [Description]
- `src/routes/feature/$featureId.tsx` - [Description]

### Tests
- `src/services/FeatureService.test.ts` - [Current test coverage]
- `src/controllers/FeatureController.test.ts` - [Current test coverage]

## Important Decisions

### [Decision 1: Decision Title]
**Date**: [Date]
**Context**: [What situation led to this decision]
**Decision**: [What was decided]
**Rationale**: [Why this approach was chosen]
**Alternatives Considered**:
- Option A: [Why not chosen]
- Option B: [Why not chosen]
**Impact**: [How this affects the implementation]

### [Decision 2: Decision Title]
**Date**: [Date]
**Context**: [What situation led to this decision]
**Decision**: [What was decided]
**Rationale**: [Why this approach was chosen]

## Current Implementation Details

### Architecture Pattern
[Describe the specific pattern being used]

Example:
- Controllers handle HTTP concerns only
- Services contain business logic
- Repositories abstract database operations
- Using DTOs for request/response validation

### Key Design Patterns

#### [Pattern Name]
[How and where it's being applied]

### State Management (Frontend)
[How state is being managed - TanStack Query, Jotai, Zustand, etc.]

### Authentication/Authorization
[How auth is implemented for this feature]

### Error Handling
[How errors are being handled and logged]

## Dependencies

### Completed Dependencies
- ✅ Auth system (merged to main)
- ✅ User management (merged to main)

### Pending Dependencies
- ⏳ Email service (in development)
- ⏳ Payment integration (planned)

### How Dependencies Affect This Feature
[Explain the relationship and impact]

## Known Issues

- [ ] Issue #1: [Description] - [Status/Plan to fix]
- [ ] Issue #2: [Description] - [Status/Plan to fix]
- [ ] TypeScript errors in [file]: [Brief description]

## Technical Debt

- [ ] Refactor [component/service] to improve [aspect]
- [ ] Add comprehensive error handling to [area]
- [ ] Improve test coverage in [area]

## Environment & Configuration

### Environment Variables
```bash
FEATURE_API_KEY=xxx
FEATURE_ENABLED=true
```

### Feature Flags
- `feature.enabled`: Currently `true` in dev, `false` in prod

## Recent Changes

### [Date] - [Change Summary]
- Changed [what]
- Added [what]
- Fixed [what]
**Reason**: [Why the change was made]

### [Date] - [Change Summary]
- [Details]

## Next Steps

### Immediate (Current Session)
1. [Next task to complete]
2. [Following task]
3. [Task after that]

### Short Term (Next 1-2 Days)
1. [Upcoming task]
2. [Upcoming task]

### Medium Term (This Week)
1. [Upcoming milestone]
2. [Upcoming milestone]

## Testing Notes

### Manual Testing Performed
- ✅ Tested create flow - working
- ✅ Tested read flow - working
- 🚧 Update flow - partial, need to test edge cases
- ⏳ Delete flow - not yet tested

### Edge Cases to Test
- [ ] Empty state handling
- [ ] Error state handling
- [ ] Large dataset performance
- [ ] Concurrent operations
- [ ] Network failure scenarios

## Performance Notes

### Current Performance
- API endpoint response time: [Xms]
- Page load time: [Xs]

### Optimization Opportunities
- [ ] Add database indexes for [query]
- [ ] Implement caching for [data]
- [ ] Optimize [specific operation]

## Related Documentation

### Internal
- [Link to API docs](../docs/api/feature.md)
- [Link to architecture diagram](../docs/architecture/feature-flow.png)
- [Link to database schema](../docs/database/schema.md)

### External
- [Link to library documentation]
- [Link to relevant article/blog post]
- [Link to design mockups]

## Meeting Notes / Communication

### [Date] - Meeting with [Person/Team]
**Topic**: [What was discussed]
**Decisions**: [What was decided]
**Action Items**:
- [ ] [Action for you]
- [ ] [Action for someone else]

## Questions / Blockers

### Open Questions
- ❓ [Question that needs answering]
- ❓ [Another question]

### Current Blockers
- 🚫 [What's blocking progress]
- 🚫 [Another blocker]

## Context for Next Session

### Where We Left Off
[Detailed description of what was being worked on when the session ended]

### What to Remember
- [Important context point 1]
- [Important context point 2]

### Files Currently Being Edited
- [File path] - [What's being changed and why]
- [File path] - [What's being changed and why]

---

**Note**: Update this file frequently, especially before compacting conversations!
