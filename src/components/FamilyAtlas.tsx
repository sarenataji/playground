import type { CSSProperties } from "react";
import { families, familyRooms } from "@/lib/families";
import { RoomGrid } from "./RoomGrid";

export function FamilyAtlas() {
  return (
    <div className="family-atlas">
      {families.map((family) => (
        <section key={family.id} className="family-atlas-group" style={{ "--family": family.color } as CSSProperties} aria-labelledby={`family-${family.id}`}>
          <header>
            <h3 id={`family-${family.id}`}><i aria-hidden="true" />{family.name}</h3>
            <p><strong>{family.promise}.</strong> {family.note}</p>
          </header>
          <RoomGrid rooms={familyRooms(family)} />
        </section>
      ))}
    </div>
  );
}
