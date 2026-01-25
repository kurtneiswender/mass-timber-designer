# Mass Timber Parametric Building Designer

## Project Vision

An interactive web application that allows architects to parametrically design and visualize mass timber buildings in real-time. The tool enables rapid exploration of structural grid layouts, floor configurations, and facade systems with immediate 3D feedback—bridging conceptual design thinking with dimensional reality.

**Target User**: Practicing architects in early design phases who need to quickly test massing, structural grids, and facade composition while maintaining real-world dimensional coordination.

## Minimum Viable Product (MVP) Scope

### Core Features
1. **Parametric Column Grid**
   - User-defined grid spacing (X and Y directions)
   - Typical mass timber spans: 16'-24' (4.8-7.3m)
   - Visual representation of glulam or CLT columns
   - Grid dimensioning display

2. **Floor Plate Generation**
   - Number of floors (1-12 typical for mass timber)
   - Floor-to-floor height control (10'-14' typical)
   - CLT floor panel visualization
   - Panel span direction indication

3. **Wall Panel System**
   - Exterior wall placement on grid
   - CLT wall panel representation
   - Panel height = floor-to-floor dimension
   - Panel width coordination with structural grid

4. **Window Placement**
   - Interactive facade editing (click to add/remove windows)
   - Window dimension constraints (typical: 3'-6' wide, 4'-8' tall)
   - Coordination with wall panel layout
   - Multiple window configurations per facade

5. **Real-Time 3D Visualization**
   - Orbit/pan/zoom camera controls
   - Clear material differentiation (wood tone palette)
   - Dimensional overlay toggle
   - Section cut view (stretch goal)

### Success Criteria
- Loads and renders in under 2 seconds
- Smooth interaction on typical hardware (60fps rotation)
- Parameters update visualization in real-time (<100ms)
- Generates dimensionally accurate geometry
- Export capability (screenshot minimum, 3D model stretch goal)

## Technical Architecture

### Stack Decision
**Primary**: React + TypeScript + Three.js (web-native, no build complexity)  
**Why**: Immediate deployment, maximum portability, leverages existing web app experience

### Technology Choices

#### Frontend Framework
- **React 18+** with TypeScript
- Component architecture separates UI controls from 3D visualization
- Functional components with hooks for state management
- No complex state management library needed for MVP

#### 3D Rendering
- **Three.js** (r160+) for WebGL rendering
- **@react-three/fiber** - React renderer for Three.js (optional but recommended)
- **@react-three/drei** - useful helpers for cameras, controls, HTML overlays

#### Computational Geometry
- Pure TypeScript for MVP (avoid Python bridge complexity initially)
- Three.js Vector3/Matrix4 for 3D math
- Custom functions for architectural geometry (grid generation, panel layout)

#### Styling
- **Tailwind CSS** for UI controls
- Clean, professional interface that doesn't compete with 3D viewport

### File Structure
```
mass-timber-designer/
├── src/
│   ├── components/
│   │   ├── Scene3D.tsx           # Three.js scene container
│   │   ├── BuildingModel.tsx     # Main 3D building geometry
│   │   ├── ColumnGrid.tsx        # Column system component
│   │   ├── FloorPlates.tsx       # Floor structure component
│   │   ├── WallPanels.tsx        # Exterior wall system
│   │   ├── WindowSystem.tsx      # Window placement component
│   │   └── ControlPanel.tsx      # Parameter inputs UI
│   ├── utils/
│   │   ├── geometry.ts           # Geometric calculation helpers
│   │   ├── materials.ts          # Three.js material definitions
│   │   └── units.ts              # Unit conversion (imperial/metric)
│   ├── types/
│   │   └── building.ts           # TypeScript interfaces
│   ├── App.tsx
│   └── main.tsx
├── public/
├── claude.md                      # This file
└── package.json
```

## Architectural Domain Knowledge

### Mass Timber Construction Context

**Structural System Principles**:
- Glulam columns: Typical 6¾" × 12" to 10¾" × 18"
- CLT floor panels: 5-ply to 7-ply, 7" to 12" thick
- Typical bay spacing: 16', 20', 24' (controlled by CLT span capacity)
- Floor-to-floor height: 12' typical (allows 10' ceiling + 2' for structure/MEP)

