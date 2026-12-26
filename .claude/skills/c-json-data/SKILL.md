---
name: c-json-data
description: "Reference and patterns for the JSON data files in server/data of the site8 monorepo, and the services that read and write them (BaseDataService, FileService, FilePath, ServiceFactory). Use when asked to read or write a server/data file, add a data service or an endpoint that persists data, look up what files and fields exist, generate IDs, add validation, or avoid known pitfalls (whole-file overwrites, writes outside the file lock, schemas that strip fields, duplicate IDs). Trigger phrases: 'add a data file', 'save to JSON', 'new service', 'new endpoint', 'what fields does', 'pages.json', 'places.json', 'tests.json', 'images.json', 'next id'."
argument-hint: "Describe the data you need (e.g. 'add a quotes endpoint', 'fields in places.json', 'save a test item')"
---

# site8 JSON Data Reference

The server has no database. Data lives in JSON files in `server/data/`, plus page bodies as text files in `server/data/pages/`. Services read the whole file, change it in memory and write the whole file back. Services live in `server/src/feature/<domain>/`, request handlers next to them, and routers in `server/src/app/routes/`.

---

## Service Pattern

```ts
import type { Places } from '@site8/shared';

import FilePath from '../../lib/filesystem/FilePath.js';
import { BaseDataService } from '../../services/BaseDataService.js';

export class TravelService extends BaseDataService<Places> {
  public constructor() {
    super({
      filePath: FilePath.getDataDir('places.json'),
    });
  }
}
```

`BaseDataService<T>` (`server/src/services/BaseDataService.ts`) takes `filePath` and, optionally, `validationSchema`, `enableCache` (default `false`), `cacheTTL` (default 5000 ms), `defaultMetadata` and `serviceName`. It gives you `getItems()`, `getNextId()`, `writeData(data)`, `listDuplicates()`, `fixAllEntries(fn)`, `invalidateCache()`, `refreshCache()`, and the protected `readFile()` and `writeFile()`. It delegates to:

| File | Does |
| --- | --- |
| `BaseDataService.fileOperations.ts` | `readValidatedDataFile` (cache, read, validate) and `writeValidatedDataFile` (validate, write, invalidate cache) |
| `BaseDataService.items.ts` | `getItemsArray`, `getNextIdFromItems`, `findDuplicateIds` on `data.items` |
| `BaseDataService.naming.ts` | Service name for logs: explicit name, else class name, else file name |
| `CacheManager.ts` | One cached copy per service instance, with a TTL |
| `DataValidator.ts` | Runs the Valibot schema; throws `ValidationError`; adds `defaultMetadata` when `metadata` is missing |
| `ErrorHandler.ts` | Logs and rethrows (see pitfall 6) |

Files on disk go through `FileService` (`server/src/lib/filesystem/FileService.ts`): `readFile<T>(path, schema?)`, `writeFile(data, path)`, `writeFileSync`, `getFile`, `getDataFile(name)`, `createFolder`. Build paths with `FilePath` (`server/src/lib/filesystem/FilePath.ts`): `getDataDir('x.json')`, `getPagesDir('page1-en.txt')`, `getDataDirAbsolute()`, `getImageDirAbsolute()` (`client/public/images`).

Get services through `server/src/utils/ServiceFactory.ts`, never with `new` in a handler. It keeps one instance of each (`getPagesService()`, `getTravelService()`, `getImagesService()`, `getTestsService()`, `getFileService()`, …). The container itself is not exported, so tests cannot reset it; test pure functions instead (see `server/src/**/*.test.ts`).

`PagesService` (`server/src/feature/pages/PagesService.ts`) is the smallest subclass: a constructor and a `fixAllEntries` override that runs `cleanUpData` from `@site8/shared` on every page.

---

## ⚠️ Critical Pitfalls

### 1. Every Write Replaces the Whole File, So Lock the Read and the Write

`FileService.writeFile` writes `JSON.stringify(data, null, 2)` over the file. There is no temporary file and no merge, so a crash mid-write can leave a truncated file, and two overlapping read-change-write cycles would lose one change. `withFileLock(path, change)` (`server/src/lib/filesystem/fileLock.ts`) prevents that by queueing changes per file, within one server process.

Several writers share files:

- `tests.json`: `TestService`, `TestsService`, `TestsGroupsService` and `TestsSectionsService`, each its own instance.
- `images.json`: `ImagesService.writeData`, plus `ImageService` and `ImagesApiService` writing through `FileService` directly.

Run the whole read, change and write inside the lock: `this.withWriteLock(async () => …)` in a `BaseDataService` subclass, as `TravelService` and `TestService` do, or `withFileLock` elsewhere, as `ImageService` does. Do not call one locked method from inside another on the same file; the inner one waits forever.

