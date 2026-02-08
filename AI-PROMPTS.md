# AI Prompts Documentation

This document captures the AI-assisted development process for the Work Order Schedule Timeline application.

## Development Approach

The application was built with Claude AI (Anthropic) assistance using a structured SPEC-Driven Workflow:

1. **Planning Phase**: Analyzed requirements and created implementation plan
2. **Execution Phase**: Implemented features following the plan with continuous validation

---

## Key Prompts & Decisions

### 1. Initial Planning

**Prompt**: "Create an implementation plan for Work Order Schedule Timeline Angular app based on the FE Take-Home Challenge requirements"

**AI Response**: Created a comprehensive plan with:
- 9 Success Criteria (SC-1 through SC-9)
- Component architecture
- Service design
- Date calculation strategy
- Color palette extracted from PDF

### 2. Design Extraction

**Prompt**: "Extract design specifications from the FE Take-Home Challenge PDF"

**AI Response**: Analyzed the PDF and extracted:
- Status badge colors (Open=green, In Progress=purple, Complete=green, Blocked=yellow)
- Layout dimensions (panel width=480px, left column=280px, row height=56px)
- Typography (Circular Std font)
- Component styles (buttons, inputs, badges)

### 3. Date Positioning Strategy

**Prompt**: "Strategy for date-to-pixel position calculations in timeline"

**Decision**: Use percentage-based positioning relative to visible timeline range:

```typescript
function calculateBarPosition(orderStart, orderEnd, timelineStart, timelineEnd) {
  const totalRange = timelineEnd.getTime() - timelineStart.getTime();
  const startOffset = orderStart.getTime() - timelineStart.getTime();
  const duration = orderEnd.getTime() - orderStart.getTime();

  return {
    left: (startOffset / totalRange) * 100,
    width: (duration / totalRange) * 100
  };
}
```

**Rationale**: Percentages automatically adapt to container width and zoom level changes.

### 4. State Management

**Prompt**: "Best approach for state management in Angular 17"

**Decision**: Use Angular Signals for reactive state:

```typescript
private workOrdersSignal = signal<WorkOrderDocument[]>([...SAMPLE_WORK_ORDERS]);
readonly workOrders = computed(() => this.workOrdersSignal());
```

**Rationale**:
- Native Angular 17 feature
- Fine-grained reactivity
- Better performance than RxJS for simple state
- Tree-shakeable

### 5. Overlap Detection

**Prompt**: "How to detect overlapping work orders on the same work center"

**Decision**: Check if date ranges overlap:

```typescript
function datesOverlap(start1, end1, start2, end2): boolean {
  const s1 = new Date(start1).getTime();
  const e1 = new Date(end1).getTime();
  const s2 = new Date(start2).getTime();
  const e2 = new Date(end2).getTime();

  // Two ranges overlap if one starts before the other ends
  return s1 <= e2 && s2 <= e1;
}
```

### 6. Component Architecture

**Prompt**: "Logical component breakdown for timeline application"

**Decision**:
- `TimelineComponent` - Main container with layout
- `WorkOrderPanelComponent` - Slide-out form for create/edit
- Services for data (WorkOrderService, WorkCenterService, TimelineService)
- Utils for calculations (date.utils.ts, overlap.utils.ts)

**Rationale**: Separation of concerns, single responsibility principle.

---

## Technical Decisions

### Why Standalone Components?
- Angular 17 recommended approach
- Better tree-shaking
- Simpler imports without NgModule

### Why ng-select instead of native select?
- Required by the test specifications
- Better styling control
- Custom templates for status badges

### Why ngb-datepicker instead of native date input?
- Required by the test specifications
- Consistent cross-browser behavior
- Custom formatting (MM.DD.YYYY)

### Why Signals over RxJS?
- Simpler mental model for local state
- Native Angular 17 feature
- Automatic dependency tracking
- No subscription management needed

---

## Challenges & Solutions

### Challenge 1: ng-bootstrap Datepicker Integration
**Problem**: Complex integration with Reactive Forms
**Solution**: Used ngbDatepicker directive with separate ngModel binding and manual form sync

### Challenge 2: Component Style Budget
**Problem**: Angular's default component style budget (4kb) was too small
**Solution**: Increased budget to 20kb in angular.json

### Challenge 3: Header/Grid Scroll Sync
**Problem**: Fixed left panel while scrolling timeline horizontally
**Solution**: CSS flex layout with overflow-x on grid, sync scroll events between header and grid

---

## Code Quality Practices

1. **TypeScript Strict Mode**: All interfaces properly typed
2. **Single Responsibility**: Each service/component has one job
3. **Immutable Updates**: Using signal.update() with spread operators
4. **Computed Values**: Derived state with computed() signals
5. **Code Comments**: Added JSDoc comments for complex logic

---

## Time Allocation

| Phase | Estimated | Notes |
|-------|-----------|-------|
| Planning | 30 min | Requirements analysis, plan creation |
| Setup | 15 min | Angular project, dependencies |
| Models/Services | 30 min | Interfaces, sample data, services |
| Timeline Component | 60 min | Layout, grid, scrolling |
| Panel Component | 45 min | Form, validation, datepicker |
| Styling | 30 min | SCSS, design polish |
| Documentation | 15 min | README, comments |

---

## AI Tools Used

- **Claude AI (Anthropic)**: Primary development assistant
- **Claude Code CLI**: Code generation and file management

---

*This document was created as part of the Naologic FE Take-Home Challenge to demonstrate the AI-assisted development process.*
