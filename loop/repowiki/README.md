# RepoWiki Specification

RepoWiki is a code knowledge map for both a new human contributor and an agent. It explains modules,
entry points, data flow, tests, and extension boundaries through traceable summaries; it does not
replace behavior contracts, runtime facts, or delivery evidence.

## Truth Hierarchy

```text
Behavior promise -> accepted spec or active change contract
Runtime fact     -> code, tests, schema, migration, configuration
Delivery proof   -> active contract's artifact location
Process state    -> loop/CURRENT.md, gate report, VERIFIERS.md
Module map       -> RepoWiki summaries linked to the above sources
```

When code and a contract disagree, mark the difference and cite both. Do not silently decide which
behavior is accepted.

## Suggested Shape

Create only pages with real navigation value; do not generate the entire repository by default.

```text
repowiki/
  README.md
  meta/repowiki-metadata.json
  content/
    Project Overview.md
    Quick Start.md
    Architecture/
      System Architecture.md
      Backend Architecture.md
      Frontend Architecture.md
      Interactions And Data Flow.md
    Core Modules/
      Core Modules.md
      <module>.md
    API.md
    Database.md
    Test Strategy.md
    Development Tools.md
    Deployment And Operations.md
```

The project-root `repowiki/README.md` is the maintained navigation page. This file only defines the
template and update rules.

## Page Contract

```text
# Title
Referenced files: clickable code, test, contract, and artifact links
Scope: what this page covers and excludes
Summary: one human-readable conclusion
Architecture/flow: Mermaid when useful
Core behavior and data contracts
Tests and evidence
Extension points and common traps
Source labels: code | test | contract | artifact | inference
```

Prefer concise, traceable prose. Do not paste large code blocks, transient logs, credentials, or
unsupported inference.

Update RepoWiki when a unit changes important architecture, public interfaces, persistence, major
user flows, or repeatedly causes module-understanding cost. Ordinary small fixes do not require it.
