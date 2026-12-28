import type { CSSProperties } from "react";
import { nextRoom, roomByPath } from "@/lib/rooms";
import { families, familyOf, roomById } from "@/lib/families";
import { usePath } from "@/lib/path";

export function NextPath() {
  const path = usePath();
  const here = roomByPath(path);
  const family = familyOf(here.id);
  // Continue within the same family, and offer one door into a different kind of room.
  const ids = family?.rooms ?? [];
  const next = (family && roomById(ids[(ids.indexOf(here.id) + 1) % ids.length])) || nextRoom(path);
  const other = family && families[(families.indexOf(family) + 1) % families.length];
  const elsewhere = other && roomById(other.rooms[0]);
  return (
    <nav className="next-path" aria-label="Next room">
      <a href={next.path} className="next-path-link">
        <span className="next-swatch" style={{ background: next.accent }} />
        <span>
          <span className="kicker">{family ? `Continue · ${family.name}` : "Continue"}</span>
          <strong>{next.name}</strong>
        </span>
        <span className="next-arrow" aria-hidden>
          →
        </span>
      </a>
      {other && elsewhere && (
        <a href={elsewhere.path} className="next-path-other" style={{ "--family": other.color } as CSSProperties}>
          <i aria-hidden="true" />or try something to <em>{other.promise.toLowerCase()}</em>
        </a>
      )}
    </nav>
  );
}
