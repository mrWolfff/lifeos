# LifeOS Product Scope

**Status:** Draft

## Purpose of This Document

This document defines the boundary of LifeOS: the problems the product intentionally addresses and the problems it intentionally leaves to other tools.

It is not a feature list, requirements document, architecture document, or technical specification. The [LifeOS Constitution](../constitution.md) and [Product Vision](vision.md) govern this scope.

## Product Scope

LifeOS is responsible for personal decision support where a user needs to connect a daily action with their long-term values, commitments, and desired outcomes.

The product boundary includes problems in which:

- what matters to the user is disconnected from what is immediately visible;
- the user needs support deciding what deserves attention next;
- evidence may inform a decision but must remain distinct from insight;
- a recommendation can help the user evaluate a possible action;
- the reasons, evidence, assumptions, confidence, or trade-offs behind a meaningful recommendation need to be understood;
- the user needs to accept, reject, defer, or revise a proposal while remaining the final authority over the decision; or
- the user needs support executing a chosen next best action without transferring ownership of that action to the system.

LifeOS is responsible for preserving alignment, agency, and explainability within these scenarios. It supports judgment rather than obedience and explanation rather than opaque automation.

LifeOS is not responsible for deciding what the user must value, which commitments the user must make, or which desired outcomes the user must pursue. Those remain the user's authority.

## Out of Scope

The following problems are outside the responsibility of LifeOS and should not become product goals:

### General-Purpose Task Management

LifeOS does not aim to be the system in which every task is recorded, organized, or managed. Task managers should continue to solve general-purpose task management and task-completion workflows.

An action may be relevant to a decision supported by LifeOS. That relevance does not make comprehensive task management part of the product boundary.

### General-Purpose Note Taking

LifeOS does not aim to be the system in which every piece of information is captured, organized, or retrieved. Note-taking applications should continue to solve general-purpose information capture and retrieval.

Evidence may be relevant to decision support. That relevance does not make comprehensive note taking part of the product boundary.

### Autonomous Decision-Making

LifeOS does not make decisions on the user's behalf. It must not convert a recommendation into a command, obligation, or autonomous decision.

AI must not establish, alter, or claim ownership of the user's truth. Uncertainty must remain visible rather than being replaced with invented certainty.

### Productivity Optimization as an End

LifeOS does not exist to maximize task completion, streaks, engagement, activity, or measurable output. It must not treat these measures as substitutes for user wellbeing, agency, or declared principles.

### Opaque Recommendations

LifeOS does not ask the user to trust meaningful recommendations that cannot be explained. Convenience does not justify hiding relevant evidence, assumptions, confidence, or trade-offs from the user.

### Complete Support for Every Part of Life

LifeOS does not assume responsibility for every kind of decision or every part of a user's life. The long-term vision is directional, not a claim of universal or complete coverage.

## First Product Boundary

The first product exists to validate the product hypothesis, not to realize the complete long-term vision.

It is bounded to the smallest coherent expression of personal decision support that can test whether LifeOS helps an individual connect daily actions with long-term values, commitments, and desired outcomes while preserving agency and explainability.

The first product intentionally excludes:

- replacement of general-purpose task managers;
- replacement of general-purpose note-taking applications;
- support for every kind of decision or every part of a user's life;
- autonomous decisions or actions on the user's behalf;
- ownership or alteration of user-authored truth;
- recommendations presented as commands or obligations;
- opaque recommendations;
- optimization for task completion, streaks, engagement, activity, or measurable output; and
- completeness pursued beyond what is necessary to validate the product hypothesis.

The exact decision-making scenarios included in the first product have not yet been approved. This document therefore does not select a profession, life stage, working method, or narrower group of individual users.

The first product must validate, rather than assume:

- that the target user experiences a meaningful disconnect between daily actions and long-term values, commitments, or desired outcomes;
- that decision support can reduce that disconnect;
- that the user finds explainable recommendations useful when deciding what deserves attention next;
- that the user can retain clear authority when evaluating system-generated proposals; and
- that success can be evaluated without reducing alignment to productivity measures alone.

## Future Expansion

Future versions may broaden the range of decisions, daily actions, and evidence within the LifeOS boundary only when the expansion:

- addresses the product problem defined in the Product Vision;
- has demonstrated relevance to users within the intended scope;
- preserves the user's authority over values, commitments, desired outcomes, decisions, and actions;
- keeps evidence, insight, and system-generated proposals distinguishable;
- provides appropriate explanation for meaningful recommendations;
- supports human flourishing rather than optimization alone;
- remains simpler than a more complete solution unless additional complexity is demonstrably necessary; and
- is documented and approved before implementation.

An adjacent problem does not belong in LifeOS merely because it is convenient to include. If an existing tool already solves that problem and LifeOS adds no decision-support value consistent with its purpose, the problem should remain with that tool.

Future expansion must not turn LifeOS into a general-purpose task manager, note-taking application, autonomous decision-maker, or productivity optimizer. A change that requires redefining those boundaries requires reconsideration of the governing documents rather than an ordinary scope decision.

## Scope Decision Principles

Future contributors should evaluate a proposed addition using the following questions:

1. Does it address a personal decision in which daily action needs to remain aligned with long-term values, commitments, or desired outcomes?
2. Does it support the user's judgment, or does it replace that judgment?
3. Does it strengthen the user's understanding of a meaningful recommendation?
4. Does it preserve the distinction between user-authored truth and system-generated proposals?
5. Does it preserve the distinction between evidence and insight?
6. Can the user remain free to accept, reject, defer, or revise the proposal?
7. Does it support human flourishing, or does it optimize only for completion, streaks, engagement, activity, or measurable output?
8. Is LifeOS the appropriate product to solve this problem, or should a task manager, note-taking application, or another tool retain responsibility?
9. Is it necessary for the current product boundary, or does it pursue completeness without a demonstrated need?
10. Are the relevant domain language, behavior, constraints, and unresolved questions documented and approved?

A proposed addition belongs in LifeOS only when it is consistent with the Constitution and Product Vision, clearly serves the LifeOS product problem, and does not absorb a responsibility better left to another tool.

When the answer is uncertain, the proposal remains outside the approved scope until the uncertainty is documented and resolved. Implementation must not silently decide scope.

## Open Questions

- Which narrower group of individual users, if any, should the first product serve?
- Which decision-making scenarios belong inside the first product boundary?
- Which parts of the long-term vision must the first product demonstrate to validate the product hypothesis?
- How will the project evaluate whether the first product improves alignment without relying solely on productivity measures?
- What is the precise approved meaning of **next best action**?
- What are the precise approved meanings of **Evidence** and **Insight**?
- Beyond task managers and note-taking applications, which categories of existing tools should explicitly remain outside the LifeOS boundary?

