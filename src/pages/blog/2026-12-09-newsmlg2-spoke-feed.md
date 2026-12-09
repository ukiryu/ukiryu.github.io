---
layout: ../../layouts/BlogPostLayout.astro
title: Ukiryu now publishes a NewsML-G2 news feed
date: 2026-12-09
description: This site now publishes news posts and emits a static NewsML-G2 feed at /news-data/newsml.xml for ingestion by the Ribose network hub.
authors:
  - Ukiryu
---

The Ukiryu website now includes a blog section for project news and updates, alongside a static, machine-readable NewsML-G2 feed at `/news-data/newsml.xml`.

Each dated post in the blog generates a corresponding NewsML-G2 article package under `/news-data/articles/` with canonical links pointing back to its URL on `https://www.ukiryu.com/blog/`.

The Ribose network hub ingests this feed at build time so updates published here can be syndicated across the network with attribution back to this site.
