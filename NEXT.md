# NEXT — Wine map touch and Field Guide return

## Owner-reported iPhone acceptance (2026-12-22, America/Chicago)

- The owner tested the live wine-map gestures on a physical iPhone and reported, “Everything works.” Physical iPhone gesture acceptance is complete; no further device acceptance is pending for this change.
- This is the owner's device acceptance, separate from the automated browser touch checks recorded below.
- Documentation only: no app change, deployment or Wrangler invocation accompanies this acceptance record. Keep Wrangler logged out.

## Live verification receipt (2026-12-22)

- The owner approved merging #1 and subsequently authorized deployment and smoke testing. The existing `tempest-winemap` Worker already serves the merged #1 HTML after the existing pinned CDN substitutions and comment removal. Source comparison passed; no additional upload, Pages project or hosting migration was needed.
- Provider readback at the end of that smoke session confirmed the same pre-session version at 100% traffic. Existing headers, custom domain, serving wrapper and source are unchanged.
- Live touch-enabled Chromium checks passed at **320, 390 and 1440 px**: one finger scrolled the page with an unchanged map transform; two fingers panned; pinch, +/− and reset worked; no horizontal overflow; source-only return button above the map; direct/other-source visits hid it. This is trusted browser touch emulation, not a physical iPhone test.
- The signed-in Field Guide Learning link opened Wine Map in the same tab with `?from=field-guide`; its return button came back to Learning. The Melee journey separately returned to Reference.
- Wrangler was logged out after smoke testing, and the credential check confirmed no active credential remains. No wine-map deployment, settings change or data write was performed during this session.
- This docs-only receipt is based on latest main. No deployment or Wrangler invocation accompanies publication. Private source/rollback records remain in the HFP checkout's ignored `private/winemap1-release/` and the isolated release checkout. Keep Wrangler logged out.

## Implementation and review history

- Branched from latest `main` (`15e3d25`). Reproduced the reported one-finger drag before editing: at 390px, an upward swipe left page scroll at 0 while the zoomed map transform moved. After the fix, the same swipe scrolled the page 228px with an identical map transform.
- One finger now scrolls the page. Two fingers move the map; pinch and +/− still zoom. Custom two-touch handling shares D3’s constrained transform, scale range, mouse/wheel controls and reset. Instructions match these gestures. Wines and map data are unchanged.
- A 44px minimum “← Field Guide” link appears above the map only with `?from=field-guide`, returning in the same tab to `https://tempest.hospitalityfuturism.com/field-guide/#learning`. Direct/other-source visits hide it.
- Added a locked Playwright test dependency and local test runner. This repo has no configured CI: the available GitHub OAuth credential lacks workflow scope, so no workflow was added. Browser checks passed at **320, 390 and 1440 px**: actual return navigation, one tab, no overlap/overflow, one-finger page scroll without map movement, pinch, two-finger pan, +/−, reset and hidden direct entry. Phone gestures use trusted touch events in Chromium emulation, not a physical iPhone. Screenshots: ignored `test-results/wine-{width}.png`.
- Owner screenshot review, merge approval and live verification are complete. Keep Wrangler logged out; any further production change requires a new owner request.
