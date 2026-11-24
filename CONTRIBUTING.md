# Contributing to AlpsDataFarm

Thank you for your interest. AlpsDataFarm is maintained by a single developer, so
small, focused contributions and clear issue reports help most.

## Scope

This repository is the open-source core (Django modules `core`, `geo`, `sampling`,
`lab`, `analytics_core`, and the Next.js frontend), released under the Apache
License 2.0. Features of the author's hosted beta are not part of this repository.

## Reporting problems and ideas

- **Bugs and feature requests:** open an issue and fill in the template.
- **Security problems:** do not open a public issue; see [SECURITY.md](SECURITY.md).
- **Questions about deployment or the API:** open an issue labelled `question`.

## Development setup

Requirements: Docker and Docker Compose.

```bash
make build
make migrate
make up
make test       # pytest
make coverage   # pytest-cov, configuration in backend/.coveragerc
```

Configuration is read from separate environment files for backend and frontend.
Never commit credentials.

## Pull requests

1. Open an issue first for larger changes, so the direction can be agreed.
2. Create a branch from `main` and keep the change focused.
3. Add or update tests. Changes to authentication, project-scoped authorisation,
   the analytical export, or snapshots must come with tests.
4. Run `make test` and make sure it passes.
5. Add a line to `CHANGELOG.md` under *Unreleased*.
6. Open the pull request and fill in the template.

## Changes that affect snapshot digests

The snapshot digest is computed from the canonicalised export. Any change to the
export fields, their order, or the canonicalisation procedure changes digests and
makes earlier snapshots fail verification. Such a change must be marked as
**breaking** in the changelog and in the pull request, and must be covered by tests.

## Licence

By contributing you agree that your contribution is licensed under the Apache
License 2.0, as stated in the licence file of this repository.

## Conduct

Participation is governed by the [Code of Conduct](CODE_OF_CONDUCT.md).