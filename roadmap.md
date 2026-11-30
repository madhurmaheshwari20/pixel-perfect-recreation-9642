# Docker startup fix

## Listening activation investigation
- [x] Reproduce unchecked summary and verify a deliberate shield tap detects the bank scam on preview and published site.
- [x] Confirm published touch taps activate listening; the user's exact device failure is not reproduced.
- [x] Activate the shared shield on release, add a tappable status label, and verify all four demo outcomes plus drag behavior; 19 relevant tests passed.
- [x] Reproduce the phone failure: a finger tap with ~10px wobble counted as a drag; touch now allows a larger wobble (verified with a simulated wobbly tap through to the fraud warning).
- [ ] Confirm on the user's phone after republishing — waits on the user.
- [ ] Android Chrome (user's phone): shield shows no light-up or heartbeat after a tap on the live site — make the listening look visible even with phone animations reduced, then re-verify.

## Published startup recovery
- [x] Reproduce HTTP 500 on Parent, Guardian and Settings and identify the missing hosted dependency bundle.
- [x] Restrict the static-only build settings to Docker and restore hosted bundling and prerendering.
- [x] Verify both build-target contracts and page startup (10 tests passed; three pages open and refresh without browser errors; automatic build reports OK).
- [x] Confirm the published Parent page now opens and completes a scam demo after republishing.

- [x] Generate a static SPA shell in a predictable output folder.
- [x] Serve the shell with nginx on port 3000 without keys or an .env file.
- [x] Update Docker documentation and GitHub smoke checks without changing app features.
- [x] Verify deployment contracts and existing routing tests (9 tests passed; all three pages open and refresh).
- [ ] Run the real Docker container on clean Linux — blocked here because Docker is unavailable; GitHub Actions runs the build and static-page checks.