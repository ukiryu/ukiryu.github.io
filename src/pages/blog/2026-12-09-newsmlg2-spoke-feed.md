---
layout: ../../layouts/BlogPostLayout.astro
date: 2026-12-09
authors:
  - Ukiryu


title: "Ukiryu: open definitions for command-line interfaces"
description: "A framework for defining command-line interfaces as declarative APIs — open definitions for CLI tools."
---

HTTP interfaces have a specification language on which the industry agrees: an
interface is defined once, and clients, documentation, and validators follow
from that definition. Command-line interfaces have not had an equivalent;
their contracts are encoded in argument parsers, help text, and convention,
and each consumer interprets them independently.

Ukiryu is a framework for
defining command-line interfaces as declarative APIs — open definitions for
CLI tools, so that the interface is specified once and every downstream
consumer reads the same specification.

Ukiryu is developed in the open under
the ukiryu organization, and the definitions, sources, and documentation are
available on this site and in the repository.
