# Maths chess-home design QA

Selected target: second displayed generated image, `exec-fc3e62c7-104a-414e-a0f3-38ff465f34c4.png` (852 × 1846).
Logical comparison viewport: 390 × 844, light theme, new learner. Existing app and supplied MeyMey pawn/king artwork retained.

## First comparison

Evidence: `../integration-artifacts/chess-home-design/comparison-v1.jpg`, source and first capture together.
The browser reported 390 × 844 CSS pixels, DPR 1; screenshot API returned 375 × 812. Both captures were normalized to 390 × 844 for comparison (same aspect ratio within rounding).

- P1: brand truncated in phone header; reduce home header mark/label and wallet padding.
- P2: Composite functions wraps prematurely; align route marker/label further left and adjust title size.
- P2: excess vertical rhythm pushes utility actions below the reference position; tighten introductory and first/review stop spacing.
- P2: inherited global tactile styles add outlines and shadows to route controls; override for home controls while retaining focus and other pages' tactile treatment.
- P3: original character poses and existing Switch subject wording differ from the generated mock; preserve the real assets and shared navigation contract.

## Final comparison and fixes

Evidence: [paired source/implementation](docs/design/maths-home-comparison.jpg),
[selected image](docs/design/maths-home-selected.png),
[phone capture](docs/design/maths-home-phone.jpg), and
[desktop capture](docs/design/maths-home-desktop.jpg). The same source and final
implementation appear together in the comparison image; the header/primary-action
focused comparison was also inspected at `../integration-artifacts/chess-home-design/comparison-header.jpg`.
Final light/new-learner capture used the same 390 × 844 CSS viewport and DPR 1;
source and capture were normalized as above. Desktop was separately inspected at
1280 × 1024; it has no supplied desktop target and is a responsive adaptation.

The prior P1/P2 issues are resolved: the complete brand is visible at the selected
phone width, lesson labels fit without truncation, the utilities sit above the
fixed navigation, and route controls use flat backgrounds without inherited
raised outlines. Original touch and keyboard focus affordances remain.

### Required fidelity surfaces

- Fonts/typography: existing Segoe UI/Arial system stack, heavy dark chapter and
  lesson titles, readable secondary labels. Source hierarchy and line counts are
  retained at 390px. System font glyphs differ slightly from the raster mock (P3).
- Spacing/layout: one Start/Continue action, compact three-lesson route, king/review
  ending, two utility actions and persistent phone navigation. The first excessive
  vertical rhythm and wrapped Composite label were corrected. Supporting reading,
  revision and progress controls remain below the primary composition.
- Colors/tokens: white surface, dark ink, restrained green, pale current-step tint.
  The brand text was darkened for readability and gains a light-green dark-theme
  treatment. The real primary button is solid green, not the mock's raster shading.
- Imagery: supplied transparent three-antenna pawn and king retained, no redrawing.
  All image requests loaded. A transparent generated route connector is decorative;
  the precise curve differs from the mock (P3) and encodes no learning requirement.
- Copy/content: chapter/topic names, supporting concept labels, primary action and
  utilities follow the selected screen. Existing Switch subject wording and shared
  position are retained. Start becomes Continue using the existing started state;
  completion, mastery and Mana rules are unchanged. Draft/local-storage disclosures
  remain below the primary composition.

### Interaction and responsive verification

Final source review restored the original chapter-card helpers unchanged; Learn,
Form 4 chapter access and return Home were verified after refreshing the app,
with empty browser error logs. Storage warnings are kept outside the collapsed
reading-settings disclosure, with an added blocked-storage browser assertion.

In-app browser checks verified primary lesson navigation, Composite and Inverse
links (including keyboard Enter), chapter guide and evaluation, saved questions,
focused revision, unfinished-work recovery and progress. Reading settings retain
selected values across navigation; dark mode and large text render without
horizontal overflow. Phone widths 320/390 and desktop 1280 were checked. At the
smallest width the icon retains the link's accessible name while the wordmark is
hidden. Maths and Physics subject-switch bounds matched exactly at 390px
(x=142.4609375, y=13). Browser error logs were empty. The final fresh home screenshot
reported no missing images and no horizontal overflow.

### Verification limits and remaining polish

- P3: existing shared header controls use the established tactile styling and wording;
  preserving their position/behavior takes precedence over copying the mock header.
- P3: system font metrics and the original character poses differ slightly from the
  generated visual; these are intentional reuse, not missing assets.
- Screenshot/native-control checks are not full screenreader or device-lab certification.
- Full existing Python suite: 439 run, 438 passed, one optional live test skipped.
  Host transient Git config entries were isolated in the test child environment,
  as in the previous validated Windows runs. All 24 existing JS validation commands
  passed. Content validation, lint and a complete 15-package tutor-enabled build passed.
- This is a local review build; the public Site is unchanged.

Implementation checklist: all target assets present; all primary destinations live;
phone/desktop captures inspected; required fidelity surfaces compared; prior P1/P2
findings resolved; only bounded P3 differences remain.

final result: passed
