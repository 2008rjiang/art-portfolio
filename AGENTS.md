# Project working instructions

Read docs/DESIGN_BRIEF.md and docs/PROGRESS.md before implementing a milestone. The current user request takes priority.

## Working style
- Inspect the existing repository and package.json first. Preserve unrelated edits and the existing README content.
- Implement one requested milestone at a time, keeping the project runnable.
- Use TypeScript and readable React components with plain CSS. Add dependencies only when needed for the milestone and explain their role.
- Put artwork metadata in src/data/artworks.ts, composition/page plans in src/data/bookLayout.ts, and identity/contact in src/data/site.ts.
- Isolate page-flip-specific code in src/components/book/BookEngine.tsx. Content components must not depend on engine internals.
- Use real HTML text and semantic controls. Keep contact/book tabs outside the turning layers when that improves reliable interaction.
- Keep original artwork proportions, colors, and accessible descriptions. Use clearly labeled placeholders until real assets and captions are supplied.
- Keep exactly two artwork tabs: Paintings and Sketches.
- Desktop horizontal scrolling triggers physical page turns in a fixed book. Phone uses single pages and sideways swipes.
- Maintain one source of truth for current section/page/artwork. Gesture handlers request changes; engine events confirm state.
- Ensure engine setup/cleanup works with React development remounting and resizing.
- Implement reduced motion, keyboard navigation, focus visibility, readable contrast, and copyable contact text.
- Keep decorative surprises optional and out of essential navigation.

## Verification and handoff
- After code changes run npm run lint and npm run build once those scripts exist.
- Add meaningful tests for gesture/state behavior, section jumps, responsive reading position, and contact interaction when implementing those behaviors.
- Use browser checks if a browser tool is available; otherwise state what still needs manual testing.
- Never report checks that were not run.
- Update docs/PROGRESS.md with the completed milestone, validation, limitations, and next step.
- Explain changed files and how to review the result. Suggest a commit message.
