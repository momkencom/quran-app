# Quran App

An Arabic-first, offline-first Holy Quran application for Android and iOS, built with Expo, React Native, and TypeScript.

## Product principles

- Quran text is bundled for offline reading and must remain byte-for-byte faithful to its licensed source edition.
- No Quran verses are generated or manually retyped.
- Reading position, bookmarks, and preferences are stored locally first.
- Audio recitations and tafsir editions are optional downloadable content packs.
- Arabic RTL is the default; English and LTR are supported.

## Stack

- Expo SDK 58 + React Native + TypeScript
- Expo Router
- Expo SQLite for persistent local data

## Development

```bash
npm install
npx expo install --fix
npx expo start
```

## Quran text provenance

The planned Uthmani text edition is Tanzil Quran Text (Uthmani, Version 1.1). It must be distributed verbatim, with the full copyright notice and a visible source link to https://tanzil.net. The text must not be modified. See `NOTICE.md` and the Tanzil text license before adding or redistributing Quran data.

## Project status

Initial application foundation. The Quran dataset is intentionally not bundled until its source artifact, checksum, edition metadata, and verse-count validation have been verified.
