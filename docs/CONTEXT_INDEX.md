# Context index

Tutor teaching increment: [8.3 teaching preview, local AI setup and release limits](TUTOR_TEACHING.md). The preserved source-reader protocol remains authoritative for board playback; optional AI selects only authored move IDs.

Protected tutor increment: [private pilot deployment, durable budget and real-device check](PROTECTED_TUTOR_PILOT.md). The dedicated private Site does not migrate the public hub or learner progress.

Local tutor increment: [offline CPU setup, guarded topic checks and fallback](LOCAL_TUTOR.md). The optional Windows launcher does not use account keys or change hosted deployments.

## Authority and precedence

When documents conflict, use this order:

1. `AGENTS.md` — durable operational and safety rules.
2. Current code/schema/configuration on the same `main` revision.
3. `docs/decisions/` — approved product decisions; later accepted records supersede earlier ones, but unmerged proposal branches do not override current `main` behavior.
4. `docs/PRODUCT_REQUIREMENTS.md` — product scope and acceptance boundaries.
5. `docs/CONTENT_RULES.md` and `content/schema/content-package.schema.json` — learning-package rules.
6. `docs/LEARNING_DESIGN.md` — pedagogy, mastery, progression, and feedback.
7. `docs/SECURITY_AND_PRIVACY.md` — data handling and access requirements.
8. `docs/DOMAIN_PROFILES.md`, `docs/ARCHITECTURE.md` and `docs/AI_WORKFLOW.md` — technical design.
9. `docs/DEVELOPMENT_ROADMAP.md`, issues, and pull requests — delivery planning/provenance.

`docs/PDF_TO_APP_QUICKSTART.md` is the canonical current operational walkthrough. `docs/DOCUMENTATION_MAINTENANCE.md` requires operator-visible changes to update canonical documentation in the same PR and adds a CI documentation-impact gate.

Historical roadmaps, old branch-testing instructions, chat transcripts, and copied notes are not substitutes for the documentation shipped with the current `main` revision.

## Task routing

| Task | Read first |
|---|---|
| Short fresh-PC setup and settings editing | `docs/FRESH_PC_QUICKSTART.md`, then `docs/PDF_TO_APP_QUICKSTART.md` |
| Install/setup and first PDF → draft workflow | `docs/PDF_TO_APP_QUICKSTART.md` |
| Verify documentation freshness policy | `docs/DOCUMENTATION_MAINTENANCE.md` |
| Recycle repository for another textbook/project | `docs/GENERIC_PROJECT_SETUP.md`, `docs/DOMAIN_PROFILES.md`, then `config/README.md` |
| Workstation setup/sync troubleshooting | `docs/WORKSTATION_SYNC.md` |
| Continuous auto / multi-PC verification | `docs/CONTINUOUS_AUTO_TESTING.md`, then `app_generator/README.md` |
| Generator CLI/config/coordinator details | `app_generator/README.md`, `config/README.md` |
| Product change | Product requirements and decision records |
| Learning content | Content rules, learning design, schema, source-ingestion policy |
| Diagnose Stage-0 textbook domain selection/binding | Decision 0026, `docs/DOMAIN_PROFILES.md`, `config/README.md`, then `app_generator/README.md` |
| Add or change a subject domain | Decisions 0025-0026, `docs/DOMAIN_PROFILES.md`, then the target `domains/<domain>/` manifest/rules |
| Visual/graphic/simulation activity work | Decision 0024, `docs/VISUAL_INTERACTION_DESIGN.md`, `docs/VISUAL_GENERATION_PROMPT_SPEC.md`, `docs/VISUAL_TOOL_ORCHESTRATION.md`, content rules, learning design, architecture |
| AI tutor | AI workflow, learning design, security/privacy |
| Application code | Architecture, product requirements, test plan |
| Analytics/reporting | Security/privacy, learning design, relevant decisions |
| Release planning | Development roadmap, test plan, current milestone/PR |

## Current operational baseline on `main`

For the standalone local source-reading tutor increment and its explicit live-AI
limits, see [real-time tutor foundation](REALTIME_TUTOR.md).

The current tracked project authority is:

```text
config/configure_project.toml
```

`config/project.toml` remains a compatibility artifact during migration and is **not** the normal authority selected by `sync-workstation.cmd` on current `main`.