`writeData()` does not take the lock itself. These writers do not use it yet: `ImagesService`, `ImagesApiService.deleteImageEntry`, the entry update in `ImagesApiService`, and `BaseDataService.fixAllEntries`.

### 2. The File Must Already Exist

The path guard calls `realpathSync` on the target, which throws for a missing file. `writeFile` cannot create a new data file: create it by hand first, for example:

```json
{
  "metadata": { "title": "Quotes" },
  "items": []
}
```

### 3. Path Traversal Guard

`readFile`, `writeFile`, `writeFileSync` and `getFile` resolve the path with `realpathSync` and refuse it unless it starts with the real `server/data` path. `getDataFile` also strips directories with `path.basename`. Notes:

- The check is a plain `startsWith` with no trailing separator, so a sibling folder named `server/data-something` would pass. Never build a data path from request input; use a fixed file name.
- `PageFileService` (`server/src/feature/page/PageFileService.ts`) uses `fs/promises` directly, without the guard. It is safe only because the name is built from a numeric ID: `page<id>-en.txt`.
- `FilePath` finds the app root by the first `server` in the module path. A parent folder with `server` in its name breaks every path.

### 4. Validation Is Optional, and Schemas Strip Fields

No service passes `validationSchema` today, so data is cast to `T` unchecked. When you add one, use a Valibot schema from `@site8/shared`, but check it against the real file first:

- `v.object` drops keys it does not list. `readFile` returns the schema's output, so the next `writeData` saves the file without those keys. `PlaceSchema` would drop `latitude`, `longitude` and `continent` from `places.json` (it names them `lat`/`lon`).
- The shared schemas do not match all the data today:

| Schema | Fails on |
| --- | --- |
| `PlaceSchema` | 1 of 36 places: an image entry without `id` |
| `PageSchema` | 127 of 304 pages: `create_date`/`edit_date` are ISO strings but the schema wants `v.date()`; 16 parent refs use `id: 0` but `ParentSchema` requires ≥ 1 |
| `TestSchema` | 21 of 367 items: `comments` is an array, schema wants a string |
| `ImageSchema`, `TestGroupSchema`, `TestSectionSchema`, `MetadataSchema` | Pass, but `ImageSchema` drops `hide` and `originalFolder` |

Use `v.looseObject` for a file-level schema when the file has fields you do not model, and run the schema over the whole file before turning it on.

### 5. getNextId Is max + 1, and IDs Are Not Unique

`BaseDataService.getNextId()` returns the highest `items[].id` plus one (1 for an empty list). It looks only at `items`, not at `groups`, `sections`, `channels` or `artists`. Other generators differ:

- `ImagesService.getNextId()` uses `getNextId` from `@site8/shared`, which fills the first gap, so a deleted ID is reused.
- `TestService` computes its own max + 1 in `testServiceHelpers.ts`.
- `ImagesService.fixIndex()` renumbers every image 1..n, which breaks the image IDs stored in `places.json`.

Existing files already contain duplicate IDs: `music.json` (107 repeats), `bookmarks.json` (3), `cool.json` (1), `places.json` (1). Use `listDuplicates()` before relying on `find(x => x.id === id)`.

### 6. Errors Throw, Wrapped Twice

`ErrorHandler.handle` logs and always throws (`never`): `Error <operation> for <Service>: <message>`, with the original as `cause`. `readFile` wraps once and `getItems` wraps again, so messages nest. Some subclass methods (`TravelService.getAllItems`, `TestService.addItem`) catch and return `undefined`, `null` or `false` instead; check which one you call.

The HTTP helpers in `lib/http/ResponseHelper.ts` do not look at the message: `internalError` always sends 500. For a 400, 404 or 409, check for that case in the handler and call `badRequest`, `notFound` or `conflict`.

### 7. The Cache Is Off, and Per Instance

`enableCache` defaults to `false` and no service turns it on. If you do, remember each service instance has its own cache and only invalidates it on its own writes, so four services over `tests.json` would serve stale data for up to `cacheTTL`. `getItems()` returns the cached object itself; copy before changing it.

### 8. Pages Are Split Across Two Places

`pages.json` holds page metadata and the menu tree (`type`: `root`, `menu` or `page`, with `parentItems`). Page bodies are `server/data/pages/page<id>-en.txt`, read by `PageFileService.getFile(id)`, which returns `""` when the file is missing. There are 304 entries and 236 text files. `GenericService.getItem` joins the two for `/api/generic`. `PageFileService` has `addFile`, `updateFile` and `deleteFile`, but nothing calls them yet.

