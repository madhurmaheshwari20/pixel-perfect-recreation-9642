# Docker startup fix

- [x] Generate a static SPA shell in a predictable output folder.
- [x] Serve the shell with nginx on port 3000 without keys or an .env file.
- [x] Update Docker documentation and GitHub smoke checks without changing app features.
- [x] Verify deployment contracts and existing routing tests (9 tests passed; all three pages open and refresh).
- [ ] Run the real Docker container on clean Linux — blocked here because Docker is unavailable; GitHub Actions runs the build and static-page checks.