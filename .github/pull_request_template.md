## Summary

<!-- What does this PR do and why? One or two sentences. -->

## Type of change

<!-- Match the commit type: feat, fix, refactor, docs, style, perf, test, build, ci, chore -->

- [ ] feat
- [ ] fix
- [ ] refactor
- [ ] docs
- [ ] test
- [ ] build / ci / chore

## Changes

<!-- Key changes as a short list. -->

-

## Related

<!-- Roadmap phase, tracker task or issue, e.g. "Phase 0: Renderer stack" or "Closes #12". -->

-

## Screenshots

<!-- Delete this section if there are no UI changes. -->

## Checklist

- [ ] Branch name follows the convention (`feature/`, `fix/`, `refactor/`, `docs/`, `chore/`, `hotfix/`)
- [ ] Commit messages follow `<type>(<scope>): <imperative summary>`
- [ ] `npm run check` passes locally
- [ ] Renderer code does not import Electron or Node APIs (IPC goes through `window.api`)
- [ ] New IPC channels are typed in `shared/contracts` and validated in the main process
- [ ] No secrets, tokens or personal data added to code, logs or tests
- [ ] Docs and `tracker/` updated where needed

## Notes for reviewers

<!-- Risks, trade-offs, follow-up work or anything that needs extra attention. -->