---

## Key Files

Shape is `{ metadata: { title }, items: [...] }` unless noted. Counts as of December 2026.

| File | Top level | Item fields | Read by | Shared type |
| --- | --- | --- | --- | --- |
| `pages.json` | `metadata`, `items` (304) | `id`, `title`, `to`, `type`, `parentItems[{id, seq, sortBy\|sortby}]`, `create_date`, `edit_date`, `file`, `hasFile`, `url`, `text`, `readability_score`, `reading_time`, `sortby` | `PagesService` → `MenuService`, `GenericService` | `Pages` = `Collection<PageMenu>`; `PageSchema` |
| `places.json` | `metadata`, `items` (36) | `id`, `name`, `description`, `city`, `country`, `continent`, `type`, `tags`, `latitude`, `longitude`, `address`, `images[{id, role, description}]`, `urls[{name, role, url}]`, `official_url`, `bucket_list`, `date`, `parent_id`, `notes` | `TravelService`, `PlacesMenuService` | `Places` = `Collection<Place>`; `PlaceSchema` |
| `images.json` | `items` (434), `metadata` | `id`, `fileName`, `folder`, `title`, `description`, `hide`, `originalFolder`, `src` | `ImagesService`, `ImageService`, `ImagesApiService` | `Images` = `Collection<Image>`; `ImageSchema` |
| `tests.json` | `metadata` (`title`, `version`, `lastUpdated`, `totalItems`), `sections` (30), `groups` (44), `items` (367) | items: `id`, `name`, `groupId`, `tags`, `code[{id, type, content}]`, `comments`, `goal`, `notes`, `status`, `score`, `testDate`; groups: `id`, `name`, `sectionId`, `tags`, `comments`; sections: `id`, `name`, `comments` | `TestService`, `TestsService`, `TestsGroupsService`, `TestsSectionsService` | `TestFile` (= `TestsFile`), `TestFileItem`, `TestFileGroup`, `TestFileSection`; `TestSchema`, `TestGroupSchema`, `TestSectionSchema` |
| `music.json` | `metadata`, `items` (127), `channels` (8) | `id`, `name`, `artist`, `channel`, `url`, `description`, `tags`, `section`, `rating`, `ranking`, `time`, `date`, `comment`, `comments`; one item has a `"rating:"` key typo | nothing | none |
| `items.json` | `metadata`, `artists` (35), `items` (160) | artists: `id`, `name`, `fullName`, `sortName`, `born`, `died`; items: `id`, `artistId`, `title`, `year`, `description`, `location`, `officialWebAddress`, `artisticPeriod` | nothing | none |
| `bookmarks.json` | `metadata`, `items` (65) | `id`, `name`, `url`, `description`, `tags`, `page` | nothing | none |
| `javascriptquestions.json` | `metadata`, `items` (42) | `id`, `question`, `answer[]`, `level`, `url` | nothing | none |
| `cool.json` | `metadata`, `items` (5), `channels` (1) | `id`, `name`, `artist`, `channel`, `description`, `tags`, `url` | nothing | none |
| `photos.json` | `metadata`, `items` (2), `sets` (2) | items: `id`, `name`, `channel`, `albums`, `url`; sets: `id`, `name` | nothing | none |
| `art.json` | `metadata`, `items` (1) | `id`, `name`, `artist`, `year`, `style`, `medium`, `dimensions`, `copies`, `description`, `image-url`, `official-url`, `wikipedia-url`, `versions`, `tags` | nothing | none |
| `articles.json` | `metadata`, `items` (1) | `id`, `name`, `long_title`, `edit_date`, `url`, `images` | nothing | none |
| `bucketlist.json` | `metadata`, `items` (3) | `id`, `name`, `location`, `tags`, `text`, `official_site` | nothing | none |
| `quotes.json` | `metadata`, `items` (1) | `id`, `name`, `author`, `tags`, `text` | nothing | none |
| `pages/page<id>-en.txt` | 236 HTML/text bodies | | `PageFileService` | `PageText` (server `src/types/PageText.ts`) |
| `home-en.txt`, `todo.txt` | Plain text | | nothing | none |

`Collection<T>` (`shared/src/types/Collection.ts`) is `{ items: T[] | undefined; metadata: Metadata }`, and `MetadataSchema` allows `title` (required), `description`, `subtitle`, `version`, `lastUpdated`, `totalItems`. Field names mix camelCase and snake_case; keep whatever the file already uses.

To look at a file without dumping it, print keys only:

```bash
node -e "const d=require('./server/data/places.json');console.log(Object.keys(d), Object.keys(d.items[0]))"
```

