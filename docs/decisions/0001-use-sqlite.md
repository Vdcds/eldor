# ADR 0001: Use SQLite for local structured data

Accepted for Phase 1. Eldor works without an account and needs durable library metadata, progress, collections, annotations, bubble regions, and import records. `expo-sqlite` supplies one local relational store with migrations and foreign-key constraints. Tiny ephemeral interface state may use focused stores later. Web persistence is deferred until the Expo SQLite WASM setup is configured and tested.
