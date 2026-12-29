# TODO

## Pending

### Error architecture

- [x] Centralize errors: `BaseError`, typed subclasses, single IPC error boundary (`toIpcError`)

### IPC folder

- [x] Rename `ipc/ipcRegistry.ts` to `registerIpcHandlers.ts` (name clashes with the `ipcRegistry` object)
- [x] Remove the duplicated `isRegistered` flag (derive it from registry state)
- [x] `sendEvent`: log only issue paths instead of the whole zod error
- [x] Optional: per-channel rate limiting and handler timeout
- [ ] Add Vitest tests: untrusted sender, invalid input, duplicate channel, error redaction

### Security hardening

- [x] External URL host allowlist (configure `externalUrls.allowedHosts` in `electron/config/config.ts`)
- [x] Remove `'unsafe-inline'` from the CSP styles
- [x] Electron fuses and ASAR integrity
- [x] Code signing for packaged builds (set `CSC_LINK` / `CSC_KEY_PASSWORD`; CI secrets still need to be added)

### Validation

- [ ] `validate-electron-security-remediation`: security tests, `npm run build`, packaged-app check
