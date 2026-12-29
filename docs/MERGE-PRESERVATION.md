# Merge Preservation Guide

This document tracks fork-specific features and UI/UX customizations that must be preserved during upstream merges.

## UI/UX Beautification (2026-10-29)

**Status:** Fork-specific customization - Remove upon upstream merge if conflicts arise

### Changes Made

#### 1. Design System (`DESIGN.md`)
- Created comprehensive design system documentation
- **Action on merge conflict:** Remove file, use upstream design direction

#### 2. Typography System
**Files:** `index.html`, `src/styles/variables.scss`
- Added IBM Plex Sans and JetBrains Mono via Google Fonts
- Updated font stacks in variables.scss

**Action on merge conflict:**
- Prefer upstream font choices
- Remove Google Fonts links from index.html
- Revert variables.scss font-family definitions to upstream

#### 3. Enhanced Component Interactions
**File:** `src/styles/components.scss`
- Added button press effects (`transform: scale(0.96)`)
- Refined transitions with design tokens
- Enhanced hover states with shadows
- Improved disabled state handling
- Added reduced-motion support

**Action on merge conflict:**
- Accept upstream component styles entirely
- Do not attempt to merge custom press effects
- Upstream motion design takes precedence

#### 4. Login Page Redesign
**File:** `src/pages/LoginPage.module.scss`
- Enhanced brand panel with gradient and grid pattern
- Refined typography with `clamp()`
- Improved animations and transitions
- Updated border-radius values
- Added monospace font for connection box

**Action on merge conflict:**
- Accept upstream LoginPage styles entirely
- Remove custom gradient/grid pattern
- Revert to upstream typography and spacing

### Summary Documentation Files
- `UI_BEAUTIFICATION_SUMMARY.md` - Remove on any merge conflict
- `session.md` (UI beautification section) - Keep session history, mark as outdated

### Verification Before Removal

Before removing these customizations during a merge:
1. Verify upstream has design system documentation
2. Check if upstream improved button/input interactions
3. Test upstream login page aesthetics
4. Ensure no functional regressions from style reversion

### Rationale

These UI/UX customizations were applied using antislop design principles to create a distinctive "Technical Elegance" aesthetic. However, they are purely visual enhancements that do not affect functionality. If upstream has evolved their design system or made conflicting style changes, their design direction should take precedence as the canonical aesthetic.

**Preservation Priority:** LOW - Visual polish, not functional features

---

## Protected Features (High Priority - Always Preserve)

See `session.md` for documentation of protected features that must be preserved during merges:
- OAuth `noProxy` parameter
- Protected OAuth providers (Codex, Antigravity)
- OAuth result modal
- Update notification system
- Usage feature
- Provider-level proxy for OpenAI-compatible providers (`FORK-PROVIDER-PROXY-OPENAI-COMPAT`)

These functional features have higher preservation priority than visual customizations.

---

### Feature: Provider-Level Proxy for OpenAI-Compatible Providers

**Feature ID:** `FORK-PROVIDER-PROXY-OPENAI-COMPAT`

**Implementation Session:** 2026-12-28 — `/ai-providers` provider-level proxy

**Status:** Implemented

**Preservation Policy:** Protected Local Feature

#### Purpose

Allow an `/ai-providers` OpenAI-compatible provider to define one proxy at the
provider-group level so every key in that provider inherits the same proxy by
default. Explicit per-key proxy values remain supported as overrides. Native
provider groups already had group-level proxy inheritance; OpenAI-compatible v8
provider groups previously supported proxy configuration only on individual
keys.

#### Implemented Functionality

- OpenAI-compatible v8 provider groups accept a shared `proxy-url` field.
- Credential synthesis resolves the effective proxy as:
  1. the non-empty key-level `proxy-url`, otherwise
  2. the provider-group `proxy-url`.
- Keyless openai-compatibility fallback credentials also receive the provider
  group proxy and include it in their stable credential identity.
- Management auth-index mapping uses the same effective proxy as synthesis, so
  provider-group and key-level proxy changes keep auth indexes aligned.
- API-call proxy resolution falls back to the provider-group proxy when a
  matched key has no explicit proxy.
- Configuration normalization trims provider and key proxy values.
- Configuration validation reports invalid provider-group and key-level proxy
  URLs.
- Watcher change details report provider/key proxy changes.
- The `/ai-providers` OpenAI-compatible form exposes a provider-level Proxy URL
  field with a compact inheritance badge and tooltip: the provider proxy applies
  to every key, and a key-specific proxy URL overrides it.
