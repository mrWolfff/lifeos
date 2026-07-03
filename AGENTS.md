# LifeOS Engineering Guide

## Mission

LifeOS is a decision-support system, not a productivity app.

## Core Philosophy

The system exists to help users identify and execute the next best action.

## Principles

- Domain First
- Simplicity over Completeness
- User Agency
- AI never owns truth
- Evidence != Insight
- Recommendations are proposals

## Architecture

- Modular Monolith
- Domain Driven Design
- Event-driven inside the monolith
- Java 21
- Spring Boot
- PostgreSQL
- Next.js
- Tailwind

## Documentation

Before implementing any feature:

1. Read the Constitution.
2. Read the ADRs.
3. Read the RFCs.
4. Update documentation when architecture changes.

## Coding Standards

...

## Forbidden

- Do not introduce concepts not present in the ubiquitous language.
- Do not bypass aggregates.
- Do not create new domain terminology.
- Do not implement features before the documentation exists.

...