Google Drive/coordinator authorization uses tracked `google.oauth_login`; the Gemini browser uses independent `gemini.login_name`, `gem_url`, and `gem_edit_url`. A preserved `[local_gemini]` table in the generated local TOML permits workstation-only Gemini overrides. The Gem display name is not synchronized. Topic generation retains `main`'s multi-PDF corpus support beneath the single `sourcepath` root. Stage 0 binds the complete Source-Root fingerprint to a compatible active domain profile before any Drive generation job is claimed; automatic classification is the default and fails closed for unsupported or ambiguous textbooks. The resolved profile is then carried through live generation prompt composition, resumable-stage fencing, package identity, deterministic domain validation, and public-release runtime asset selection. Legacy packages without domain identity remain compatible with the registry default.

Current workstation behavior derives the environment namespace and local state root from `project.project_name`, normally:

```text
%LOCALAPPDATA%\<project_name>
```

The synchronizer renders an ignored local TOML whose exact filename comes from machine-local `workstation-sync.toml`; direct CLI commands must pass `--config` when that filename differs from the CLI default `project.local.toml`.

Current generator selection modes are:

```text
specific
auto
distributed
```

Continuous `auto` mode provides multi-PC coordinated generation/recovery and requires durable Git publication.

Current managed-coordinator baseline (PR #46) uses repository-managed infrastructure when `automation.coordinator_url` is empty. One trusted administrator PC performs the project-wide `coordinator-bootstrap`; ordinary workers discover/ensure the managed runtime through normal Drive authorization and do not manually deploy Apps Script per PC.

## Historical decision/provenance notes

Earlier decisions and PRs remain useful provenance, but interpret them against current `main`:

- one-PDF-per-fresh-Gem-conversation and central lease/heartbeat coordination remain active design principles;
- project-derived path/environment isolation remains active;
- source-derived section title/scope and truthful automated-draft provenance remain active;
- generated material may be published after automated validation; optional manual review does not gate publication;
- Decision 0024 establishes visual-first physics learning: visual specs are declarative, trusted renderers are deterministic, and question/answer/visual consistency is validated; the tool-orchestration contract separates Gemini aesthetic generation, deterministic answer-critical rendering, independent computational verification, and development-only simulation prototyping;
- public deployment remains separate from generation state;
- Section 8.2 is explicitly approved for public draft-review deployment alongside the existing Chapter 8 review routes;
- any historical statement that `config/project.toml` is the current user-facing authority is superseded by the actual current-main configuration path above unless/until a future explicitly merged migration changes it.

Shared conversations and imported files are provenance, not authoritative specifications. Accepted operational behavior must be represented in the repository code/configuration and same-revision canonical documentation.

Accepted Section 8.4 public-review extension: Decision 0022 permits the generated Section 8.4 draft to join the same minimal public GitHub Pages review repository under the same draft labelling, data-exclusion, and human-review constraints.

## Milestone 4 implementation

See [device-local mastery](MILESTONE_4_MASTERY.md) for the attempt contract,
scoring thresholds, recommendation priorities, privacy boundaries, and test gates.

## Integrated study hub

See [the comparison and integration contract](INTEGRATED_STUDY_HUB.md) for the
physics study shell, focused practice, evidence-based review, preferences and tests.

## Learner usability pilot

The [pilot guide](LEARNER_PILOT_GUIDE.md) defines the 3–5 learner session,
acceptance gates and triage. Use only the [blank observation template](PILOT_OBSERVATION_TEMPLATE.md)
in GitHub; completed session records stay outside the repository. No learner
sessions have been completed merely by preparing this pack.

## Physics and Mathematics

The [two-subject integration](TWO_SUBJECTS.md) adds the entrance chooser and imports the
available AddMath material with separate local progress. It records exact content
coverage, provenance and checks. Physics content and mastery stay unchanged.

## Learner usability pass

See [learner usability improvements](LEARNER_USABILITY.md) for navigation, progress copy, topic steps, accessibility behavior and release boundaries.

## Shared Mana

See [the shared Mana contract](MANA_SYSTEM.md) for approved rewards, cosmetic purchases, browser-local storage and validation.

## Reviewed upstream integration

See [the canonical source and selective upstream integration](UPSTREAM_INTEGRATION.md) for the approved modules, compatibility rules, release workflow and remaining evidence limits.

## Maths mastery and personalised revision

See [the Maths mastery contract](MATHS_MASTERY.md) for the approved evidence model, legacy preservation, hint tracking, focused revision and validation.

## Physics lecture notes

See [Physics notes](PHYSICS_NOTES.md) for multilingual supplementary teaching material, source limits, deterministic visuals and checks. Notes do not modify assessed packages or learning evidence.

## Maths home design

See [the selected chess-home implementation](MATHS_CHESS_HOME.md) and root
`design-qa.md` for preserved behavior, asset provenance and local review evidence.
