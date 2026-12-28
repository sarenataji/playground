import { FamilyAtlas } from "@/components/FamilyAtlas";
import { Close } from "@/components/Close";

export function Home() {
  return (
    <main className="page page-home">
      <section className="atlas" id="atlas">
        <div className="section-head">
          <p className="kicker">Every room, in three families</p>
          <h1 className="display">Go where the mind feels alive.</h1>
          <p className="lede">
            Calm rooms settle the body. Play rooms get you out of your head. Notice rooms help you look a little closer. Enter one. Stay as long as you want.
          </p>
        </div>
        <FamilyAtlas />
      </section>
      <Close />
    </main>
  );
}
