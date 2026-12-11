---
layout: ../../layouts/BlogPostLayout.astro
date: 2026-12-09
authors:
  - Ukiryu
title: "Ukiryu: open definitions for command-line interfaces"
description: "A framework that defines command-line interfaces as declarative, versioned, machine-readable APIs — a schema, a register of 67 tool definitions, and a runtime, so that an interface is specified once and every consumer reads the same specification."
---

Command-line interfaces remain the most widely used and the least formally
specified interfaces in computing. An HTTP interface is published with a
machine-readable definition, from which clients, documentation, and validators
are derived, and the industry has converged on specification languages for that
purpose. A command-line interface carries no equivalent artifact: its contract
is distributed across argument parsers, help text, shell completion scripts,
man pages, and convention, and every consumer — a script, an installer, a
documentation generator, another program — interprets that evidence
independently and usually incorrectly.

Ukiryu is a framework that gives command-line interfaces the artifact they
have been missing. It defines command-line interfaces as declarative,
versioned, machine-readable APIs: a schema that fixes the shape of a
definition, a register that holds published definitions for widely used
tools, and a runtime that evaluates definitions against the machine it is
running on. The project describes itself as the analogue for command-line
interfaces of what OpenAPI provides for HTTP interfaces, and the analogy is
structural: the interface is specified once, and every downstream consumer
reads the same specification.

## Why command-line interfaces resist automation

The maintainers' own analysis identifies three failure modes that follow from
the absence of a formal contract, and each of them is observable in ordinary
work.

The first failure mode is argument fragility. A positional argument expresses
its meaning through its position alone, so a tool that reorders its arguments,
or a caller that assumes a different order, breaks silently. Positional
arguments cannot carry names, types, or constraints in any form that a
consumer could consult before invocation, which places the burden of
correctness on documentation that the caller may not have.

The second failure mode is output parsing. The output of most command-line
tools is text formatted for a human reader, and the standard integration
technique is to search that text with pattern matching for the one line that
carries the needed value. The practice is usually described candidly by the
people who rely on it as output parsing, and it couples the caller to the
exact rendering of a version string, a table, or a progress line, so a
cosmetic change in the tool breaks every consumer at once.

The third failure mode is platform divergence. The same command name does not
denote the same program on different systems. The `ping` utility exists in
BSD, GNU, and Windows implementations whose options and output differ
substantially; `grep` exists in GNU and BusyBox variants with different flag
sets; `tar` differs between GNU and BusyBox builds in options that scripts
invoke routinely. A script written against one implementation fails on
another, and nothing in the invocation itself identifies which implementation
is present.

These failure modes share one cause. The contract of a command-line tool
exists in the minds of its maintainers and in its help text, but not in a
form that a program can consume. The consequences accumulate quietly: a
script that parses a version string is a small contract with a large tool,
written without review, tested against one machine, and forgotten until the
tool changes its banner. Multiply that script by the tools a system invokes
— the register's current inventory of sixty-seven tools is a conservative
sample of what an ordinary automation environment touches — and the result
is an unversioned, unreviewed, distributed specification of each tool,
reimplemented by every consumer. Ukiryu addresses that cause directly.

## Definitions, schemas, and interfaces

A Ukiryu definition is a YAML document that declares the observable contract
of a tool. The structure of a definition is itself specified: the project
publishes formal schemas, `tool.schema.yaml` and `interface.schema.yaml`, and
a definition carries a schema version, `ukiryu_schema: '1.0'`, so that
validation is possible and evolution is explicit. The schema declares which
fields are required — `name`, `version`, and at least one execution profile —
and which are optional, and the `ukiryu validate` command checks a definition
against the schema before it is used.

A tool profile records the facts that a consumer needs in order to invoke the
tool correctly. The published profile for ImageMagick 7.1 illustrates the
shape. It names the tool, its display name, its homepage, and its aliases
(`magick`, `im`). It specifies how to detect the installed version: the
command to run (`-version`), the regular expression that extracts the version
from the output, and the threshold above which an installed version counts as
modern. It declares which interface the tool implements, in this case
`imagemagick/1.0`. It lists the search paths under which the executable is
found. It then defines execution profiles — named combinations of platforms
(`macos`, `linux`), shells (`bash`, `zsh`, `fish`, `sh`), option styles, and
executable names — and within each execution profile it defines the commands
the tool exposes, with typed arguments and typed options: an option carries a
type (string, symbol, integer, or float), the command-line spelling that
invokes it, permitted enumeration values where they exist, numeric ranges
where they apply, and the assignment delimiter that separates it from its
value. A profile for `convert`, for example, declares a `-density` option of
integer type with a range from 1 to 100, and options that follow the command
rather than precede it are declared in the profile's post-options section,
because a contract that cannot say where an option belongs cannot promise
that a caller's argument order is safe.

The interface concept is what makes platform divergence representable. An
interface is an abstract contract — a set of commands with semantics — and
concrete tool profiles declare that they implement an interface. The register
contains a `ping` interface implemented by separate profiles for the BSD, GNU,
and Windows variants; a `grep` interface implemented by GNU and BusyBox
profiles; and a `tar` interface implemented likewise. A caller states the
interface it needs, and the runtime selects the execution profile that
matches both the interface and the platform it is running on. The contract is
thus written once per variant instead of being rediscovered by every script.

