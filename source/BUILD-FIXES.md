# Build system fixes

Approved items only. No app code, CSS, layout or feature was changed.
Proof at the end: the build still produces the live files byte for byte.

## 1. package.json, new
Before: none. Dependencies were whatever happened to be installed, and
the README told people to install "react react-dom esbuild", which today
resolves react 19.3.1, not the 18.3.1 the app was built and tested with.
After: react 18.3.1, react-dom 18.3.1, esbuild 0.28.2, typescript 5.9.3,
@types/react 18.3.33, @types/react-dom 18.3.7, all exact, plus scripts
build, build:preview, build:root and typecheck.

## 2. package-lock.json, new
Before: none, so no two machines installed the same tree.
After: 18,450 bytes, the exact tree that built the live file. npm ci now
reproduces it.

## 3. inline-pv8.mjs, line 67
Before: fs.writeFileSync('/downloads/dekho-preview8.html', html);
After:  fs.mkdirSync('out/preview', { recursive: true });
        fs.writeFileSync('out/preview/index.html', html);
The build no longer depends on a folder that exists on one machine.

## 4. inline-root-v10.mjs, line 67
Before: fs.writeFileSync('/downloads/dekho-root-v10.html', html);
After:  fs.mkdirSync('out', { recursive: true });
        fs.writeFileSync('out/index.html', html);

## 5. src/analytics.tsx, lines 2 and 3
Before: the same import written twice, which tsc reports as four
duplicate identifier errors.
After: one import. esbuild had been merging them, so the bundle is
unchanged, which the byte comparison below proves.

## 6. tsconfig.json, new
Before: no type checking was possible at all.
After: strict, jsx react-jsx, a path mapping for @instinct/files to
shim.tsx, and the same ES2020 target the build uses.

## 7. src/assets.d.ts, new
Before: TypeScript could not resolve the two CSS side-effect imports.
After: one line, declare module '*.css'.

## 8. "use strict" strip in both inline scripts
Before: with the new toolchain esbuild prefixes the bundle with
"use strict", 13 bytes, because the source is ESM. The live file has
never had it.
After: both scripts strip that prefix, with a comment explaining it.
Without this the output differed by 13 bytes; the app code was identical.
Decision for you later: keep the strip, or adopt strict mode on purpose
and re-verify the app.

## Proof the output is unchanged
npm run build:preview  -> 797,048 bytes
SHA-256 f7b620711f177869ed8e51bfcbaa902ccae9ccfc0b07125829b4e8b75be0f61
npm run build:root     -> 797,189 bytes
SHA-256 3e3e856484b1a2a098664eddcde97500d89ec30d262989b235303102edd92345
Both identical to the live files.

## What the type check says now
It runs, and it reports 6 errors in three groups. I stopped on all three
because each fix changes something you told me to leave, or changes
behaviour:
- src/App.tsx lines 1395, 1483, 1559: the snackbar function takes an
  object, but three screens call it with a plain string. At runtime those
  three messages render blank, because spreading a string gives no text.
  Fixing the types properly means either accepting a string in the
  snackbar or changing the three call sites, and both change behaviour.
- src/App.tsx line 1547: createdAt read on a type that has no such field.
  Cosmetic, you asked me to leave it.
- src/i18n.ts line 230: duplicate key "new". Cosmetic, you asked me to
  leave it.
So: build passes, type check runs, type check does not pass yet.