- The provider direct-connection option is stored as `proxy-url: "direct"` on
  the provider group while preserving explicit per-key proxy values.
- OpenAI-compatible connectivity and model-discovery probes inherit the provider
  proxy when the selected key has no proxy, while key overrides and saved-proxy
  clearing behavior remain intact.
- Sponsor OpenAI-compatible bundles read and write the provider-group proxy.
- The served root `static/management.html` bundle was rebuilt from the updated
  frontend output.

#### Source Files

**Frontend (`frontend` submodule, paths relative to `frontend/`)**

- `src/types/provider.ts`
- `src/services/api/transformers.ts`
- `src/services/api/providers.ts`
- `src/features/providers/adapters.ts`
- `src/features/providers/descriptors.ts`
- `src/features/providers/useProviderWorkbench.ts`
- `src/features/providers/sheets/forms/BaseProviderForm.tsx`
- `src/features/providers/sheets/forms/SponsorProviderForm.tsx`
- `src/features/providers/sheets/forms/useConnectivityTest.ts`
- `src/features/providers/sheets/forms/useModelDiscovery.ts`
- `src/i18n/locales/en.json`
- `src/i18n/locales/zh-CN.json`
- `src/i18n/locales/zh-TW.json`
- `src/i18n/locales/ru.json`
- `src/i18n/locales/vi.json`
- `src/i18n/locales/ko.json`
- `src/i18n/locales/tr.json`
- `tests/connectionEditor.test.ts`
- `tests/providerFormHints.test.ts`
- `tests/providerGroupsV8.test.ts`
- `tests/providerProbeProxy.test.ts`

**Frontend documentation and root artifacts**

- `CHANGELOG.md`
- `docs/SCHEMA.md`
- `docs/CODE_GRAPH.md`
- `docs/MERGE-PRESERVATION.md`
- `session.md`
- `../static/management.html` (rebuilt from `dist/index.html`)

**Required CLIProxyAPI backend contract (`../` paths)**

- `../internal/config/config_types.go`
- `../internal/config/config_normalization.go`
- `../internal/watcher/synthesizer/config.go`
- `../internal/api/handlers/management/config_auth_index.go`
- `../internal/api/handlers/management/config_lists.go`
- `../internal/api/handlers/management/api_tools.go`
- `../internal/watcher/diff/openai_compat.go`
- `../internal/cmd/check_config.go`
- `../config.example.yaml`
- `../internal/config/openai_compat_proxy_test.go`
- `../internal/watcher/synthesizer/openai_compat_proxy_test.go`
- `../internal/watcher/diff/openai_compat_test.go`
- `../internal/api/handlers/management/config_openai_compat_test.go`
- `../docs/MERGE-PRESERVATION.md`


#### Dependencies and Integrations

- v8 provider-group config path:
  `api-keys.openai-compatibility[].proxy-url`.
- v8 per-key override path:
  `api-keys.openai-compatibility[].keys[].proxy-url`.
- `OpenAICompatibility.EffectiveProxyURL` in
  `../internal/config/config_types.go`.
- Config synthesis (`../internal/watcher/synthesizer/config.go`) and management
  auth-index injection (`../internal/api/handlers/management/config_auth_index.go`)
  must use identical proxy resolution and credential identity inputs.
- Management config writes (`config_v8.go` behavior via `ConfigV8`,
  `config_lists.go` normalization, and `api_tools.go` proxy fallback) must accept
  and preserve provider-group `proxy-url`.
- Frontend API normalization/serialization:
  `OpenAIProviderConfig.proxyUrl` ↔ v8 group `proxy-url`; individual
  `apiKeyEntries[].proxyUrl` ↔ key `proxy-url`.
- Frontend probes use `resolveProbeTransport` and saved-proxy fallback behavior.
- The `frontend` submodule and root `../static/management.html` must remain in
  sync.
- `../config.example.yaml` documents the provider-group proxy option and key
  override semantics.

#### Behavioral Contracts

- A provider-group `proxy-url` applies to every key without its own proxy.
- A non-empty key-level `proxy-url` overrides the provider-group proxy.
- An empty or absent key proxy inherits the provider-group proxy; empty/absent
  provider proxy falls back to the global/runtime proxy behavior.
- `direct` / `none` markers retain existing backend transport semantics.
- Provider-group proxy changes must update synthesized credentials, auth-index
  mappings, API-call fallback resolution, validation, diff reporting, and saved
  config output consistently.
- Config updates must preserve unknown fields, key metadata, key order, and
  explicit key overrides.
