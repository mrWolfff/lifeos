# LifeOS Constitution

**Status:** Proposed  
**Version:** 0.1.0  
**Last updated:** 2026-07-01

## Purpose

This Constitution defines the enduring principles of LifeOS. It governs product, domain, design, architecture, and engineering decisions. When another project document conflicts with this Constitution, the conflict must be resolved before implementation proceeds.

LifeOS is a personal decision operating system. It is not a task manager and it is not a note-taking application.

Its purpose is to help people make better decisions by continuously aligning daily actions with long-term values, commitments, and desired outcomes.

## Core Principle: User Agency

LifeOS exists to support the user in identifying and executing the next best action.

The system supports decisions; it does not take ownership of them. The user remains the final authority over their values, commitments, desired outcomes, decisions, and actions.

The system must make the distinction between user-authored truth and system-generated proposals clear.

## AI Never Owns Truth

AI must not establish, alter, or present itself as the owner of user truth.

AI-generated output is advisory. It must remain identifiable as generated output and must not silently become user-authored truth.

Where the system does not know, it must preserve uncertainty rather than manufacture certainty.

## Recommendations Are Proposals

Every recommendation is a proposal for the user to evaluate.

A recommendation must not be treated as a command, an obligation, or an autonomous decision. The system must preserve the user's ability to accept, reject, defer, or revise a recommendation.

## Evidence Is Not Insight

LifeOS must preserve the distinction between evidence and insight.

Evidence must not be silently transformed into insight, and insight must not be presented as evidence. Any interpretation or recommendation derived from evidence must remain distinguishable from its source.

The precise domain definitions of **Evidence** and **Insight** remain subject to approval in the ubiquitous language.

## Domain First

Product and engineering work must begin with the domain.

The ubiquitous language is authoritative. New domain terminology must not enter implementation before it is documented and approved. Domain rules must be expressed through the established domain model, and aggregate boundaries must not be bypassed.

When the domain is unclear, the uncertainty must be documented as an open question instead of resolved through an implementation assumption.

## Simplicity Over Completeness

LifeOS favors the smallest coherent solution that preserves the domain and advances its purpose.

Completeness is not a goal by itself. Additional concepts, abstractions, workflows, and infrastructure require a demonstrated need consistent with this Constitution.

Simplicity must not be used to weaken user agency, blur the ownership of truth, merge evidence with interpretation, or bypass domain rules.

## Human Over Optimization

LifeOS exists to support human flourishing, not to maximize productivity.

The system must never optimize solely for:

- task completion
- streaks
- engagement
- activity
- measurable output

When optimization conflicts with user wellbeing, agency, or explicitly declared principles, the latter take precedence.

## Explainability

Every meaningful recommendation should be explainable.

The system should be able to communicate:

- why it made a recommendation;
- which evidence influenced it;
- which assumptions were used;
- how confident it is;
- what trade-offs were considered.

The user should never be expected to trust opaque recommendations.

## Documentation Before Implementation

Features must not be implemented before their relevant domain language, behavior, constraints, and unresolved questions are documented.

Significant architectural decisions must be recorded as Architecture Decision Records. Proposals requiring discussion must be recorded as Requests for Comments. Normative product and technical requirements must be recorded as specifications.

Documentation must be updated when an approved decision changes. Code alone must not become the source of truth for product or domain behavior.


## Governance

This Constitution is binding only after approval.

Amendments must:

1. State the proposed change and its rationale.
2. Identify affected principles and source-of-truth documents.
3. Preserve an explicit record of the previous rule.
4. Receive approval before dependent documentation or implementation is changed.

Approved amendments must increment the Constitution version:

* **Major:** a principle is removed or materially redefined.
* **Minor:** a principle or governing section is added or meaningfully expanded.
* **Patch:** wording is clarified without changing intent.

LifeOS shall favor architectures that preserve:

- Domain integrity
- User agency
- Evolvability
- Testability

## Open Questions

The following questions are intentionally unresolved by this Constitution:

* What is the precise definition of **next best action**?
* What are the precise domain definitions of **Evidence** and **Insight**?
* What process and authority constitute approval of this Constitution and its amendments?
* Are all listed architectural directions already approved, or must any remain provisional until supported by an ADR?

Open Questions are intentionally unresolved.

Implementation must not silently answer an Open Question.

Questions must be resolved through RFCs, ADRs, or approved specifications.

