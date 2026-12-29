# Operations

A model writes one line at a time. A line starts with the name of a handle and calls one or more operations on it. Put a name and `=` in front to keep the handle it gives.

```text
April = Journal.between("April 1", "April 30")
April.where("kind", "umbrella").count()
```

## These give another handle

| Operation | What the new handle holds |
| --- | --- |
| `between("April 1", "April 30")` | Items dated in that range, both days included. A month or a year stands for all of its days, so `between("April", "June")` works. If the collection covers several years, each date needs one. Items without a date are left out. |
| `where("kind", "umbrella")` | Items whose field has that value, in any case. A list matches if one of its entries does. Yes or no fields take `"yes"` and `"no"`. |
| `containing("rain")` | Items with that whole word or phrase. It does not match "train", and it does not match "raining". |
| `atLeast("minutes", 60)`, `atMost("minutes", 60)` | Items whose number field is in range. |
| `first(10)`, `last(10)` | Items from the start or the end, oldest first. |
| `and(Other)`, `or(Other)`, `without(Other)` | Items in both handles, in either, or in this one only. |

## These give an answer

| Operation | What comes back |
| --- | --- |
| `count()`, `countDays()` | How many items, or how many days have one. |
| `sum("minutes")` | The total of a number field. |
| `groupBy("month")` | A count for each month, year or value of a field. It names up to 24 groups and counts the rest. |
| `peek()` | How many items there are, the dates they cover and the number of characters in them. |

## This gives the items

`read()` sends the items as text. Above 4,000 characters it sends the size instead and suggests narrowing. `read("all")` sends them whatever the size.

## Mistakes and changes

A line that cannot run gets an explanation. It never stops the session.

```text
Journal.countDay()
There is no countDay(). Did you mean countDays()?
```

If items have changed, the next reply begins with the handles that are different from what the model was last told.

```text
Changed since you were told: Journal had 700 notes and now has 701. Tuba had 27 notes and now has 28.
```

The introduction sent to the model lists only the operations that can work on the collection. One without dates is not offered `between`.

## From TypeScript

The same operations are methods of `Handle`. `new Session(collection).root` is the handle to everything. `label()` gives the line a model would see, `items()` gives the items, and a mistake throws a `HandleError`. See [`examples/library.ts`](../examples/library.ts).