**Dimensional Coordination**:
- Mass timber works in modular dimensions
- CLT panels manufactured in 8', 10', 12' widths typically
- Window openings must coordinate with panel layout
- Structural grid drives all downstream decisions

**Material Properties to Communicate**:
- Warm wood tone (#D4A574 for Douglas Fir, #C19A6B for Spruce)
- Visible grain direction (orthotropic material)
- Panel edge details (exposed laminations)

### Design Process Integration

This tool serves the **early conceptual design phase** where architects need to:
1. Test multiple massing options quickly
2. Understand structural implications of formal decisions
3. Coordinate building envelope with structure
4. Generate accurate basis for cost estimation
5. Communicate design intent to clients/engineers

**Not in scope for MVP**: Detailed connections, lateral system, MEP coordination, code compliance checking

## Development Workflow

### Phase 1: Foundation (Week 1-2)
- [ ] Project initialization with Vite + React + TypeScript
- [ ] Three.js scene setup with basic camera and lighting
- [ ] Simple parametric column grid (2D representation)
- [ ] UI controls for grid spacing parameters
- [ ] Basic orbit controls

**Validation**: Can adjust grid spacing and see columns update in real-time

### Phase 2: Building Massing (Week 2-3)
- [ ] Add floor height parameter
- [ ] Generate floor plates at each level
- [ ] Add number of floors control
- [ ] Implement proper 3D geometry for columns (rectangular prisms)
- [ ] Implement floor slabs with thickness
- [ ] Material definitions with wood appearance

**Validation**: Can create multi-story building with visible structure

### Phase 3: Enclosure System (Week 3-4)
- [ ] Wall panel generation on building perimeter
- [ ] Wall panel respects column grid layout
- [ ] Interactive window placement (click facade to add)
- [ ] Window removal capability
- [ ] Window size constraints and validation

**Validation**: Can design complete building envelope with custom window pattern

### Phase 4: Polish & Usability (Week 4-5)
- [ ] Dimension overlay system
- [ ] Material refinement (realistic wood textures/colors)
- [ ] UI/UX polish (clear labels, help text)
- [ ] Export screenshot functionality
- [ ] Performance optimization
- [ ] Responsive layout for different screen sizes

**Validation**: Tool feels professional and performs smoothly

### Phase 5: Documentation (Week 5-6)
- [ ] Inline help system
- [ ] Example presets (small office, mid-rise residential, etc.)
- [ ] README with architectural use cases
- [ ] Video demo for YouTube/portfolio

## Working with Claude Code

### Effective Iteration Patterns

**When starting a session**:
1. Reference this claude.md for project context
2. State which phase/feature you're working on
3. Specify constraints or architectural requirements

**Example prompts**:
- "Following the Phase 2 plan, help me implement floor plate generation that coordinates with the column grid spacing"
- "The window placement interaction feels awkward - let's iterate on making it more intuitive for architects who are used to clicking and dragging"
- "This material doesn't read as wood - let's reference actual CLT appearance and adjust the Three.js material properties"

**Iteration workflow**:
1. Implement feature with Claude Code
2. Test in browser with realistic architectural parameters
3. Identify what doesn't feel right or match real-world constraints
4. Refine with specific feedback about architectural expectations
5. Validate against success criteria

### Maintaining Domain Integrity

**You are the architecture expert**. Claude Code handles implementation, but you validate that:
- Dimensions are realistic and coordinated
- Materials behave/appear correctly
- Workflow matches design process thinking
- Output is professionally useful

**Red flags to catch**:
- Grid spacings that exceed material span capacity
- Proportions that look wrong (floor heights too tall/short)
- Window placement that ignores panel coordination
- Materials that don't represent actual wood appearance

### Code Quality Standards

- **Type safety**: All geometry functions have proper TypeScript interfaces
- **Units clarity**: Always explicit about imperial vs metric (include conversion)
- **Comments**: Architectural reasoning, not just code explanation
- **Performance**: Monitor Three.js draw calls, avoid recreating geometry unnecessarily
- **Modularity**: Each building component is self-contained and reusable

## Technical Constraints

### Performance Targets
- Maximum geometry updates: <100ms for parameter change
- Target frame rate: 60fps during camera movement
- Maximum building size: 12 floors, 10×10 column grid (reasonable for mass timber)
- Memory footprint: <200MB for typical model

### Browser Support
- Modern evergreen browsers (Chrome, Firefox, Safari, Edge)
- WebGL 2.0 required
- Target screen sizes: 1280×720 minimum

### Accessibility Considerations
- Keyboard controls for camera (not just mouse)
- Clear parameter labels and units
- High contrast UI elements
- Export capabilities for sharing/documentation

## Future Expansion Ideas
(Post-MVP, not in initial scope)

### Phase 6: Custom Floorplan Drawing & Smart Grid Fitting
**Priority: High** - Transforms from parametric grid to real architectural workflow

**Option A: In-App Drawing Tool**
- 2D sketch interface to draw building outline/footprint
- Click-to-draw polygon or rectangle shapes
- Snap to dimensions in imperial/metric
- Algorithm to fit optimal column grid within drawn shape
- Minimize cantilevers, maximize regular bays
- Show multiple grid options with structural efficiency scores

**Option B: CAD File Import**
- Accept .DWG/.DXF files with building outline polylines
- Parse 2D floor plan boundary
- Extract existing column locations if present
- Auto-generate mass timber grid proposal
- Highlight deviations from ideal mass timber dimensions

**Implementation Considerations:**
- Start with simple rectangles, then L-shapes, then arbitrary polygons
- Grid fitting algorithm: balance regular bays vs. building efficiency
- Visual feedback showing which grid solution is most structurally sound
- Consider bay span limits from CLT floor ply capacity

---

### Phase 7: Enhanced Window Control System
**Priority: High** - Windows are currently basic, need professional-grade control

**Features Needed:**
- **Individual Window Sizing**: Click window to adjust width/height with handles
- **Window Presets**: Common sizes (3'×4', 4'×6', 6'×8', storefront, curtain wall)
- **Rhythmic Placement**: "Every other bay", "centered", "left-aligned" patterns
- **Floor-to-Ceiling Heights**: Full-height glazing option
- **Grouped Operations**: Select multiple windows, adjust all simultaneously
- **Coordination Check**: Warning if window doesn't fit within wall panel module
- **Head Height Standardization**: Enforce consistent sill/head heights per floor

**Window-to-Panel Coordination:**
- CLT wall panels most efficient at 8' widths (up to 16' tall)
- Show panel joints in wall visualization
- Warn when window placement forces inefficient panel cuts
- Suggest window positions that align with 8' panel module

