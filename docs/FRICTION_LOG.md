# Observed development friction

Only observed issues belong in this record. SDK/device entries should be added after testing.

| Task attempted | Steps taken | Expected | Actual | Severity | Workaround | Actionable suggestion |
|---|---|---|---|---|---|---|
| Install React Native TV dependencies with npm | Alias react-native to react-native-tvos 0.81.5-2; install a package with peer react-native >=0.56 | Compatible dependency installs | npm rejects the TV version suffix as a prerelease outside the peer range | Medium | Native .npmrc enables legacy-peer-deps; TV dependency remains pinned | Document TV fork prerelease peer resolution and provide package-manager-specific setup guidance |

The guide's claims about CORS, lost remote focus, UVC errors and key-event lag have not been reproduced here. They are not submitted as observed Amazon feedback. Add device logs, versions and reproducible steps when available.
