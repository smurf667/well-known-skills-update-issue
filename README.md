# Example "well-known" skills server

This small reproducer runs a static HTTP server that exposes a demo ["well-known" skills discovery](https://github.com/cloudflare/agent-skills-discovery-rfc)
endpoint (version 0.1.0, because [skills](https://github.com/vercel-labs/skills) does not seem to support version 0.2.0). It shows how to add a local well-known skill and how an incorrectly populated local lock
file can prevent `npx skills update` from working.

Quick start

1. Start the demo server:

```bash
npm run start
```

2. Add the example skill to your project (uses the discovery endpoint served by the demo):

```bash
npx skills add http://localhost:8080/demo-skills
```

3. Attempt to update the skill (uses the generated `skills-lock.json` file):

```bash
npx skills update
```

What to expect

- The demo serves the discovery index at:
  - http://localhost:8080/demo-skills/.well-known/skills/index.json
- And the skill markdown at:
  - http://localhost:8080/demo-skills/.well-known/skills/example-skill/SKILL.md

- `npx skills add http://localhost:8080/demo-skills` should install the skill successfully.

- However, running `npx skills update` can fail when the recorded `skills-lock.json` contains a
  truncated or altered `source` value. Example problematic lock entry:

```json
{
  "version": 1,
  "skills": {
    "example-skill": {
      "source": "localhost",
      "sourceType": "well-known",
      "computedHash": "7eeb156d55353a06f15fd9fd18abd533f185ebd4e1d683b81c63cac48d52df17"
    }
  }
}
```

When the `source` field in the lock is missing the full URL (protocol/host/path), the updater
cannot reconstruct the original install source and the update step will not succeed.

If the value for `source` was `http://localhost:8080/demo-skills`, the update would succeed.