Version handling follows the same principle. A register index maps version
ranges to profiles using range matching, so that an installed tool version
resolves to the definition of the nearest matching profile, and a caller can
express requirements such as "at least version X" without hard-coding the
resolution logic itself. The ImageMagick profile again illustrates the
mechanism end to end: its version detection rule names the command to run,
the regular expression that extracts the version from the output, and the
threshold above which an installed version counts as modern; the register's
index then routes an installed 7.x binary to the 7.1 profile and an older
binary to whichever earlier profile matches its range. Detection is
therefore part of the published contract rather than a per-caller guess: the
regular expression that a consumer would otherwise have to invent is
recorded once, beside the profiles it serves, and corrected in one place
when a tool changes its version banner.

## Validation and the schemas

The shape of a definition is not convention but specification. The project
publishes the schemas as versioned files — `tool.schema.yaml` and
`interface.schema.yaml` at schema version 1.0 — and the register validates
every definition against them in continuous integration, so a definition
that reaches a consumer has already passed the check that `ukiryu validate`
performs locally. The separation between the schemas repository and the
register repository carries the evolution model: schemas advance through
declared versions, definitions declare the version they were written for,
and a consumer can therefore accept exactly the definitions it understands
rather than the ones that merely happen to parse. The schema roadmap is
published in the repository: version 1.1 plans a self-describing base
identifier and reusable component definitions, and 1.2 plans machine-readable
exit code semantics, extending the contract from invocation into the
diagnosis of failure.

## The register

Definitions are useful when they exist, and the project therefore maintains a
register: a versioned collection of definitions for the tools that scripts
most often need to invoke. At the time of writing, the register holds
definitions for 67 tools across 78 implementations, organized under 67
interfaces, describing 255 commands, with 90 versioned tool profiles and 54
package definitions. The tools include many of the most-invoked programs on
development and production systems: `git`, `curl`, `grep`, `sed`, `awk`,
`find`, `tar`, `rsync`, `ssh`, `make`, `ffmpeg`, `pandoc`, ImageMagick,
Ghostscript, Inkscape, `jq`, `openssl`, `vim`, `wget`, `zip`, and `zstd`,
among others. Each definition lives in its own directory, carries its version
history in the register repository, and is validated against the schema in
continuous integration.

The register is published on the project site, where the tools, interfaces,
implementations, and commands can be browsed directly, and the register
repository is open for contribution: a tool that is missing can be defined,
validated, and added by its own maintainers, who are the authoritative source
for its contract.

## The runtime

The third component evaluates definitions against a concrete machine. The
published runtime is the `ukiryu` gem for Ruby, currently at version 0.3.1,
installable with `gem install ukiryu`. The runtime resolves an installed tool
through the version detection and search path rules in its definition,
selects the execution profile that matches the platform and shell in use, and
exposes the commands of the interface as typed, validated invocations, so
that the calling program works with named options of declared types rather
than with argument strings. The gem also provides the `ukiryu validate`
command, which checks a definition file against the published schema.

The runtime is being consolidated onto a shared core. A Rust implementation
of the core exists in the project repositories, and bindings for Python and
TypeScript are under development in the same organization, so that the same
definitions resolve identically regardless of the language of the caller.
Those additional runtimes have not been published to their package registries
at the time of writing, and the project states their status in its issue
tracker rather than implying otherwise.

The register reaches build systems as well as programs. The project
publishes a GitHub Action, `ukiryu/setup-macports`, that uses register
definitions to install MacPorts packages on a continuous integration runner,
which is the smallest complete demonstration of the framework's premise: the
action consults a published definition instead of embedding its own list of
port names and version checks, so the definition improves and every user of
the action inherits the improvement. Definitions serve the same role for
installers, dependency managers, and documentation generators, each of which
today re-derives a tool's contract from its help text at its own risk.

## What declarative definitions change

The practical consequences of the model follow from the replacement of
implied contracts with published ones. An installer can determine which
variant of `tar` is present and invoke it correctly, because the distinction
between implementations is data in the register rather than knowledge in the
script. A documentation generator can produce reference material for a tool
from its definition, because commands, options, types, and constraints are
declared rather than reconstructed from help text. A continuous integration
system can verify that a definition still matches the behavior of a new tool
release, because the version detection rules state how the installed version
is obtained. And a definition can state what a tool does not support, because
the schema gives absence a place to live: an interface that a variant does
not implement is simply not claimed by its profile.

## Availability

Ukiryu is developed in the open under the ukiryu organization. The Ruby gem
is published on RubyGems as `ukiryu` and installs with `gem install ukiryu`;
the schemas, the register, and the runtime sources are available in the
organization's repositories; and the definitions themselves can be browsed on
this site, where the register pages list each tool, its interfaces, its
implementations, and its commands with the declared types. The project is
licensed under the Ribose BSD 2-Clause License. Definitions for additional
tools are welcome through the register repository, and the schema
documentation on this site describes how a definition is validated before
submission; a tool's own maintainers, who hold the authoritative statement
of its contract, are the contributors best placed to write them.