- The OpenAI-compatible provider form must keep the provider proxy field,
  inheritance badge/tooltip, direct-connection control, and per-key proxy editor.
- Formatting, validation, and localization keys must remain present in all seven
  frontend locales.
- `dist/index.html` and root `../static/management.html` must be rebuilt together
  when this feature changes.

#### Preservation Requirements

1. Remote upstream must not silently remove this feature.
2. Remote upstream must not replace its implementation with an incompatible
   version.
3. Remote upstream must not overwrite its locally customized business logic.
4. Remote upstream must not remove required components, dependencies, routes,
   APIs, configurations, or integrations.
5. Remote upstream refactoring must preserve the feature's existing behavior and
   interfaces.
6. If an upstream change deletes or replaces a file required by this feature,
   detect the impact and preserve the feature.
7. If upstream introduces a similar feature, do not automatically discard the
   current implementation.
8. Compatible upstream improvements should be integrated without sacrificing
   existing functionality.
9. When a conflict cannot be resolved safely, retain the current feature,
   isolate the conflict, and require review.
10. Removing or materially changing this protected feature requires explicit
    authorization.

#### Feature Preservation During Future Merges

**Before merging upstream:**

- Read this preservation entry first.
- Identify all upstream changes touching the registered source files, tests,
  `../config.example.yaml`, `frontend` submodule files, and
  `../static/management.html`.
- Detect deletions, replacements, renames, or behavioral changes in the v8
  provider-group schema, synthesis, auth-index mapping, probe transport, and
  provider form logic.
- Identify potential conflicts with group-level proxy inheritance, key-level
  overrides, and static bundle generation.

**During merging:**

- Preserve provider-group `proxy-url` support and per-key override semantics.
- Integrate compatible upstream improvements without rewriting the local
  resolution rules.
- Use three-way merging for shared config/form/API files.
- Do not automatically choose upstream when a conflict involves protected local
  provider-proxy behavior.
- Require review for unresolved destructive conflicts.

**After merging:**

- Verify all registered source files still exist and integrate correctly.
- Run the feature-specific backend and frontend tests listed below.
- Verify provider-level proxy inheritance and key override behavior in the
  `/ai-providers` form and API payloads.
- Rebuild the frontend and copy `dist/index.html` to
  `../static/management.html` if any frontend source changed.
- Update this preservation entry if legitimate changes were made, and record the
  merge outcome.


#### History

- **2026-12-28:** Initial implementation and registration. Added v8
  OpenAI-compatible provider-group proxy support, frontend provider-level proxy
  UI/normalization/serialization, probe inheritance, tests, documentation, and
  rebuilt management bundle.

#### Verification

Run these feature-focused checks after any upstream merge that touches registered
files:

```bash
# Backend contract checks from the CLIProxyAPI repository root
cd ..
gofmt -l internal/config/config_types.go internal/config/config_normalization.go \
  internal/config/openai_compat_proxy_test.go internal/watcher/synthesizer/config.go \
  internal/watcher/synthesizer/openai_compat_proxy_test.go \
  internal/api/handlers/management/config_auth_index.go \
  internal/api/handlers/management/api_tools.go \
  internal/api/handlers/management/config_lists.go \
  internal/api/handlers/management/config_openai_compat_test.go \
  internal/watcher/diff/openai_compat.go \
  internal/watcher/diff/openai_compat_test.go internal/cmd/check_config.go
go test ./internal/config ./internal/watcher/diff ./internal/watcher/synthesizer \
  ./internal/api/handlers/management ./internal/cmd
go build -o /tmp/cpa-proxy-build-check ./cmd/server

# Frontend checks from the frontend repository
cd frontend
bun run type-check
bun test tests/connectionEditor.test.ts tests/providerDirectConnection.test.ts \
  tests/providerProbeProxy.test.ts tests/nativeConnectionForm.test.ts \
  tests/providerGroupsV8.test.ts tests/providerFormHints.test.ts \
  tests/localeParity.test.ts
bun run verify
```

Also confirm the served bundle matches the frontend build:

```bash
cmp -s dist/index.html ../static/management.html
```

Expected behavior to verify manually or in browser:

- Editing an OpenAI-compatible provider on `/ai-providers` shows the provider
  Proxy URL and inheritance badge/tooltip.
- Saving a provider proxy writes `proxy-url` at the provider group.
- Keys without a key-level proxy inherit the provider proxy.
- Keys with an explicit proxy override it.
- Connectivity/model discovery uses the effective proxy.
- Rebuilding the frontend updates `../static/management.html`.
