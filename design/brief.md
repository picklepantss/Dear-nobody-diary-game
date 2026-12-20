# Dear Nobody — pre-production brief (for the writer, the game designer and the director)

## What we're making
A complete narrative game, about **30–45 minutes**, called **Dear Nobody**. It's a girl's diary that comes alive: she writes in her own voice, she draws, and her drawings act, talk back, misbehave and break the rules of the page. The player is in the diary with her.

The user (the person whose game this is) decided on 2026-12-20:
- **Start fresh.** Take anything from the existing ~5-minute prototype only if it truly serves the new game and is good.
- **Voice and narration are "the soul of the game".** Every spoken line will be generated with Google Gemini 3.8 Flash TTS (via OpenRouter, google/gemini-3.8-flash-tts) once the script is ready. So the script must be written to be SPOKEN: performance notes per line (mood, pace, whisper, under her breath, laughing), and pauses. Other characters' voices are possible too.

## The user's taste (from many sessions: their own words where quoted)
- Origin: 90s and early-2000s teen shows and films where the teen narrates their life, with drawn diary segments that come alive. Evoke the genre; never recreate any specific show, film, game or character.
- It should feel like a private diary, not a game. They named as wrong: a stage or ground line where characters act out scenes, on-screen instructions, too neat and planned, not private enough. They want doodles that mess with the writing and break free. Their favourite moment so far: "the character suddenly grabs the pen and starts drawing doodle wings and flies … it just feels free but in that doodley movie drama way".
- "tasteful and truly awesome like a brilliant indie game", not gimmicky (no effects that perform at the viewer). "A simple diary but soooo amazing the drawing and animation and storytelling."
- They described the feel: "it starts simple with a few words like introducing herself (sketching sound and all) and draws herself in simple scribbley 2000s doodle style. And then the pages gets crumpled up and the next one comes. … messy, fun, same as the doodle … pops of color too. It should be deliberate and cool."
- NOT "punchy": they dropped it as likely "too annoying". Prefer atmosphere, absorption, one thing at a time, real drama played gently.
- Tone: lighthearted, but "I don't mean boring. The game should have drama and storytelling." No social or political themes.
- They like focused, atmospheric things where "you just get absorbed".
- They decide best from concrete things (sample pages, stills), badly from abstract descriptions. They've also been through many redos and are tired of them: pitches must be distinct and clear enough to choose from in one read.

## What the prototype taught us (inspiration, not a requirement)
Open /home/user/Dear-nobody-diary-game/src/game.html only if you need to know what the engine can do (it is long; search it). The prototype's story: Bea, tall and awkward, moves to a new school; the old nickname "beanpole" follows her; a boy, Otis, with a lizard in his backpack. Things that worked on players and the user:
- The diary's first line, crossing out "dear diary," in red and writing "dear nobody,".
- Her drawing grabbing the pen and drawing wings on herself, then flying a loop that stays scrawled on the page, knocking letters loose.
- The diary's red pen answering back: "i did NOT draw that."
- Small dry jokes ("Bea Poole. i know. i KNOW."), the wood frog that freezes solid all winter and wakes in spring.
- The player crossing out the insults for her ("you do it. cross it out.").
- The quiet: music stepping out where she holds things in.
- Pages crumpled into a ball and thrown away as a page turn; a closed blue card cover with her label.
The spine the user agreed for that prototype: "she holds things in; the diary is where she lets them out". Reuse it only if it serves the new story.

## What the engine and the team can make (so pitches stay buildable)
- **One canvas page** (portrait, phone-first, also desktop): lined paper, her hand and pen writing text synced to the voice, crossing-outs, margin doodles, colour pens used sparingly.
- **Line-drawn characters and objects** (procedural doodles, not painted art), drawn stroke by stroke by the pen and then animated: walking, acting, mimes, flying, small creatures.
- **Page turns** by crumpling; a closed cover; sound design and a small synthesized score.
- **Player input:** drawing with a finger (scribbling, crossing out, writing on a line, doodling anywhere); holding to skip. Anything else (choices, collecting, saving the player's drawings, things the diary remembers) is new design work and fine to propose, but say what it costs.
- A 30–45 min game needs chapters, resume (save) and a sense of progress.

## What "enjoyable for 30–45 minutes" has to answer
- Who the player is to her. The title "Dear Nobody" suggests the player IS the "nobody" she writes to; explore whether that's the heart of the game.
- What the player does, why it's satisfying, how it grows and varies across the game (not the same gate repeated).
- Why you keep turning pages: curiosity, a story question, payoffs set up earlier.
- Rhythm: quiet versus big moments; where the 2–3 showstoppers are.