---

## Standard Templates

### New data file, service and read endpoint

1. **Data**: create `server/data/quotes.json` with `metadata` and `items` (pitfall 2).
2. **Schema**, in `shared/src/types/Quotes.ts`, then export it from `shared/src/types/index.ts` and run `npm --prefix shared run build`:

   ```ts
   import * as v from "valibot";
   import { MetadataSchema } from "./Metadata.js";

   export const QuoteSchema = v.object({
     author: v.optional(v.string()),
     id: v.pipe(v.number(), v.integer(), v.minValue(1)),
     tags: v.optional(v.array(v.string())),
     text: v.pipe(v.string(), v.minLength(1)),
   });

   export const QuotesFileSchema = v.object({
     items: v.array(QuoteSchema),
     metadata: MetadataSchema,
   });

   export type Quote = v.InferOutput<typeof QuoteSchema>;
   export type QuotesFile = v.InferOutput<typeof QuotesFileSchema>;
   ```

   List every field the file has (pitfall 4).
3. **Service**, `server/src/feature/quotes/QuotesService.ts`:

   ```ts
   import { type QuotesFile, QuotesFileSchema } from '@site8/shared';

   import FilePath from '../../lib/filesystem/FilePath.js';
   import { BaseDataService } from '../../services/BaseDataService.js';

   export class QuotesService extends BaseDataService<QuotesFile> {
     public constructor() {
       super({
         filePath: FilePath.getDataDir('quotes.json'),
         validationSchema: QuotesFileSchema,
       });
     }
   }
   ```

4. **Factory**: in `ServiceFactory.ts`, add `getQuotesService()` to `ServiceContainer` (using `getOrCreate`) and an exported `getQuotesService` wrapper.
5. **Handler**, `server/src/feature/quotes/getItems.ts`:

   ```ts
   import type { Quote } from '@site8/shared';

   import { createCollectionHandler } from '../../lib/http/createCollectionHandler.js';
   import { getQuotesService } from '../../utils/ServiceFactory.js';

   export const getItems = createCollectionHandler<Quote>({
     defaultTitle: 'Quotes',
     getService: getQuotesService,
     handlerName: 'Quotes:getItems',
   });
   ```

   For other GETs use `createGetHandler` or `createGetHandlerWithParams` from `lib/http/genericHandlers.ts`. On error they send 500 with the `errorResponse` you give them.
6. **Router**, `server/src/app/routes/quotesRouter.ts`:

   ```ts
   import { getItems } from '../../feature/quotes/getItems.js';

   import { createSimpleRouter } from './createSimpleRouter.js';

   export const routeConfig = { path: '/api/quotes' } as const;

   export const quotesRouter = createSimpleRouter({
     getItemsHandler: getItems,
     routerName: 'quotes',
   });
   ```

   `server/src/lib/RouterRegistry.ts` registers every `*Router.js` or `*Router.ts` file in the routes folder that exports `routeConfig`. The router export must have the same name as the file (`quotesRouter.ts` exports `quotesRouter`), or it is skipped with a warning. For several routes, use `express.Router()` with `asyncHandler` from `utils/routerUtils.ts`, as in `travelRouter.ts`.

### Endpoints that change data

- Set `mutations: true` in `routeConfig`; the registry then adds the mutation rate limiter.
- There are no generic write handlers; write each one by hand, as `feature/travel/` does (`addItem.ts`, `updateItem.ts`, `deleteItem.ts`, `copyItem.ts`, routed in `travelRouter.ts`). Check the body with `v.safeParse` and an input schema from `@site8/shared` (400 with `v.summarize(result.issues)`), take the ID from the URL, and answer with the `ResponseHelper` helpers (`created` sets `Location` on 201).
- Inside the service: read with `this.getItems()`, build a new object, check for an existing ID, take the ID from `getNextId()`, and save with `this.writeData()`, all inside one `this.withWriteLock` call (pitfall 1). Run `cleanUpData` from `@site8/shared` on a new item to trim strings, drop empty fields and sort keys.

---

## Verify

1. From `server/`: `npm run typecheck`, `npm run lint`, `npx biome check <touched files>`, `npm run build`. After changing `shared/`, run `npm --prefix shared run build` first.
2. Start the built server: `npm start` in `server/`, or `npm run start:server` from the root. It listens on port 3005 by default. `npm run dev` (tsx on the `.ts` sources) also registers every router.
3. Call the endpoint (`curl http://localhost:3005/api/quotes`) and, for writes, compare the data file before and after with `git diff server/data/`. Revert test writes.

Say which of these you could not run.
