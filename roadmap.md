# Docker startup fix

## Published startup recovery
- [x] Reproduce HTTP 500 on Parent, Guardian and Settings and identify the missing hosted dependency bundle.
- [x] Restrict the static-only build settings to Docker and restore hosted bundling and prerendering.
- [x] Verify both build-target contracts and page startup (10 tests passed; three pages open and refresh without browser errors; automatic build reports OK).
- [ ] Verify the published URL after the updated code is republished — requires a new publish.

- [x] Generate a static SPA shell in a predictable output folder.
- [x] Serve the shell with nginx on port 3000 without keys or an .env file.
- [x] Update Docker documentation and GitHub smoke checks without changing app features.
- [x] Verify deployment contracts and existing routing tests (9 tests passed; all three pages open and refresh).
- [ ] Run the real Docker container on clean Linux — blocked here because Docker is unavailable; GitHub Actions runs the build and static-page checks.