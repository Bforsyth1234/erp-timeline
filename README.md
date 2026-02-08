# Work Order Schedule Timeline

An Angular 17+ interactive timeline component for manufacturing ERP work order scheduling. This application allows users to visualize, create, and edit work orders across multiple work centers.

## Features

- **Timeline Grid**: Displays work orders across multiple work centers with a horizontally scrollable timeline
- **Zoom Levels**: Switch between Hour, Day, Week, and Month views
- **Create Work Orders**: Click on the timeline to create new work orders with pre-filled dates
- **Edit Work Orders**: Three-dot menu on each work order bar with Edit/Delete options
- **Status Indicators**: Visual status badges (Open, In Progress, Complete, Blocked)
- **Overlap Detection**: Prevents scheduling conflicts on the same work center
- **Current Period Indicator**: Visual indicator showing the current month/week/day

## Tech Stack

- **Angular 17+** with standalone components
- **TypeScript** with strict mode
- **SCSS** for styling
- **ng-select** for dropdown components
- **@ng-bootstrap/ng-bootstrap** for datepicker

## Quick Start

### Prerequisites

- Node.js 18+ and npm
- Angular CLI 17+

### Installation

```bash
# Clone the repository
git clone <repository-url>
cd work-order-timeline

# Install dependencies
npm install

# Start the development server
npm start
```

The application will be available at `http://localhost:4200`

### Build for Production

```bash
npm run build
```

The production build will be in the `dist/work-order-timeline` folder.

## Project Structure

```
src/app/
├── components/
│   ├── timeline/              # Main timeline grid component
│   └── work-order-panel/      # Create/Edit slide-out panel
├── models/
│   ├── work-center.model.ts   # Work center TypeScript interfaces
│   └── work-order.model.ts    # Work order interfaces and status types
├── services/
│   ├── work-center.service.ts # Work center data management
│   ├── work-order.service.ts  # CRUD operations with validation
│   └── timeline.service.ts    # Timeline state and date calculations
├── data/
│   └── sample-data.ts         # Sample work centers and work orders
└── utils/
    ├── date.utils.ts          # Date calculation helpers
    └── overlap.utils.ts       # Overlap detection logic
```

## Architecture Decisions

### Standalone Components
Used Angular 17's standalone components for better tree-shaking and simpler imports.

### Signals for State
Angular signals are used for reactive state management in services and components, providing fine-grained reactivity.

### Service-based Data Management
All data operations go through services (`WorkOrderService`, `WorkCenterService`) which handle validation and state updates.

### Date Positioning Strategy
Work order bars are positioned using percentage-based calculations relative to the visible timeline range. This ensures accurate positioning regardless of zoom level.

```typescript
// Calculate bar position as percentage
function calculateBarPosition(orderStart, orderEnd, timelineStart, timelineEnd) {
  const totalRange = timelineEnd - timelineStart;
  const startOffset = orderStart - timelineStart;
  const duration = orderEnd - orderStart;

  return {
    left: (startOffset / totalRange) * 100,
    width: (duration / totalRange) * 100
  };
}
```

### Overlap Detection
Before creating or updating a work order, the system checks for date overlaps with existing orders on the same work center.

## Sample Data

The application comes with pre-loaded sample data:

**Work Centers:**
- Genesis Hardware
- Rodriques Electrics
- Konsulting Inc
- McMarrow Distribution
- Spartan Manufacturing
- Assembly Station Alpha

**Work Orders:** 9 sample work orders demonstrating all 4 status types.

## Key Interactions

| Action | Result |
|--------|--------|
| Click empty timeline area | Opens Create panel with pre-filled start date |
| Hover on work order bar | Shows three-dot actions menu |
| Click three-dot menu | Opens dropdown with Edit/Delete options |
| Click Edit | Opens Edit panel with pre-populated data |
| Click Delete | Removes the work order |
| Change Timescale dropdown | Updates zoom level |
| Horizontal scroll | Scrolls timeline (left panel stays fixed) |

## Design System

### Colors

**Status Badges:**
- Open: Green background (#D1FAE5)
- In Progress: Purple background (#E8E8FF)
- Complete: Green background (#D1FAE5)
- Blocked: Yellow background (#FEF3C7)

**Primary Blue:** #5B5FC7

### Typography

- Font: Circular Std
- Title: 24px bold
- Body: 14px regular
- Badge: 11px medium

## Libraries Used

| Library | Purpose |
|---------|---------|
| @ng-select/ng-select | Custom dropdown/select components |
| @ng-bootstrap/ng-bootstrap | Datepicker component |
| @popperjs/core | Positioning for dropdowns |

## Future Improvements

- [ ] localStorage persistence for work orders
- [ ] Infinite horizontal scroll (load more dates on scroll)
- [ ] "Today" button to quickly center on current date
- [ ] Drag and drop to resize/move work orders
- [ ] Tooltip on bar hover showing full details
- [ ] Keyboard navigation (Escape to close panel)
- [ ] Unit tests with Jest
- [ ] E2E tests with Playwright

## License

MIT

---

Built for Naologic by Brooks Forsyth with Claude AI assistance.
