# Acme Auth Service

A tiny authentication service.

## Features

- **Login** with email + password. Failed attempts are rate-limited (account
  locks after 5 consecutive failures).
- **Refresh tokens** keep a signed-in client alive without re-entering
  credentials. They are deliberately short-lived for security.

> Note: there is no written behaviour spec for this service — the rules live
> only in the code and in the team's heads.
