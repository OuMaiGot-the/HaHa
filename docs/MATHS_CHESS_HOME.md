# Maths home — selected chess journey

The user selected the second displayed Maths home mockup on 15 December 2026.
The home uses the supplied three-antenna MeyMey pawn and king, a compact lesson
route, one Start/Continue action and flat Saved questions/Practice utilities.
The three original note destinations, chapter guide/evaluation, focused revision,
unfinished-practice recovery, previous evaluation, progress, Mana and shared
subject switch keep their existing handlers. All lesson steps remain available.

The original next-topic calculation and completion signals are unchanged. A
Practised label reflects the existing practice-completion flag, not a new grade.
No assessed question, answer, mastery formula, reward, storage key or privacy
contract changed. No learner records were migrated or read for the redesign.

Suggested revision remains available in a native disclosure. Reading settings
move as the existing DOM controls into a home disclosure and return to their
original header location on other pages. Controls and their listeners are
preserved; the disclosure stays open during a settings-triggered redraw. Storage
warnings appear outside that disclosure so blocked storage remains visible. The
existing saved-question header shortcut remains available away from home; home
provides the direct utility. Existing unfinished work still takes priority through
the original resume notice. The mock's new-learner state contains no resume notice.

Existing Segoe UI/Arial fonts are retained without a font download. Six local
Bootstrap Icons 1.13.1 SVG assets are copied from https://github.com/twbs/icons
with its MIT license in `app/mathematics/assets/icons/`. They are decorative images
with visible text labels; no runtime package or network dependency was added.
The pale route connector is an ImageGen-created transparent raster used only as
decoration. Source character artwork is reused without redrawing or replacing it.

The mobile source has no desktop frame; the desktop adaptation retains a 720px
maximum reading width and the existing desktop header. The original Switch
subject wording and shared position are kept instead of the mock's shorter label.
Dark theme, large reading size, reduced-motion behavior, visible keyboard focus
and 44px controls remain available. Physics screens retain their existing design.

Validation: required content/Python checks, existing JavaScript suites, in-app
browser checks for lesson starts, all topic links, native keyboard activation,
review/guide, saved questions, focused revision, unfinished work, progress,
settings across navigation, no overflow at 320/390, and a desktop inspection.
See root `design-qa.md` for the source/implementation comparison and limitations.

This increment is a local review build. A GitHub merge alone does not update the
live Sites app; publication is a separate explicit action.
