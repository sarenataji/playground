import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Stamp } from "@/components/Stamp";
import { Close } from "@/components/Close";
import { openBreath } from "@/components/BreathOverlay";
import { families, familyRooms, moods, roomById } from "@/lib/families";
import { dayPart, greetings, sinceText, todaysInvitation } from "@/lib/daily";
import { forget, markArrival, remember, useMemory } from "@/lib/memory";
import "./welcome.css";

export function Welcome() {
  const memory = useMemory();
  const [previous] = useState(() => markArrival());
  const part = dayPart();
  const greeting = greetings[part];
  const invitation = todaysInvitation();
  const invitationRoom = roomById(invitation.room);
  const [moodId, setMoodId] = useState<string | null>(null);
  const mood = moods.find((m) => m.id === moodId);
  const answer = useRef<HTMLDivElement>(null);
  const lastMood = moods.find((m) => m.id === memory.mood);
  const trail = memory.trail.map(roomById).filter((r) => !!r);
  const timeRoom = roomById(greeting.room);

  useEffect(() => {
    if (!moodId) return;
    // Bring the reply into view without yanking the page if it is already visible.
    const el = answer.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    if (r.bottom > window.innerHeight) el.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [moodId]);

  const choose = (id: string) => {
    setMoodId(id);
    remember(() => ({ mood: id }));
  };

  return (
    <main className={`welcome is-${part}`}>
      <section className="welcome-hero" id="top">
        <div className="welcome-sky" aria-hidden="true"><i /><i /><i /></div>
        <p className="kicker">{greeting.hello}{previous ? ` Welcome back — last time was ${sinceText(previous)}.` : ""}</p>
        <h1 className="welcome-title">
          <span>Leave the</span>
          <span className="welcome-title-row"><em>thoughts</em><Stamp /></span>
          <span>outside.</span>
        </h1>
        <p className="welcome-lede">
          A small, quiet place on the internet. Calm your body, play with your hands, or look a little closer at your mind. Nothing to finish. No wrong way in.
        </p>
        <div className="welcome-actions">
          <a className="welcome-button" href="#check-in">How are you? <span aria-hidden="true">↓</span></a>
          <button type="button" className="welcome-link" onClick={openBreath}>Or just take three breaths</button>
        </div>
      </section>

      <section className="welcome-checkin" id="check-in" aria-labelledby="check-in-title">
        <div className="welcome-head">
          <p className="kicker">A small check-in</p>
          <h2 id="check-in-title" className="display">How are you, <em>right now?</em></h2>
          <p className="lede">
            {lastMood && !mood
              ? <>Last time you felt <strong>{lastMood.label.toLowerCase()}</strong>. Is today different?</>
              : "Pick whatever feels closest. It doesn’t have to be exact."}
          </p>
        </div>
        <div className="welcome-moods" role="group" aria-label="How you feel">
          {moods.map((m, i) => (
            <button key={m.id} type="button" aria-pressed={moodId === m.id} onClick={() => choose(m.id)}
              style={{ "--mood": m.color, "--i": i } as CSSProperties}>
              <strong>{m.label}</strong>
              <small>{m.clue}</small>
            </button>
          ))}
        </div>
        <div className="welcome-answer" ref={answer} aria-live="polite">
          {mood && (
            <div key={mood.id} className="welcome-answer-inner" style={{ "--mood": mood.color } as CSSProperties}>
              <p className="welcome-reply">{mood.reply}</p>
              <div className="welcome-suggest">
                {mood.rooms.map(roomById).filter((r) => !!r).map((r, i) => (
                  <a key={r.id} href={r.path} className="welcome-suggest-card" style={{ background: r.paper, color: r.ink, "--tile-accent": r.accent, "--i": i } as CSSProperties}>
                    <span className="kicker">{i === 0 ? "Start here" : "Or"} · {r.verb}</span>
                    <strong>{r.name}</strong>
                    <small>{r.note}</small>
                    <i aria-hidden="true">→</i>
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      <section className="welcome-today" aria-label="Today">
        <article className="welcome-invite">
          <p className="kicker">Today’s small invitation</p>
          <p className="welcome-invite-text">{invitation.text}</p>
          {invitationRoom && <a href={invitationRoom.path}>Try it in {invitationRoom.name} <span aria-hidden="true">↗</span></a>}
        </article>
        {timeRoom && (
          <a className="welcome-time" href={timeRoom.path} style={{ background: timeRoom.paper, color: timeRoom.ink, "--tile-accent": timeRoom.accent } as CSSProperties}>
            <p className="kicker">For this time of day</p>
            <strong>{timeRoom.name}</strong>
            <span>{greeting.offer}</span>
            <i aria-hidden="true">→</i>
          </a>
        )}
      </section>

      <section className="welcome-families" id="rooms" aria-labelledby="families-title">
        <div className="welcome-head">
          <p className="kicker">Three ways to be here</p>
          <h2 id="families-title" className="display">Calm. Play. <em>Notice.</em></h2>
        </div>
        {families.map((family) => (
          <FamilyRow key={family.id} familyId={family.id} />
        ))}
      </section>

      {trail.length > 0 && (
        <section className="welcome-trail" aria-labelledby="trail-title">
          <p className="kicker" id="trail-title">Your trail</p>
          <div>
            {trail.map((r) => <a key={r.id} href={r.path} style={{ "--tile-accent": r.accent } as CSSProperties}><i aria-hidden="true" />{r.name}</a>)}
          </div>
          <p className="welcome-trail-note">
            Only this browser remembers this. <button type="button" onClick={forget}>Forget it</button>
          </p>
        </section>
      )}

      <section className="welcome-long" data-nav-tone="dark">
        <p className="kicker">The long way round</p>
        <p className="welcome-long-title">Prefer to wander? The whole playground, in one long scroll.</p>
        <a href="/playground">Enter the playground <span aria-hidden="true">→</span></a>
      </section>

      <Close />
    </main>
  );
}

function FamilyRow({ familyId }: { familyId: string }) {
  const family = families.find((f) => f.id === familyId)!;
  const list = familyRooms(family).filter((r) => !r.path.startsWith("/practice/") || r.id === "layers" || r.id === "gap");
  return (
    <div className="welcome-family" style={{ "--family": family.color } as CSSProperties}>
      <header>
        <h3><i aria-hidden="true" />{family.name}</h3>
        <p><strong>{family.promise}.</strong> {family.note}</p>
      </header>
      <div className="welcome-family-rooms">
        {list.map((r) => (
          <a key={r.id} href={r.path} className="welcome-room" style={{ background: r.paper, color: r.ink, "--tile-accent": r.accent, "--tile-bloom": r.bloom } as CSSProperties}>
            <span className="kicker">{r.verb}</span>
            <strong>{r.name}</strong>
            <small>{r.note}</small>
            <i aria-hidden="true" />
          </a>
        ))}
      </div>
    </div>
  );
}
