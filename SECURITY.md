# Security Policy

## Reporting a Vulnerability

Please do not report security vulnerabilities through public GitHub issues.

Instead, use GitHub's private vulnerability reporting feature (repository → Security → Report a vulnerability) or contact **poly4at@gmail.com** directly.

Please include the following information where possible:
- The affected version or commit.
- Steps to reproduce the vulnerability.
- The potential security impact.
- Any relevant logs or proof-of-concept material.

You will receive a confirmation that your report has been received. Security fixes will be released as patch versions where appropriate and documented in `CHANGELOG.md`.

This is a single-maintainer project. Vulnerability reports are handled on a best-effort basis, and response times cannot be guaranteed.

## Supported Versions

Only the latest released version of AlpsDataFarm receives security fixes. Users are encouraged to upgrade to the latest release to benefit from security updates.

## Known Security Limitations

The following limitations are currently known and should be considered when deploying AlpsDataFarm:

- **JWT token invalidation:** Token rotation and server-side blacklisting on logout are not yet implemented. Consequently, issued access tokens may remain valid until their expiration time. This limitation is planned to be addressed in a future release.

- **Snapshot integrity:** Snapshot payloads and their corresponding cryptographic digests are stored in the same database. The digest can detect modifications to the snapshot payload, but it does not protect against an attacker or database operator who can modify both the payload and its digest. Publishing snapshot digests independently, for example alongside a software release, provides an additional external integrity reference.