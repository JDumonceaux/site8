# Shared components

Material 3 components used across the client. Each folder holds one component or a small family, with its tests (`.test.tsx`) and Storybook stories (`.stories.tsx`) beside it.

The components come from the magic project's Material 3 library. site8 has no Storybook config yet, so the stories are kept but do not run.

## Folders

### Actions and navigation

| Folder                                               | Contents                                                                                                                               |
| ---------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| `button/`                                            | `Button`, `ButtonGroup`, `FabMenu`, `FloatingActionButton`, `PillButton`, `SplitButton`, and `SubmitButton` for forms that use actions |
| `button/icon-button/`                                | `IconButton`, the base for icon-only buttons                                                                                           |
| `button/calendar/`, `favorite/`, `filter/`, `globe/` | Ready-made icon buttons for common actions                                                                                             |
| `link/`                                              | `LinkButton`, `StyledLink`, `StyledNavLink`, `StyledPlainButton`                                                                       |
| `text-link/`                                         | `TextLink`, which renders a route link, an external link or a button                                                                   |
| `menus/`                                             | `Menu` for lists of actions, `PopoverPanel` for custom content                                                                         |
| `toolbar/`                                           | `Toolbar`, docked or floating                                                                                                          |
| `appbar/`                                            | The app bar and its navigation menu                                                                                                    |
| `navigation/`                                        | `NavigationDrawer`, `NavigationRail`                                                                                                   |

### Forms

| Folder         | Contents                                                                                                                                           |
| -------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| `input/`       | `Input` and its types: `Input.Text`, `Input.Select`, `Input.Checkbox`, `Input.Radio`, `Input.TextArea`, `Input.Email`, `Input.Password` and others |
| `input/base/`  | Labels, wrappers, adornments and feedback shared by the inputs                                                                                     |
| `date-picker/` | `DatePicker` and `DatePickerAdornment`                                                                                                             |
| `switch/`      | `Switch`                                                                                                                                           |

### Content and layout

| Folder        | Contents                                                                                                                                                                                                                        |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `layout/`     | `Layout` (the page shell), `PageHeader`, `PageTitle`, `Main`, `Content`, `Footer`, `StickyMenuWrapper`, and `WithSideMenu`, which puts a subject menu beside the page content                                                   |
| `typography/` | `SectionHeading` and `Paragraph`, used instead of `h2`–`h6` and `p`                                                                                                                                                             |
| `table/`      | `Table` with `Table.TH`, `Table.TD`, `Table.SortableHeader` and `Table.SelectableRow`; `scrolledHeaderShadow` for sticky headers; `VirtualTable` for long selectable lists, and `VirtualSpacerRow` for other virtualized tables |
| `list/`       | `List`, including sortable lists                                                                                                                                                                                                |
| `card/`       | `Card` and its parts, and `CardAction` for a card that is one action                                                                                                                                                            |
| `chip/`       | `InputChip` and `ChipSet`                                                                                                                                                                                                       |
| `badge/`      | `Badge` and `NewBadge`                                                                                                                                                                                                          |
| `avatar/`     | `Avatar`                                                                                                                                                                                                                        |
| `icons/`      | All icons (lucide, plus Amazon, Facebook and Google as local SVGs), and the shared `IconProps` type                                                                                                                             |
| `meta/`       | `Meta`, which sets a page's title and meta tags                                                                                                                                                                                 |

### Dialogs and feedback

| Folder          | Contents                                                                             |
| --------------- | ------------------------------------------------------------------------------------ |
| `dialog/`       | `Dialog`, `ConfirmationDialog`, and the `useDialog` and `useDialogFocus` hooks       |
| `side-sheet/`   | `SideSheet`, modal or standard                                                       |
| `bottom-sheet/` | `BottomSheet`, modal or standard                                                     |
| `data-state/`   | `DataState`, which shows loading, error (with retry) and empty states                |
| `fallback/`     | `Fallback`, the loading placeholder, and `SkeletonBlock` for page-specific skeletons |
| `messages/`     | `Message` for inline loading, error and no-data text                                 |
| `snackbar/`     | `Snackbar` and the `useSnackbar` hook that shows notifications                       |
| `tooltip/`      | `Tooltip`                                                                            |

`MainErrorFallback.tsx` is the app's top-level error screen.

### site8 only

| Folder            | Contents                                                                |
| ----------------- | ----------------------------------------------------------------------- |
| `custom/`         | `ImageSelector` (image grid for the images editor) and `PantoneColor`   |
| `error-boundary/` | `ErrorBoundary` and `FeatureErrorFallback`, for errors inside a feature |

## Importing

Use the `@common` alias and import each component from its own file:

```tsx
import Button from "@common/button/Button";
import Input from "@common/input/Input";
import PageHeader from "@common/layout/PageHeader";
import { SectionHeading } from "@common/typography/Typography";
```

Only `badge` and `icons` have an `index.ts`; import everything else from its file. Always import icons from the `icons` index, never from individual files:

```tsx
import Badge, { NewBadge } from "@common/badge";
import DataState from "@common/data-state/DataState";
import { CloseIcon, EditIcon } from "@common/icons";
```

## Adding or changing a component

- Check that nothing here already does the job. Extend an existing component if other callers would benefit.
- Add a component here only when several features need it. Otherwise keep it in `client/src/feature/<name>/`.
- Keep it free of feature logic and data fetching.
- Use a kebab-case folder and a PascalCase `.tsx` file.
- Style with the `--md-sys-*` tokens from `client/src/styles/`, not literal colors.
- Add tests and stories that cover variants, disabled and error states, and long text. Title stories `@common/<Name>`, or `@common/input/<Name>` for inputs.
