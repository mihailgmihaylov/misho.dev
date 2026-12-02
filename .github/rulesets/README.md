# Repository settings as code

`protect-master.json` is the branch ruleset for `master`:

- no direct pushes – every change goes through a pull request
- the `Lint (HTML, CSS, JS)` check must pass, on a branch that is up to date with `master`
- review comments must be resolved before merging
- no force-pushes or branch deletion
- no bypass, admins included

Approvals are set to 0 because a single owner cannot approve their own PRs on GitHub.

Create it (first time):

```bash
gh api -X POST repos/mihailgmihaylov/misho.dev/rulesets --input .github/rulesets/protect-master.json
```

Update it after editing the file:

```bash
gh api -X PUT repos/mihailgmihaylov/misho.dev/rulesets/$(gh api repos/mihailgmihaylov/misho.dev/rulesets --jq '.[] | select(.name=="Protect master") | .id') --input .github/rulesets/protect-master.json
```