---

### Phase 8: Column Structural Verification
**Status:** Beams and floors have checks, columns need them

**Checks to Add:**
- **Axial Load Capacity**: Tributary area × floors × loading = compression check
- **Slenderness Check**: Already implemented per-floor, add cumulative building height check
- **Buckling Warnings**: For tall/slender columns suggest bracing or upsizing
- **Load Path Visualization**: Color-code columns by load intensity (light to heavy)
- **Foundation Implications**: Show column reaction forces for foundation sizing

---

### Phase 9: Material Quantity Takeoffs & Optimization
**Priority: Medium** - Critical for cost estimation and prefab coordination

**Quantity Calculations:**
- **Total Floor Area**: Gross square footage per floor and building total
- **Column Count & Volume**: List of all glulam columns with dimensions, board feet
- **Floor Panels**: Total CLT area by ply count, number of panels, square footage
- **Wall Panels**: Total CLT area by ply count, accounting for window openings
- **Beams**: Linear feet by size, total board feet
- **Window Area**: Total glazing square footage

**Panel Optimization Analysis:**
- CLT panels manufactured in standard sheets (typically 8'×20', 8'×24', 10'×40')
- Calculate **panel utilization percentage**
- Report **wasted square footage** where panels are cut but remainder unused
- Suggest dimensional tweaks to improve panel efficiency
- Example: "Adjusting bay spacing from 20'-3" to 20'-0" saves 12% in floor panel waste"

**Export Formats:**
- CSV material list for cost estimation
- Visual cut sheets showing panel layouts
- Prefab shop drawing coordination numbers

---

### Phase 10: Default View & UI Improvements
**Priority: Quick Win** - Better first impression

**Changes:**
- **Default State**: Start with 1 floor, walls turned OFF (shows structure clearly)
- **Camera Position**: Isometric view showing structure from favorable angle
- **Progressive Disclosure**: "Add walls" prompt after user explores grid
- **Tutorial Overlay** (optional): "Adjust bay spacing to see structure update"

---

### Phase 11: Export & Interoperability
**Priority: Medium** - Share designs with other tools

**Export Options:**
- **3D Model Export**: glTF/GLB for viewing in other 3D apps
- **DXF/DWG**: 2D plans and elevations for CAD import
- **IFC**: BIM export for Revit/ArchiCAD
- **PDF Report**: Dimensioned drawings + material takeoff
- **Screenshot with Annotations**: Dimension overlay + material summary

---

### Phase 12: Advanced Features (Future)
**Lower Priority** - Nice-to-have enhancements

1. **Code Compliance**: Egress checks, accessibility requirements, fire ratings
2. **Site Context**: Import site boundary, sun studies, zoning envelope
3. **Comparison Mode**: Side-by-side comparison of different schemes
4. **LLM Integration**: Natural language parameter input ("design a 4-story building with 20-foot bays")
5. **Prefab Sequencing**: Assembly order visualization, erection planning
6. **Carbon Calculation**: Embodied carbon savings vs. steel/concrete
7. **Cost Estimator**: Real-time cost based on regional material pricing
8. **Collaboration**: Share URL with parameters, multi-user editing

---

### Notes on Implementation Priority

**Next Session Focus (Suggested Order):**
1. Default view fix (1 floor, walls off) - **Quick win, better demo**
2. Total floor area calculation - **Easy, high value**
3. Material quantity takeoffs - **Professional credibility**
4. Column structural checks - **Complete the structural verification suite**
5. Window sizing controls - **High user demand**
6. Custom floorplan drawing/import - **Major feature, requires research**

**Decision Points:**
- **Drawing tool**: Start with simple in-app rectangle tool, validate workflow, then add DWG import
- **Window control**: Start with preset sizes + drag handles, defer rhythmic patterns
- **Panel optimization**: Start with utilization percentage, defer cut optimization suggestions

## Success Metrics

### Technical Success
- [ ] Runs in all target browsers without errors
- [ ] Maintains 60fps during interaction
- [ ] Parameters produce dimensionally accurate geometry
- [ ] No visual glitches or rendering artifacts

### User Experience Success
- [ ] First-time user can create a building in under 2 minutes
- [ ] Parameter relationships are intuitive (changing grid affects panels/windows)
- [ ] Output looks professional enough to show a client
- [ ] Tool saves time vs. sketching or simple 3D modeling

### Professional Validation
- [ ] Another architect can use it without instruction
- [ ] Output dimensions are constructible/realistic
- [ ] Demonstrates on Coffee Sketch Podcast or YouTube
- [ ] Generates interest from architecture community

## Notes for Claude Code

This project represents a transition from tool use to systems thinking. The goal isn't just to build an app—it's to create a **design thinking aid** that mirrors how architects actually work during conceptual design.

**Architectural design is iterative and visual**. Every parameter change should provide immediate visual feedback. The tool should feel responsive and fluid, not like filling out a form that generates an output.

**Dimensional coordination is critical**. Buildings aren't just forms—they're assemblies of specific-sized components. When a user sets a 20' grid spacing, they're making a decision about structure, MEP, and construction methodology, not just moving lines on a screen.

**This is a teaching tool as much as a design tool**. It should help architects understand the implications of their mass timber decisions, not just visualize them. Consider adding subtle educational elements (why certain dimensions, what this means structurally).

The user (Kurt) brings 20+ years of architectural expertise. Trust his feedback about what feels right architecturally. Your role is to implement his vision with technical excellence while suggesting approaches that serve the architectural intent.

---

*This project is designed for iterative development with Claude Code, allowing refinement based on real-world use and feedback from the architecture community.*
