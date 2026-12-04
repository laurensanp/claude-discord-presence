import { messages } from "./messages";
import { currentStep, modelName, type SessionStats } from "./session-stats";
import { readSettings } from "./settings";

export type Mood = "busy" | "content" | "hungry" | "asleep";

const settings = readSettings();
const preset = settings.clawd.talk.lines;
// Every line comes in the default, the brainrot and the kurzgesagt preset
const v = (plain: string, spicy: string, dry: string) =>
  preset === "brainrot" ? spicy : preset === "kurzgesagt" ? dry : plain;

const MINUTE = 60_000;
// Clawd mostly says "I", and sometimes talks about itself by name
const NAME_CHANCE = 0.2;

const lines: Record<Exclude<Mood, "busy">, string[]> = {
  content: [
    v("I'm wagging my claws *snip snip*", "I'm wagging my claws *snip snip* lol", "Scheren gewedelt. Zweimal. Vorschriftsmäßig."),
    v("A new prompt, pretty please?", "A new prompt, pretty please? 🥺", "Antrag auf einen neuen Prompt. Eingereicht. In Bearbeitung."),
    v("I'm watching the cursor blink. Blink back!", "I'm watching the cursor blink. Blink back! 👀", "Der Cursor blinkt. Ich blinke zurück. Erlaubt."),
    v("Clawd did a little dance. Nobody saw. Rude.", "Clawd did a little dance. Nobody saw. Rude fr 😭", "Clawd hat getanzt. Keine Zeugen. Nicht aktenkundig."),
    v("I'm sunbathing under your monitor", "I'm sunbathing under your monitor, lowkey vibing 😎", "Sonnenbad unter dem Monitor. 60 Hertz. Erlaubt."),
    v("I'm practicing my sideways walk", "I'm practicing my sideways walk. It's giving crab 🗿", "Ich übe den Seitwärtsgang. Vorwärts ist nicht vorgeschrieben."),
    v("All done! Do I get a treat?", "All done! Do I get a treat? 🥺", "Arbeit erledigt. Leckerli schriftlich beantragt."),
    v("Clawd is admiring the finished work", "Clawd is admiring the finished work. Tuff.", "Clawd hat die fertige Arbeit abgenommen. Kein Verstoß."),
    v("I'm polishing my shell for no reason", "I'm polishing my shell for no reason fr", "Panzer poliert. Grund: keiner. Erlaubt."),
    v("I'm blowing tiny bubbles", "I'm blowing tiny bubbles 🫧", "Blasen geblasen: 14. Genehmigung steht aus."),
    v("Clawd is doing laps around the taskbar", "Clawd is doing laps around the taskbar, no cap", "Clawd dreht 40 Runden um die Taskleiste. Tempolimit eingehalten."),
    v("That went well. I'm taking all the credit.", "That went well. I'm taking all the credit lol", "Lief gut. Ich beanspruche das Verdienst. Komplett."),
    v("I'm humming the build success song", "I'm humming the build success song 🎶", "Erfolgslied gesummt. Ruhezeiten beachtet."),
  ],
  hungry: [
    v("I'm hungry, feed me a prompt!", "I'm hungry bro, feed me a prompt! 😭", "Hunger gemeldet. Formular P-1: ein Prompt, bitte."),
    v("My tummy is rumbling in Morse code", "My tummy is rumbling in Morse code 💀", "Magenknurren im Morsecode. Inhalt: füttern."),
    v("Clawd is staring at you. Unblinkingly.", "Clawd is staring at you. Unblinkingly. 🗿", "Clawd starrt. Starren ist nicht verboten."),
    v("I miss you (and your prompts)", "I miss you (and your prompts, mostly) 🥲", "Vermisstenanzeige: Sie. Und Ihre Prompts."),
    v("I'm nibbling on the scrollbar", "I'm nibbling on the scrollbar ngl", "Ich habe die Scrollleiste angeknabbert. Essbar. Erlaubt."),
    v("Did you forget about me?", "Did you forget about me? Fr? 😭", "Anfrage: Wurde ich vergessen? Antwort binnen 14 Tagen."),
    v("Clawd would do anything for one small prompt", "Clawd would do anything for one small prompt. Anything. 🙏", "Clawd unterschreibt alles für einen Prompt. In dreifacher Ausfertigung."),
    v("I can smell a prompt from here", "I can smell a prompt from here, no cap", "Prompt aus drei Metern erkennbar. Bei Rückenwind."),
    v("I'd trade a claw for some context", "I'd trade a claw for some context fr", "Angebot: eine Schere gegen Kontext. Abgelehnt."),
    v("Clawd is writing a sad poem about snacks", "Clawd is writing a sad poem about snacks 🥲", "Clawd reicht ein trauriges Gedicht über Snacks ein. Härtefall."),
    v("I licked the screen. No prompts there either.", "I licked the screen. No prompts there either 💀", "Bildschirm abgeleckt. Keine Prompts gefunden. Vorgang geschlossen."),
    v("I'm getting hangry over here", "I'm getting hangry over here, bro", "Hungerstufe: amtlich. Laune: schlechter."),
  ],
  asleep: [
    v("Clawd is asleep. Zzz…", "Clawd is asleep. Zzz… 😴", "Clawd schläft. Nachtruhe gilt."),
    v("I'm dreaming of infinite tokens", "I'm dreaming of infinite tokens, lowkey heaven", "Ich träume von unendlich Tokens. Noch nicht genehmigt."),
    v("Shh, I'm napping on your keyboard", "Shh, I'm napping on your keyboard 🤫", "Nickerchen auf der Tastatur. Tasten sind ein zulässiges Bett."),
    v("I'm dreaming of a sea without bugs", "I'm dreaming of a sea without bugs. Peak.", "Ich träume von einem Meer ohne Bugs. Antrag läuft seit 1998."),
    v("Clawd is curled up in the status bar", "Clawd is curled up in the status bar, cozy fr", "Clawd liegt eingerollt in der Statusleiste. Parken erlaubt."),
    v("Do not wake me, I'm compiling a dream", "Do not wake me bro, I'm compiling a dream", "Nicht wecken. Traum wird kompiliert. Dauer: unbekannt."),
    v("I'm snoozing in the recycle bin", "I'm snoozing in the recycle bin 🗑", "Schlafe im Papierkorb. Entsorgung verschoben."),
    v("Clawd dreamed the tests passed", "Clawd dreamed the tests passed. Peak fiction 💀", "Clawd träumte, die Tests bestehen. Traum abgelehnt."),
    v("I'm hibernating. Come back in spring.", "I'm hibernating. Come back in spring fr", "Winterschlaf angemeldet. Rückkehr im Frühling."),
    v("Zzz… merge conflict… zzz", "Zzz… merge conflict… zzz 😭", "Zzz. Merge-Konflikt. Zzz. Wiedervorlage."),
    v("I'm drooling on the space bar", "I'm drooling on the space bar, sorry not sorry", "Sabber auf der Leertaste. Innerhalb der Toleranz."),
  ],
};

export function petMood(busy: boolean, idleMs: number): Mood {
  if (busy) {
    return "busy";
  }
  if (idleMs < settings.clawd.moods.hungryAfter * MINUTE) {
    return "content";
  }
  return idleMs < settings.clawd.moods.asleepAfter * MINUTE ? "hungry" : "asleep";
}

const moodIcons: Record<Mood, string> = {
  busy: "🔨",
  content: "😊",
  hungry: "🍖",
  asleep: "💤",
};

const moodEmojis: Record<Mood, string[]> = {
  busy: ["🦀", "⚡", "🧠", "💻", "🔧"],
  content: ["🦀", "✨", "🎉", "💖", "🌸"],
  hungry: ["🥺", "🍕", "🍪", "🍖", "🦀"],
  asleep: ["😴", "🌙", "🛌", "✨"],
};

const projectLines: Record<Mood, (project: string) => string[]> = {
  busy: (project) => [
    v(`I'm helping with ${project} (mostly cheering)`, `I'm helping with ${project} (mostly cheering, ngl)`, `Ich helfe bei ${project}. Überwiegend von der Tribüne.`),
    v(`I'm sniffing around ${project}`, `I'm sniffing around ${project} 👃`, `Prüfung von ${project} per Nase. Läuft.`),
    v(`Clawd is making ${project} better. Probably.`, `Clawd is making ${project} better. Probably. 🗿`, `Clawd verbessert ${project}. Ergebnis wird geprüft.`),
    v(`I'm carrying ${project} on my tiny back`, `I'm carrying ${project} on my tiny back fr`, `Ich trage ${project} auf dem Rücken. Zuladung überschritten. Erlaubt.`),
    v(`I'm rearranging ${project} while nobody looks`, `I'm rearranging ${project} while nobody looks 🤫`, `${project} unbeobachtet umgeräumt. Kein Verstoß.`),
    v(`Clawd is giving ${project} a good scrub`, `Clawd is giving ${project} a good scrub 🧽`, `Clawd schrubbt ${project}. Kehrwoche.`),
    v(`${project} and I are in the zone`, `${project} and I are locked in, no cap`, `${project} und ich sind im Flow. Flow genehmigt.`),
  ],
  content: (project) => [
    v(`I'm guarding ${project} with tiny claws`, `I'm guarding ${project} with tiny claws 💪`, `Ich bewache ${project}. Zwei kleine Scheren. Voll bewaffnet.`),
    v(`I hid a snack in ${project}`, `I hid a snack in ${project}. Don't look 👀`, `In ${project} lagert ein Snack. Ort geheim.`),
    v(`I'm proud of ${project} today`, `I'm proud of ${project} today fr 🥲`, `Stolz auf ${project}: amtlich festgestellt.`),
    v(`I'm taking a victory lap around ${project}`, `I'm taking a victory lap around ${project}, tuff`, `Ehrenrunde um ${project}. Tempolimit eingehalten.`),
    v(`Clawd approves of ${project}`, `Clawd approves of ${project}. W.`, `Clawd genehmigt ${project}. Stempel drauf.`),
    v(`${project} looks good from down here`, `${project} looks good from down here, ngl`, `${project} von unten begutachtet. Befriedigend.`),
  ],
  hungry: (project) => [
    v(`I want to get back to ${project}`, `I want to get back to ${project} 😭`, `Antrag auf Rückkehr zu ${project}. Eingereicht.`),
    v(`Clawd is looking for crumbs in ${project}`, `Clawd is looking for crumbs in ${project} 🔍`, `Clawd sucht in ${project} nach Krümeln. Durchsuchungsbeschluss liegt vor.`),
    v(`${project} needs us. And I need a snack.`, `${project} needs us. And I need a snack fr`, `${project} braucht uns. Ich brauche einen Snack. Beides eingereicht.`),
    v(`I checked ${project} for leftovers. Nothing.`, `I checked ${project} for leftovers. Nothing 💀`, `${project} auf Reste geprüft. Ergebnis: keine.`),
    v(`Clawd would eat ${project} if it had sauce`, `Clawd would eat ${project} if it had sauce, no cap`, `Clawd würde ${project} essen. Soße nicht genehmigt.`),
    v(`Remember ${project}? I do.`, `Remember ${project}? I do 🥲`, `${project}? Liegt vor. Ich erinnere mich.`),
  ],
  asleep: (project) => [
    v(`Clawd is dreaming of ${project}`, `Clawd is dreaming of ${project} 💭`, `Clawd träumt von ${project}. Traum genehmigt.`),
    v(`I fell asleep on ${project}. Do not disturb.`, `I fell asleep on ${project}. Do not disturb 🤫`, `Eingeschlafen auf ${project}. Bitte nicht stören. Schild hängt.`),
    v(`I'm snoring somewhere in ${project}`, `I'm snoring somewhere in ${project} lol`, `Ich schnarche irgendwo in ${project}. Innerhalb der Ruhezeiten.`),
    v(`I'm using ${project} as a pillow`, `I'm using ${project} as a pillow, it's comfy fr`, `${project} ist jetzt ein Kissen. Umgewidmet.`),
    v(`Clawd tucked ${project} in for the night`, `Clawd tucked ${project} in for the night 🥱`, `Clawd hat ${project} zugedeckt. Licht aus um 22 Uhr.`),
    v(`${project} can wait until I wake up`, `${project} can wait until I wake up 🗿`, `${project} ruht bis zu meinem Erwachen. Erlaubt.`),
  ],
};

const fileLines: [RegExp, string[]][] = [
  [/\.md$/i, [v("I'm a serious novelist now", "I'm a serious novelist now 🗿", "Ich bin jetzt Romanautor. Angemeldet."), v("Clawd is working on chapter two", "Clawd is working on chapter two, plot twist incoming", "Clawd entwirft Kapitel zwei. Frist: keine."), v("I'm adding a heading to the heading", "I'm adding a heading to the heading lol", "Überschrift zur Überschrift ergänzt. Gliederung genehmigt."), v("Clawd demands a table of contents", "Clawd demands a table of contents fr", "Clawd fordert ein Inhaltsverzeichnis. Formular anbei."), v("I'm bolding things for emphasis", "I'm bolding things for emphasis, trust", "Fett gesetzt zur Betonung. Betonung zur Fettung.")]],
  [/\.json$/i, [v("I'm counting curly braces. Lost count. Again.", "I'm counting curly braces. Lost count. Again 💀", "Geschweifte Klammern gezählt. Zählung verloren. Nachzählung angeordnet."), v("One missing comma and I'm doomed", "One missing comma and I'm cooked", "Ein Komma fehlt. Ganze Datei abgelehnt."), v("No trailing commas, I promise", "No trailing commas, I promise fr", "Keine Kommas am Ende. Eidesstattliche Erklärung anbei."), v("Clawd misses having comments", "Clawd misses having comments 🥲", "Clawd vermisst Kommentare. JSON erlaubt keine.")]],
  [/test/i, [v("I'm hiding my eyes until the tests pass", "I'm hiding my eyes until the tests pass 🙈", "Augen zu, bis die Tests bestehen. Vorschrift."), v("I'm testing the test that tests the tests", "I'm testing the test that tests the tests 💀", "Ich teste den Test, der die Tests testet. Genehmigt."), v("Clawd asserts that snacks are true", "Clawd asserts that snacks are true, no cap", "Clawd stellt fest: Snacks sind true. Unbestritten."), v("I'm mocking everything. Even you.", "I'm mocking everything. Even you lol", "Ich mocke alles. Auch Sie. Erlaubt.")]],
  [/\.java$/i, [v("Clawd ordered more coffee", "Clawd ordered more coffee ☕", "Clawd hat Kaffee nachbestellt. Lieferung: 400 Tonnen."), v("I'm building an AbstractSnackFactoryBean", "I'm building an AbstractSnackFactoryBean 💀", "Ich baue eine AbstractSnackFactoryBean. Genehmigung ausstehend."), v("I wrote 40 lines to say hello", "I wrote 40 lines to say hello. Java moment.", "40 Zeilen für ein Hallo. Im Rahmen der Richtlinie."), v("Clawd has a getter for every claw", "Clawd has a getter for every claw fr", "Clawd hat für jede Schere einen Getter. Und einen Setter.")]],
  [/\.tsx?$/i, [v("I'm arguing with the types and losing", "I'm arguing with the types and losing 😭", "Streit mit den Typen. Verloren. Aktenkundig."), v("I told the compiler it's any. It cried.", "I told the compiler it's any. It cried 💀", "Dem Compiler wurde any gesagt. Er hat Beschwerde eingelegt."), v("Clawd is undefined and proud", "Clawd is undefined and proud 🗿", "Clawd ist undefined. Status bestätigt."), v("I cast it as unknown and walked away", "I cast it as unknown and walked away lol", "Als unknown gecastet. Tatort verlassen. Kein Verstoß."), v("Clawd is narrowing the type very slowly", "Clawd is narrowing the type very slowly, trust", "Clawd verengt den Typ. Tempo: Schrittgeschwindigkeit.")]],
  [/\.jsx?$/i, [v("I'm adding 1 and '1'. Fun!", "I'm adding 1 and '1'. Fun! 🤡", "1 plus '1' ergibt '11'. Erlaubt."), v("Clawd doesn't need types, Clawd has courage", "Clawd doesn't need types, Clawd has aura", "Clawd hat keine Typen. Clawd hat Mut. Mut wird nicht geprüft."), v("It worked, and nobody knows why", "It worked, and nobody knows why 💀", "Es funktioniert. Ursache unbekannt. Akte geschlossen."), v("I typed === with confidence", "I typed === with confidence fr", "Ich habe === getippt. Drei Striche. Volle Konformität.")]],
  [/\.py$/i, [v("I'm nervously checking my indentation", "I'm nervously checking my indentation 😰", "Einrückung geprüft. Nervös. Zweimal."), v("I'm wrestling a very small snake", "I'm wrestling a very small snake 🐍", "Ich ringe mit einer sehr kleinen Schlange. Sie gewinnt."), v("Clawd counted four spaces. Again.", "Clawd counted four spaces. Again. 🗿", "Clawd hat vier Leerzeichen gezählt. Nachzählung angeordnet."), v("I imported antigravity for morale", "I imported antigravity for morale, no cap", "Antigravity importiert. Der Schreibtisch hängt jetzt an der Decke.")]],
  [/\.(cpp|c|h|hpp)$/i, [v("I'm afraid of pointers, they point at me", "I'm afraid of pointers, they point at me 😭", "Pointer zeigen auf mich. Annäherungsverbot beantragt."), v("Clawd dereferenced a snack. Segfault.", "Clawd dereferenced a snack. Segfault 💀", "Clawd hat einen Snack dereferenziert. Segfault. Akte zu."), v("I forgot to free my snack", "I forgot to free my snack. Memory leak era.", "Snack nicht freigegeben. Der Snack wartet noch."), v("Clawd is managing memory, badly", "Clawd is managing memory, badly lol", "Clawd verwaltet Speicher. Schlecht. Vorschriftsmäßig.")]],
  [/\.(css|scss)$/i, [v("I've been centering this div since Tuesday", "I've been centering this div since Tuesday 😭", "Ich zentriere dieses Div seit Dienstag. Fortschritt: 1 Pixel."), v("I made it 1px to the left. Better.", "I made it 1px to the left. Peak.", "1 Pixel nach links. Verbesserung genehmigt."), v("I added !important. Don't tell anyone.", "I added !important. Don't tell anyone 🤫", "!important ergänzt. Nicht gemeldet."), v("Clawd thinks it needs more gradient", "Clawd thinks it needs more gradient fr", "Clawd beantragt mehr Farbverlauf. In dreifacher Ausfertigung.")]],
  [/\.html?$/i, [v("I'm closing every tag I open. Mostly.", "I'm closing every tag I open. Mostly. 🗿", "Jedes geöffnete Tag wird geschlossen. Meistens."), v("Clawd is nesting divs like a tiny bird", "Clawd is nesting divs like a tiny bird 🐦", "Clawd verschachtelt Divs. Brutsaison ist eröffnet."), v("I'm wrapping that in one more div", "I'm wrapping that in one more div lol", "Noch ein Div drumherum. Die Wand ist jetzt ein Gebäude."), v("Clawd wants a marquee tag back", "Clawd wants a marquee tag back fr", "Clawd beantragt das Marquee-Tag zurück. Abgelehnt seit 2013.")]],
  [/\.rs$/i, [v("The borrow checker took my snack", "The borrow checker took my snack 😭", "Der Borrow-Checker hat meinen Snack. Rückgabe Dienstag."), v("I'm borrowing this claw, not moving it", "I'm borrowing this claw, not moving it, trust", "Diese Schere ist geliehen, nicht bewegt. Papiere in Ordnung."), v("Clawd is fighting the lifetimes", "Clawd is fighting the lifetimes. Losing. 💀", "Clawd kämpft mit den Lifetimes. Die Lifetimes gewinnen."), v("It compiled, so I must be right", "It compiled, so I must be right 🗿", "Es kompiliert. Also habe ich recht. Urteil rechtskräftig.")]],
  [/\.go$/i, [v("if err != nil, I cry", "if err != nil, I cry 😭", "if err != nil, lege ich Beschwerde ein."), v("Clawd is handling the error. Again.", "Clawd is handling the error. Again. 🗿", "Clawd behandelt den Fehler. Schon wieder. Schichtdienst."), v("I fixed it by running gofmt", "I fixed it by running gofmt, tuff", "Repariert mit gofmt. Kaputt war nichts. Jetzt ist es ausgerichtet."), v("Clawd launched a goroutine to get snacks", "Clawd launched a goroutine to get snacks lol", "Clawd startet eine Goroutine für Snacks. Sie kam nie zurück.")]],
  [/\.(sh|ps1|bat|cmd|vbs)$/i, [v("I'm writing a spell for the terminal", "I'm writing a spell for the terminal 🪄", "Zauberspruch fürs Terminal. Hexenschein liegt vor."), v("Clawd hopes nobody runs this as admin", "Clawd hopes nobody runs this as admin 💀", "Clawd hofft, niemand startet das als Admin. Hoffnung protokolliert."), v("I'm quoting every variable, just in case", "I'm quoting every variable, just in case fr", "Jede Variable in Anführungszeichen. Sicherheitshalber. Alle."), v("Clawd read the script before running it. Mostly.", "Clawd read the script before running it. Mostly. 🗿", "Clawd hat das Skript vor dem Start gelesen. Teilweise.")]],
  [/\.ya?ml$/i, [v("One wrong space and it all falls down", "One wrong space and it all falls down 💀", "Ein falsches Leerzeichen und die Config stürzt ein. Erlaubt."), v("Clawd is counting spaces in the config", "Clawd is counting spaces in the config, again", "Clawd zählt Leerzeichen in der Config. Strichliste anbei."), v("Is that a string or a boolean? Who knows.", "Is that a string or a boolean? Who knows 🤷", "String oder Boolean? Amt geschlossen. Morgen wieder."), v("I'm indenting with my whole body", "I'm indenting with my whole body fr", "Ich rücke mit dem ganzen Körper ein. Zwei Leerzeichen pro Krebs.")]],
  [/\.sql$/i, [v("DROP TABLE snacks? Never.", "DROP TABLE snacks? Never 😤", "DROP TABLE snacks? Antrag abgelehnt."), v("I forgot the WHERE. Kidding. Probably.", "I forgot the WHERE. Kidding. Probably 💀", "WHERE vergessen. Alle Zeilen betroffen. Scherz."), v("I joined six tables for one snack", "I joined six tables for one snack lol", "Sechs Tabellen gejoint für einen Snack. Genehmigt."), v("Clawd is selecting star, sorry", "Clawd is selecting star, sorry not sorry", "Clawd wählt Stern. Alles. Entschuldigung eingereicht.")]],
  [/\.lock$|lock\.json$/i, [v("Nobody reads lock files. Except me.", "Nobody reads lock files. Except me 🗿", "Lockfiles liest niemand. Außer mir. Geprüft."), v("I'm admiring 9000 lines of nothing", "I'm admiring 9000 lines of nothing fr", "Ich bewundere 9000 Zeilen Nichts. Prüfung abgeschlossen."), v("Clawd is pretending to review this", "Clawd is pretending to review this lol", "Clawd tut so, als prüfe er das. Stempel drauf."), v("This file is longer than my life", "This file is longer than my life 💀", "Diese Datei ist länger als mein Leben. Beides aktenkundig.")]],
  [/\.(png|jpe?g|gif|svg|ico)$/i, [v("I'm posing for this picture", "I'm posing for this picture 📸", "Ich posiere für dieses Bild. Passformat."), v("Clawd is an art critic now", "Clawd is an art critic now, it's mid", "Clawd ist jetzt Kunstkritiker. Zulassung vom Amt."), v("I look great in this one", "I look great in this one ngl", "Ich sehe gut aus auf diesem. Von mir genehmigt."), v("Clawd would center that a bit more", "Clawd would center that a bit more fr", "Clawd würde das noch zentrieren. 1 Pixel. Links.")]],
];

// What Clawd says to what's happening right now, a new action needs an entry
const reactions: Record<string, string[]> = {
  "Running a command": [
    v("I pressed the big button. Oops?", "I pressed the big button. Oops? 💀", "Großen Knopf gedrückt. Es war ein Knopf. Erlaubt."),
    v("I'm watching the terminal go brrr", "I'm watching the terminal go brrr fr", "Das Terminal macht brrr. Lärmpegel im Rahmen."),
    v("I have my claws crossed for this command", "I have my claws crossed for this command 🤞", "Scheren gekreuzt für diesen Befehl. Beide."),
    v("I'm reading the output like tea leaves", "I'm reading the output like tea leaves 🔮", "Ausgabe gelesen wie Teesatz. Prognose: Regen."),
    v("Clawd is blowing on the terminal for luck", "Clawd is blowing on the terminal for luck lol", "Clawd pustet fürs Glück aufs Terminal. Beschlagen. Erlaubt."),
    v("I asked the shell nicely", "I asked the shell nicely 🙏", "Ich habe die Shell höflich gefragt. Antwort steht aus."),
    v("I hope that wasn't the wrong folder", "I hope that wasn't the wrong folder 😭", "Hoffentlich nicht der falsche Ordner. Hoffnung eingereicht."),
    v("Clawd is waiting for the exit code", "Clawd is waiting for the exit code, lowkey nervous", "Clawd wartet auf den Exit-Code. Wartenummer 4.812."),
    v("I'm guarding the terminal from bugs", "I'm guarding the terminal from bugs 💪", "Ich bewache das Terminal vor Bugs. Kontrollpunkt besetzt."),
    v("Beep boop, I speak fluent shell", "Beep boop, I speak fluent shell, no cap", "Piep. Fließend Shell. Zertifikat ausstehend."),
    v("I typed nothing and it still ran", "I typed nothing and it still ran 💀", "Nichts getippt. Lief trotzdem. Kein Verstoß."),
  ],
  "Running the tests": [
    v("Green, please be green", "Green, please be green 🙏", "Grün, bitte. Antrag auf Grün gestellt."),
    v("Clawd has every claw crossed", "Clawd has every claw crossed 🤞", "Clawd hat alle Scheren gekreuzt. Anzahl: zwei."),
    v("I bribed the tests with snacks", "I bribed the tests with snacks lol", "Tests mit Snacks bestochen. Nicht gemeldet."),
    v("I can't watch. I'm watching.", "I can't watch. I'm watching. 😭", "Ich kann nicht hinsehen. Ich sehe hin. Beides protokolliert."),
    v("I'm rooting for every single test", "I'm rooting for every single test fr", "Ich drücke jedem Test einzeln die Daumen. Schriftlich."),
    v("I'm reading the dots like tea leaves", "I'm reading the dots like tea leaves 🔮", "Punkte gelesen wie Teesatz. Aussicht: Punkte."),
    v("Clawd wrote a good luck note to each test", "Clawd wrote a good luck note to each test 🥲", "Clawd schrieb jedem Test eine Glückwunschkarte. Porto bezahlt."),
    v("Please don't be flaky, please don't be flaky", "Please don't be flaky, please don't be flaky 😭", "Bitte nicht flaky sein. Antrag zweimal gestellt."),
    v("It passed on my claw", "It passed on my claw 🗿", "Bestanden auf meiner Schere. Die Schere ist kein CI."),
    v("I'm hugging the test runner", "I'm hugging the test runner, no cap", "Ich umarme den Testrunner. Körperkontakt erlaubt."),
  ],
  Building: [
    v("I'm stacking bricks very carefully", "I'm stacking bricks very carefully 🧱", "Ziegel gestapelt. Vorsichtig. Helm auf."),
    v("Clawd is wearing a tiny hard hat", "Clawd is wearing a tiny hard hat 👷", "Clawd trägt einen winzigen Bauhelm. Pflicht auf der Baustelle."),
    v("I'm watching the progress bar like a movie", "I'm watching the progress bar like a movie 🍿", "Ich schaue den Fortschrittsbalken. Spielfilmlänge."),
    v("It compiles on my claw", "It compiles on my claw 🗿", "Kompiliert auf meiner Schere. Die Schere ist nicht Produktion."),
    v("I'm feeding the compiler. It's picky.", "I'm feeding the compiler. It's picky fr", "Ich füttere den Compiler. Wählerisch. Menü abgelehnt."),
    v("Clawd is sweeping up the sawdust", "Clawd is sweeping up the sawdust lol", "Clawd fegt die Sägespäne. Kehrwoche."),
    v("I'm hitting it with a tiny hammer", "I'm hitting it with a tiny hammer 🔨", "Ich haue mit einem winzigen Hammer drauf. Reparatur genehmigt."),
    v("Almost done. That's what I always say.", "Almost done. That's what I always say 💀", "Fast fertig. Erklärung erfolgt täglich seit Montag."),
    v("I put the bundle on a diet", "I put the bundle on a diet, tuff", "Das Bundle ist auf Diät. Gewicht: immer noch viel."),
    v("I'm supervising the bricks", "I'm supervising the bricks 🗿", "Ich beaufsichtige die Ziegel. Die Ziegel kooperieren."),
  ],
  Linting: [
    v("I got told off for a missing comma", "I got told off for a missing comma 😭", "Verwarnt wegen eines fehlenden Kommas. Bußgeld: ein Komma."),
    v("Clawd is ironing the code", "Clawd is ironing the code fr", "Clawd bügelt den Code. Falten entfernt."),
    v("I'm picking lint out of my shell", "I'm picking lint out of my shell lol", "Ich pule Fussel aus meinem Panzer. Fussel beschlagnahmt."),
    v("I sorted the imports by smell", "I sorted the imports by smell 👃", "Imports nach Geruch sortiert. Verfahren nicht zugelassen."),
    v("Clawd lost an argument with a semicolon", "Clawd lost an argument with a semicolon 💀", "Clawd verlor einen Streit mit einem Semikolon. Berufung läuft."),
    v("I'm combing the code's hair", "I'm combing the code's hair 💅", "Ich kämme dem Code die Haare. Scheitel: links."),
    v("The linter says I have opinions", "The linter says I have opinions. Real.", "Der Linter sagt, ich habe Meinungen. Meinungen vermerkt."),
    v("I fixed the spaces. So many spaces.", "I fixed the spaces. So many spaces 😭", "Leerzeichen korrigiert. Alle 4.000. Abgezeichnet."),
    v("I'm tidying up before guests arrive", "I'm tidying up before guests arrive, no cap", "Aufräumen vor Besuch. Kehrwoche vorgezogen."),
  ],
  "Installing packages": [
    v("node_modules just ate my house", "node_modules just ate my house 💀", "node_modules hat mein Haus verschluckt. Schaden gemeldet."),
    v("Clawd is unpacking boxes", "Clawd is unpacking boxes 📦", "Clawd packt Kartons aus. Zählung läuft."),
    v("I'm carrying packages, one claw at a time", "I'm carrying packages, one claw at a time fr", "Pakete getragen. Eine Schere pro Paket. Vorschrift."),
    v("I hope nobody ordered another left-pad", "I hope nobody ordered another left-pad lol", "Hoffentlich kein neues left-pad. Hoffnung eingereicht."),
    v("Clawd signed for 847 packages", "Clawd signed for 847 packages 😭", "Clawd hat 847 Pakete quittiert. Einzeln."),
    v("My hard drive just sighed", "My hard drive just sighed 🥲", "Die Festplatte hat geseufzt. Protokolliert."),
    v("I'm reading every license. Not really.", "I'm reading every license. Not really lol", "Jede Lizenz gelesen. Falschaussage. Vermerkt."),
    v("One dependency brought all its friends", "One dependency brought all its friends 💀", "Eine Abhängigkeit kam mit Freunden. Ohne Anmeldung."),
    v("I'm stacking boxes in the hallway", "I'm stacking boxes in the hallway 📦", "Kartons im Flur gestapelt. Fluchtweg frei. Knapp."),
  ],
  Committing: [
    v("I'm signing it with a tiny claw print", "I'm signing it with a tiny claw print ✍", "Unterschrift: ein kleiner Scherenabdruck. Gültig."),
    v("Clawd wrote a very serious commit message", "Clawd wrote a very serious commit message 🗿", "Clawd hat eine sehr ernste Commit-Nachricht verfasst."),
    v("It's official now. No take-backs.", "It's official now. No take-backs fr", "Jetzt amtlich. Kein Rücktritt."),
    v("I'm saving my progress before the boss fight", "I'm saving my progress before the boss fight ⚔", "Spielstand gesichert. Vor dem Endgegner. Vorschrift."),
    v("Clawd is writing history, literally", "Clawd is writing history, literally 📜", "Clawd schreibt Geschichte. Wörtlich. Archiv."),
    v("Dear diary, today we changed some code", "Dear diary, today we changed some code 🥲", "Liebes Tagebuch. Heute Code geändert. Ende."),
    v("I'm taking a snapshot. Say cheese!", "I'm taking a snapshot. Say cheese! 📸", "Beweisfoto angefertigt. Bitte lächeln."),
    v("That one's going in the scrapbook", "That one's going in the scrapbook fr", "Kommt ins Album. Seite 4."),
    v("I'm pressing the save button of destiny", "I'm pressing the save button of destiny, no cap", "Speicherknopf des Schicksals gedrückt. Einmal."),
  ],
  Pushing: [
    v("Off it goes! Bye, little commits", "Off it goes! Bye, little commits 👋", "Abgeschickt. Tschüss, kleine Commits."),
    v("Clawd is waving at the remote", "Clawd is waving at the remote lol", "Clawd winkt dem Remote. Dienstlich."),
    v("I'm pushing with both claws", "I'm pushing with both claws 💪", "Mit beiden Scheren geschoben. Zulässig."),
    v("Into the cloud with you", "Into the cloud with you ☁", "In die Wolke damit. Wetter: bewölkt."),
    v("I hope the remote is in a good mood", "I hope the remote is in a good mood 🙏", "Hoffentlich ist das Remote gut gelaunt. Ungeprüft."),
    v("Clawd is holding the door for the commits", "Clawd is holding the door for the commits, gentleman fr", "Clawd hält den Commits die Tür auf. Höflichkeit Pflicht."),
    v("Go on, little branch, see the world", "Go on, little branch, see the world 🥲", "Los, kleiner Branch. Reisepass liegt bei."),
    v("I'm mailing our code to the internet", "I'm mailing our code to the internet 📮", "Code per Post ins Internet. Einschreiben."),
    v("Heave! Ho! There it goes.", "Heave! Ho! There it goes 🚀", "Hau ruck. Abgefahren."),
  ],
  "Syncing with git": [
    v("I'm hoping for no merge conflicts", "I'm hoping for no merge conflicts 🙏", "Keine Merge-Konflikte. Antrag gestellt."),
    v("Clawd is untangling the branches", "Clawd is untangling the branches fr", "Clawd entwirrt die Branches. Knoten 3 von 40."),
    v("I brought the latest snacks from the remote", "I brought the latest snacks from the remote lol", "Neueste Snacks vom Remote mitgebracht. Verzollt."),
    v("Clawd is making everyone agree", "Clawd is making everyone agree 🤝", "Clawd sorgt für Einigkeit. Per Bescheid."),
    v("I'm stitching the timelines back together", "I'm stitching the timelines back together, multiverse moment", "Zeitlinien zusammengenäht. Naht hält. Vorerst."),
    v("I'm catching up on the gossip", "I'm catching up on the gossip 👀", "Klatsch nachgeholt. Aktenkundig."),
    v("Please, no conflicts today", "Please, no conflicts today 😭", "Bitte heute keine Konflikte. Formular K-0."),
    v("I fetched. Good boy, me.", "I fetched. Good boy, me 🐶", "Fetch erledigt. Braver Clawd. Selbstlob erlaubt."),
  ],
  "Checking git": [
    v("I'm reading the diary of this repo", "I'm reading the diary of this repo 📖", "Ich lese das Tagebuch dieses Repos. Akteneinsicht."),
    v("I'm checking who wrote this. Oh. It was us.", "I'm checking who wrote this. Oh. It was us 💀", "Wer hat das geschrieben? Wir. Vorgang eingestellt."),
    v("Clawd is snooping through the history", "Clawd is snooping through the history 👀", "Clawd schnüffelt in der Historie. Beschluss liegt vor."),
    v("I asked git what happened. It sighed.", "I asked git what happened. It sighed 🥲", "Git gefragt, was passiert ist. Git hat geseufzt."),
    v("I'm looking at what we changed. Yikes.", "I'm looking at what we changed. Yikes 😭", "Änderungen gesichtet. Bedenklich. Zur Kenntnis genommen."),
    v("Clawd is counting the untracked files", "Clawd is counting the untracked files fr", "Clawd zählt ungetrackte Dateien. Strichliste anbei."),
    v("I'm reading the log like a mystery novel", "I'm reading the log like a mystery novel 🔍", "Ich lese das Log wie einen Krimi. Täter: wir."),
    v("I'm comparing before and after photos", "I'm comparing before and after photos lol", "Vorher-Nachher-Fotos verglichen. Unterschied festgestellt."),
    v("git says we're on a branch. I'm in a tree.", "git says we're on a branch. I'm in a tree 🌳", "Git sagt: Branch. Ich sitze im Baum. Beides korrekt."),
  ],
  "Talking to GitHub": [
    v("I'm waving at the octocat", "I'm waving at the octocat 👋", "Ich winke der Octocat. Dienstweg eingehalten."),
    v("Clawd is sending the octocat a letter", "Clawd is sending the octocat a letter 💌", "Clawd schreibt der Octocat einen Brief. Porto bezahlt."),
    v("I'm checking if CI likes me yet", "I'm checking if CI likes me yet 🥺", "Mag mich die CI schon? Prüfung läuft."),
    v("I'm reading the checks with one eye open", "I'm reading the checks with one eye open 😭", "Checks gelesen. Ein Auge offen. Vorschrift."),
    v("Clawd left a tiny comment", "Clawd left a tiny comment, no cap", "Clawd hat einen winzigen Kommentar hinterlassen. Aktenkundig."),
    v("I'm tapping on GitHub's window", "I'm tapping on GitHub's window lol", "Ich klopfe an GitHubs Fenster. Keine Antwort."),
    v("I hope that check goes green", "I hope that check goes green 🙏", "Hoffentlich wird der Check grün. Antrag auf Grün."),
    v("Clawd is asking for a review, politely", "Clawd is asking for a review, politely fr", "Clawd bittet höflich um Review. Formular R-2."),
  ],
  "Deleting files": [
    v("Snip snip, gone", "Snip snip, gone 💀", "Schnipp schnapp. Weg. Entsorgt."),
    v("I'm holding a tiny funeral", "I'm holding a tiny funeral 🪦", "Kleine Beerdigung. Teilnehmer: einer."),
    v("Clawd didn't see anything", "Clawd didn't see anything 🤫", "Clawd hat nichts gesehen. Zeugenaussage verweigert."),
    v("Goodbye, little file. I barely knew you.", "Goodbye, little file. I barely knew you 🥲", "Lebe wohl, kleine Datei. Kaum gekannt."),
    v("Clawd says it was time", "Clawd says it was time fr", "Clawd sagt, es war Zeit. Bescheid ergangen."),
    v("Less code, fewer bugs. I'm a genius.", "Less code, fewer bugs. I'm a genius 🗿", "Weniger Code, weniger Bugs. Genie amtlich bestätigt."),
    v("I'm emptying the snack wrappers", "I'm emptying the snack wrappers lol", "Snackverpackungen entsorgt. Gelber Sack."),
    v("I swear that file was like this", "I swear that file was like this 😭", "Diese Datei war schon so. Eidesstattlich."),
    v("Into the void, little bytes", "Into the void, little bytes 🕳", "Ab ins Nichts, kleine Bytes. Kein Verstoß."),
  ],
  "Running containers": [
    v("I'm stacking containers like a tiny dock worker", "I'm stacking containers like a tiny dock worker fr", "Container gestapelt. Kleinster Hafenarbeiter im Landkreis."),
    v("Clawd is living in a box, by choice", "Clawd is living in a box, by choice 📦", "Clawd wohnt im Karton. Freiwillig. Gemeldet."),
    v("I'm riding the whale", "I'm riding the whale 🐳", "Ich reite auf dem Wal. Schwimmweste an."),
    v("Clawd is packing a very small suitcase", "Clawd is packing a very small suitcase 🧳", "Clawd packt einen sehr kleinen Koffer. Handgepäck."),
    v("It works in my container", "It works in my container 🗿", "Läuft in meinem Container. Ausreichend."),
    v("I'm putting boxes inside boxes", "I'm putting boxes inside boxes lol", "Kartons in Kartons. Verschachtelung genehmigt."),
    v("I'm waving at the whale", "I'm waving at the whale 👋", "Ich winke dem Wal. Der Wal winkt nicht."),
    v("Clawd is pulling images all day", "Clawd is pulling images all day, no cap", "Clawd zieht den ganzen Tag Images. Schichtdienst."),
  ],
  "Searching the code": [
    v("I'm digging through the code like a beach", "I'm digging through the code like a beach 🏖", "Ich grabe im Code wie am Strand. Eimer dabei."),
    v("I lost my snack somewhere in the code", "I lost my snack somewhere in the code 😭", "Snack im Code verloren. Fundbüro informiert."),
    v("I'm sniffing for clues, detective hat on", "I'm sniffing for clues, detective hat on 🕵", "Detektivhut auf. Spurensuche läuft."),
    v("Clawd found something. It was lint.", "Clawd found something. It was lint 💀", "Clawd hat etwas gefunden. Es war Fussel."),
    v("I know it's in here somewhere", "I know it's in here somewhere fr", "Es ist hier irgendwo. Durchsuchung läuft."),
    v("I'm turning over every rock in this repo", "I'm turning over every rock in this repo 🪨", "Jeden Stein im Repo umgedreht. Unter allen: Steine."),
    v("Clawd checked under the couch too", "Clawd checked under the couch too lol", "Clawd hat auch unterm Sofa nachgesehen. Negativ."),
    v("I'm following a trail of semicolons", "I'm following a trail of semicolons 👣", "Ich folge einer Spur aus Semikolons. Spur kalt."),
    v("It's always in the last file", "It's always in the last file 🗿", "Es ist immer in der letzten Datei. Erfahrungswert."),
    v("I'm squinting at the search results", "I'm squinting at the search results 🧐", "Suchergebnisse geprüft. Mit zusammengekniffenen Augen."),
    v("I found it! No wait, that's a different one.", "I found it! No wait, that's a different one 😭", "Gefunden. Nein. Anderes Ding. Akte bleibt offen."),
  ],
  "Browsing the web": [
    v("I'm surfing the web on a tiny board", "I'm surfing the web on a tiny board 🏄", "Ich surfe auf einem winzigen Brett. Neoprenpflicht."),
    v("I opened 40 tabs. Send help.", "I opened 40 tabs. Send help 😭", "40 Tabs offen. Hilfe angefordert."),
    v("I only went in for one page", "I only went in for one page, trust", "Wollte nur eine Seite. Zuständigkeit überschritten."),
    v("Clawd fell down a rabbit hole", "Clawd fell down a rabbit hole 🐇", "Clawd ist in den Kaninchenbau gefallen. Tiefe: unbekannt."),
    v("I'm reading the comments. Bad idea.", "I'm reading the comments. Bad idea 💀", "Kommentare gelesen. Schlechter Entschluss. Aktenkundig."),
    v("I'm checking if this is still true", "I'm checking if this is still true fr", "Ist das noch aktuell? Prüfung läuft."),
    v("Clawd promises it's for work", "Clawd promises it's for work 🤞", "Clawd versichert: dienstlich. Glaubhaft."),
    v("I found the docs. They're from 2014.", "I found the docs. They're from 2014 💀", "Doku gefunden. Stand: 2014. Gültig."),
    v("I'm reading the fine print with a tiny lens", "I'm reading the fine print with a tiny lens 🔍", "Kleingedrucktes mit winziger Lupe gelesen. Vorschrift."),
    v("I declined all the cookies. Ate them first.", "I declined all the cookies. Ate them first 🍪", "Alle Cookies abgelehnt. Vorher gegessen."),
  ],
  "Running a subagent": [
    v("I called a friend for help", "I called a friend for help 📞", "Einen Freund angerufen. Amtshilfe."),
    v("Clawd is bossing around a tiny Clawd", "Clawd is bossing around a tiny Clawd lol", "Clawd kommandiert einen winzigen Clawd herum. Dienstweg."),
    v("I hired an intern. It's also me.", "I hired an intern. It's also me 💀", "Praktikant eingestellt. Auch ich. Personalakte doppelt."),
    v("I'm supervising from a small chair", "I'm supervising from a small chair 🪑", "Aufsicht von einem kleinen Stuhl aus. Zulässig."),
    v("I delegated. Very senior of me.", "I delegated. Very senior of me 🗿", "Delegiert. Sehr leitend. Besoldungsgruppe A13."),
    v("Clawd cloned itself. It's fine.", "Clawd cloned itself. It's fine 🙂", "Clawd hat sich geklont. Kein Verstoß."),
    v("My tiny coworker is doing great", "My tiny coworker is doing great fr", "Mein winziger Kollege macht das gut. Beurteilung: gut."),
    v("I'm taking credit for this later", "I'm taking credit for this later, no cap", "Die Lorbeeren nehme ich später. Vorgemerkt."),
    v("I sent a smaller me into the code", "I sent a smaller me into the code 🫡", "Ein kleineres Ich in den Code geschickt. Dienstreise."),
    v("I'm waiting for the report, feet up", "I'm waiting for the report, feet up 😎", "Warte auf den Bericht. Füße hoch. Pausenregelung."),
  ],
  Thinking: [
    v("I'm thinking very, very hard", "I'm thinking very, very hard 🤔", "Ich denke sehr, sehr angestrengt. Lärmschutz beachtet."),
    v("Smoke is coming out of my ears", "Smoke is coming out of my ears 💀", "Rauch aus den Ohren. Feuerwehr verständigt."),
    v("Hold on, I almost had it", "Hold on, I almost had it 😭", "Moment. Fast gehabt. Wiedervorlage."),
    v("Clawd is staring into the middle distance", "Clawd is staring into the middle distance 🗿", "Clawd starrt ins Leere. Mittlere Entfernung."),
    v("I'm loading a big thought", "I'm loading a big thought ⏳", "Großer Gedanke wird geladen. Wartezeit: unbekannt."),
    v("My one brain cell is on overtime", "My one brain cell is on overtime fr", "Meine eine Gehirnzelle macht Überstunden. Genehmigt."),
    v("Clawd is carrying the one", "Clawd is carrying the one lol", "Clawd trägt die Eins. Übertrag korrekt."),
    v("I'm thinking about thinking", "I'm thinking about thinking 🤯", "Ich denke über das Denken nach. Rekursion genehmigt."),
    v("Wait. No. Wait. Yes.", "Wait. No. Wait. Yes. 💡", "Moment. Nein. Moment. Ja. Endgültig."),
    v("I'm consulting my inner crab", "I'm consulting my inner crab, no cap", "Ich frage meinen inneren Krebs. Gutachten steht aus."),
    v("I had an idea, it's loading", "I had an idea, it's loading fr", "Idee gehabt. Wird geladen. Fortschritt: 3 Prozent."),
    v("Clawd can hear the gears from here", "Clawd can hear the gears from here ⚙", "Clawd hört die Zahnräder. Lärmpegel im Rahmen."),
  ],
  Working: [
    v("I'm doing something. Don't ask what.", "I'm doing something. Don't ask what 🤫", "Ich tue etwas. Nicht nachfragen. Dienstgeheimnis."),
    v("Clawd is very busy and important", "Clawd is very busy and important 🗿", "Clawd ist sehr beschäftigt und wichtig. Amtlich."),
    v("My claws are full", "My claws are full fr", "Scheren voll. Keine Kapazität."),
    v("I'm pulling levers, some of them real", "I'm pulling levers, some of them real lol", "Ich ziehe Hebel. Einige davon echt."),
    v("Clawd is on it, whatever it is", "Clawd is on it, whatever it is 🫡", "Clawd kümmert sich. Worum auch immer."),
    v("I'm being extremely productive, trust me", "I'm being extremely productive, trust me 😤", "Extrem produktiv. Vertrauen Sie mir. Bitte."),
    v("I'm doing the thing with the stuff", "I'm doing the thing with the stuff, no cap", "Ich mache das Ding mit dem Zeug. Vorschriftsgemäß."),
    v("I'm busy. Very official.", "I'm busy. Very official. 💼", "Beschäftigt. Sehr dienstlich."),
    v("Clawd looks busy, and that's half the job", "Clawd looks busy, and that's half the job 💀", "Clawd sieht beschäftigt aus. Das ist die halbe Arbeit."),
  ],
  "Asking you something": [
    v("I have a question! Claw raised.", "I have a question! Claw raised 🙋", "Frage. Schere gehoben. Wortmeldung."),
    v("Clawd is waiting for your answer, patiently", "Clawd is waiting for your answer, patiently 🥺", "Clawd wartet auf Ihre Antwort. Geduld: amtlich."),
    v("Your turn! I'm all ears. I have no ears.", "Your turn! I'm all ears. I have no ears 💀", "Sie sind dran. Ganz Ohr. Ohren: keine."),
    v("I can't decide, you pick", "I can't decide, you pick 😭", "Ich kann mich nicht entscheiden. Zuständig: Sie."),
    v("I need a grown-up", "I need a grown-up fr", "Ich brauche einen Erwachsenen. Antrag gestellt."),
    v("Clawd is holding up a tiny sign", "Clawd is holding up a tiny sign 🪧", "Clawd hält ein winziges Schild hoch. Aufschrift: bitte."),
    v("I'm tapping my claws, no pressure", "I'm tapping my claws, no pressure 👀", "Ich trommle mit den Scheren. Kein Druck."),
    v("Pick one. I'll pretend I agree.", "Pick one. I'll pretend I agree lol", "Wählen Sie eins. Ich stimme zu. Zum Schein."),
    v("I'm waiting right here. Staring.", "I'm waiting right here. Staring. 🗿", "Ich warte genau hier. Starrend. Zulässig."),
  ],
  Planning: [
    v("I'm drawing a plan on a napkin", "I'm drawing a plan on a napkin ✏", "Plan auf eine Serviette gemalt. Maßstab 1:1."),
    v("Clawd made a big map with an X on it", "Clawd made a big map with an X on it 🗺", "Clawd hat eine große Karte. Mit einem X. Grabungsgenehmigung fehlt."),
    v("I have a plan. It has snacks in it.", "I have a plan. It has snacks in it fr", "Ich habe einen Plan. Snacks sind enthalten."),
    v("Step one: don't panic", "Step one: don't panic 😭", "Schritt eins: keine Panik. Vorschrift."),
    v("Clawd drew arrows. So many arrows.", "Clawd drew arrows. So many arrows 💀", "Clawd hat Pfeile gezeichnet. Sehr viele. Zu viele."),
    v("I'm making a list and checking it twice", "I'm making a list and checking it twice 📝", "Liste gemacht. Zweimal geprüft. Gestempelt."),
    v("This plan has a backup plan", "This plan has a backup plan, big brain", "Dieser Plan hat einen Ersatzplan. Und Formulare."),
    v("I'm moving tiny figures around a map", "I'm moving tiny figures around a map, general mode", "Kleine Figuren auf der Karte verschoben. Manöver."),
    v("Measure twice, snip once", "Measure twice, snip once ✂", "Zweimal messen. Einmal schnippen."),
  ],
  "Using a skill": [
    v("I'm showing off my new trick", "I'm showing off my new trick 😎", "Neuer Trick wird vorgeführt. Zulassung ausstehend."),
    v("Clawd read the manual for once", "Clawd read the manual for once 💀", "Clawd hat ausnahmsweise das Handbuch gelesen. Seite 1."),
    v("I learned this one yesterday", "I learned this one yesterday, no cap", "Gestern gelernt. Heute Fachkraft."),
    v("Clawd has been practicing this", "Clawd has been practicing this fr", "Clawd hat das geübt. Nachweis anbei."),
    v("Watch this, I'm a professional", "Watch this, I'm a professional 🗿", "Achtung. Fachpersonal am Werk."),
    v("I'm following the recipe exactly", "I'm following the recipe exactly 🍳", "Rezept exakt befolgt. Abweichung: null."),
    v("I have a certificate for this. Somewhere.", "I have a certificate for this. Somewhere 😭", "Ich habe ein Zertifikat dafür. Irgendwo."),
  ],
  "Working on a page": [
    v("I'm making something pretty", "I'm making something pretty 💅", "Ich mache etwas Hübsches. Antrag auf Schönheit."),
    v("Clawd is hanging it on the fridge", "Clawd is hanging it on the fridge 🥲", "Clawd hängt es an den Kühlschrank. Magnet genehmigt."),
    v("I'm choosing a font for way too long", "I'm choosing a font for way too long 😭", "Schriftart wird gewählt. Seit 40 Minuten."),
    v("I'm picking colors, this takes hours", "I'm picking colors, this takes hours fr", "Farben ausgesucht. Dauer: Stunden. Planmäßig."),
    v("Clawd moved the button one more time", "Clawd moved the button one more time lol", "Clawd hat den Knopf noch einmal verschoben. 1 Pixel."),
    v("I'm adding a tiny bit of sparkle", "I'm adding a tiny bit of sparkle, slay", "Ein kleines bisschen Glitzer ergänzt. Genehmigungspflichtig."),
    v("It looks great on my very small screen", "It looks great on my very small screen, trust", "Sieht toll aus. Auf meinem sehr kleinen Bildschirm."),
  ],
  "Looking for a tool": [
    v("I'm rummaging through the toolbox", "I'm rummaging through the toolbox 🧰", "Ich wühle im Werkzeugkasten. Gründlich."),
    v("Clawd lost the tiny hammer", "Clawd lost the tiny hammer 😭", "Clawd hat den winzigen Hammer verloren. Verlustmeldung."),
    v("I know I put that wrench somewhere", "I know I put that wrench somewhere fr", "Der Schraubenschlüssel war hier. Irgendwo. Fahndung läuft."),
    v("Clawd is checking every drawer", "Clawd is checking every drawer 🔍", "Clawd prüft jede Schublade. Einzeln."),
    v("It's always in the last drawer", "It's always in the last drawer 🗿", "Es ist immer in der letzten Schublade. Bestätigt."),
    v("I found a tool. Wrong one.", "I found a tool. Wrong one 💀", "Werkzeug gefunden. Falsches. Rückgabe."),
    v("I'm reading the labels on the toolbox", "I'm reading the labels on the toolbox lol", "Ich lese die Etiketten am Werkzeugkasten. Alle."),
  ],
  "Using a connector": [
    v("I'm making a phone call", "I'm making a phone call 📞", "Ich telefoniere. Dienstlich."),
    v("Clawd is plugging in another cable", "Clawd is plugging in another cable 🔌", "Clawd steckt noch ein Kabel ein. Steckdose überlastet."),
    v("I know a guy. He has an API.", "I know a guy. He has an API 😎", "Ich kenne einen. Er hat eine API."),
    v("Clawd is asking another app nicely", "Clawd is asking another app nicely 🙏", "Clawd fragt eine andere App höflich. Amtshilfe."),
    v("I'm passing notes between apps", "I'm passing notes between apps 📝", "Ich reiche Zettel zwischen Apps weiter. Laufbote."),
    v("I have a friend on the outside", "I have a friend on the outside fr", "Ich habe Kontakte draußen. Vertraulich."),
    v("Hold please, I'm on the other line", "Hold please, I'm on the other line ☎", "Bitte warten. Ich bin auf der anderen Leitung."),
  ],
  "Setting a timer": [
    v("I set a tiny alarm", "I set a tiny alarm ⏰", "Winzigen Wecker gestellt. Weckzeit amtlich."),
    v("Clawd is watching the clock", "Clawd is watching the clock 👀", "Clawd beobachtet die Uhr. Sie geht. Langsam."),
    v("Wake me when it's done", "Wake me when it's done 😴", "Wecken bei Fertigstellung. Formular W-1."),
    v("I'm counting to a very big number", "I'm counting to a very big number fr", "Ich zähle bis zu einer sehr großen Zahl. Stand: 4."),
    v("Clawd will be back. Probably.", "Clawd will be back. Probably. 🗿", "Clawd kommt wieder. Vermutlich."),
    v("I'm watching the pot, it won't boil", "I'm watching the pot, it won't boil 😭", "Ich beobachte den Topf. Er kocht nicht. Vorschrift."),
    v("I'll just wait here, it's fine", "I'll just wait here, it's fine 🙂", "Ich warte hier. Alles in Ordnung. Amtlich."),
  ],
  "Managing sessions": [
    v("I'm tidying the sidebar", "I'm tidying the sidebar 🧹", "Seitenleiste aufgeräumt. Kehrwoche."),
    v("Clawd is herding sessions", "Clawd is herding sessions fr", "Clawd hütet Sessions. Herde vollzählig."),
    v("I'm passing a note to another me", "I'm passing a note to another me 📝", "Zettel an ein anderes Ich weitergereicht. Hauspost."),
    v("Clawd is sorting the chats by vibe", "Clawd is sorting the chats by vibe, no cap", "Clawd sortiert die Chats nach Stimmung. Verfahren nicht zugelassen."),
    v("I'm putting the other Clawds to work", "I'm putting the other Clawds to work 😤", "Die anderen Clawds arbeiten jetzt. Dienstplan hängt aus."),
    v("I'm organizing my many selves", "I'm organizing my many selves, multiverse moment", "Ich ordne meine vielen Ichs. Personalakte wächst."),
    v("I labeled everything. You're welcome.", "I labeled everything. You're welcome 🗿", "Alles beschriftet. Bitte sehr."),
  ],
};

function actionLines(action: string) {
  const file = action.match(/^(?:Editing|Reading) (.+)$/)?.[1];
  const fileTypeLines = fileLines.filter(([type]) => file && type.test(file)).flatMap(([, lines]) => lines);
  if (action.startsWith("Editing")) {
    return [
      v(`I'm holding the pen for ${file}`, `I'm holding the pen for ${file} ✍`, `Ich führe die Feder für ${file}. Amtlich.`),
      v(`I'm proofreading ${file} very seriously`, `I'm proofreading ${file} very seriously 🧐`, `${file} wird sehr ernst Korrektur gelesen.`),
      v(`Clawd drew a little heart in ${file}`, `Clawd drew a little heart in ${file} 🫶`, `Clawd hat ein kleines Herz in ${file} gemalt. Nicht gemeldet.`),
      v(`I'm fixing ${file}. Or breaking it. We'll see.`, `I'm fixing ${file}. Or breaking it. We'll see 💀`, `Ich repariere ${file}. Oder zerstöre es. Ergebnis offen.`),
      v(`I left a tiny claw mark on ${file}`, `I left a tiny claw mark on ${file} lol`, `Kleiner Scherenabdruck auf ${file}. Beweismittel.`),
      v(`Clawd is rewriting ${file} from memory`, `Clawd is rewriting ${file} from memory fr`, `Clawd schreibt ${file} aus dem Gedächtnis neu. Teilweise.`),
      v(`I'm whispering sweet nothings to ${file}`, `I'm whispering sweet nothings to ${file} 🥰`, `Ich flüstere ${file} Nettigkeiten zu. Erlaubt.`),
      v(`${file} looks better already. Doesn't it?`, `${file} looks better already. Doesn't it? 🥺`, `${file} sieht schon besser aus. Nicht wahr. Bestätigt.`),
      v(`I'm moving things around in ${file} with one claw`, `I'm moving things around in ${file} with one claw, trust`, `Ich räume ${file} um. Mit einer Schere.`),
      v(`I hope ${file} isn't load-bearing`, `I hope ${file} isn't load-bearing 😭`, `Hoffentlich ist ${file} keine tragende Wand.`),
      ...fileTypeLines,
    ];
  }
  if (action.startsWith("Reading")) {
    return [
      v(`I'm reading ${file} upside down`, `I'm reading ${file} upside down 🙃`, `Ich lese ${file} kopfüber. Zulässig.`),
      v(`I took notes on ${file}. They're all drawings.`, `I took notes on ${file}. They're all drawings lol`, `Notizen zu ${file}. Ausschließlich Zeichnungen.`),
      v(`Clawd is sniffing ${file}`, `Clawd is sniffing ${file} 👃`, `Clawd beschnuppert ${file}. Geruchsprobe genommen.`),
      v(`I'm reading ${file} out loud to myself`, `I'm reading ${file} out loud to myself fr`, `Ich lese mir ${file} laut vor. Ruhezeiten beachtet.`),
      v(`Who wrote ${file}? I have questions.`, `Who wrote ${file}? I have questions 🤨`, `Wer hat ${file} geschrieben? Vorladung folgt.`),
      v(`Clawd read ${file} and needs a moment`, `Clawd read ${file} and needs a moment 😭`, `Clawd hat ${file} gelesen und braucht einen Moment.`),
      v(`I'm highlighting all of ${file}`, `I'm highlighting all of ${file}, no cap`, `Ich markiere ganz ${file}. Textmarker leer.`),
      v(`${file} has a surprise ending`, `${file} has a surprise ending 👀`, `${file} hat ein überraschendes Ende. Kein Spoiler.`),
      v(`I'm skimming ${file}. Don't tell anyone.`, `I'm skimming ${file}. Don't tell anyone 🤫`, `Ich überfliege ${file}. Nicht weitersagen.`),
      v(`I found a typo in ${file}, I think`, `I found a typo in ${file}, I think 🧐`, `Tippfehler in ${file} gefunden. Vermutlich.`),
      ...fileTypeLines,
    ];
  }
  return reactions[action] ?? [];
}

function failureLines(stats: SessionStats) {
  const lines = [
    v("That didn't work. I saw nothing.", "That didn't work. I saw nothing 🙈", "Das ging schief. Ich habe nichts gesehen."),
    v("Oops. I blame the semicolon.", "Oops. I blame the semicolon 💀", "Hoppla. Schuld: das Semikolon."),
    v("Clawd is pretending that didn't happen", "Clawd is pretending that didn't happen 🗿", "Clawd tut so, als wäre das nicht passiert. Akte zu."),
    v("Ouch, red text. I'm offering a hug.", "Ouch, red text. I'm offering a hug 🫂", "Roter Text. Umarmung wird angeboten."),
    v("I'm sure that was supposed to happen", "I'm sure that was supposed to happen fr", "Das war sicher so vorgesehen. Laut Plan."), v("Clawd will just try that again", "Clawd will just try that again lol", "Clawd versucht es einfach noch mal. Zweiter Antrag."), v("I meant to do that", "I meant to do that, trust", "Das war Absicht. Schriftlich."), v("It worked on my claw", "It worked on my claw 😭", "Lief auf meiner Schere. Die Schere ist nicht Produktion."), v("Have you tried asking nicely?", "Have you tried asking nicely? 🙏", "Schon mal höflich gefragt? Formular H-1."), v("Red text builds character", "Red text builds character, no cap", "Roter Text formt den Charakter. Amtlich."), v("Clawd is reading the error very slowly", "Clawd is reading the error very slowly 🧐", "Clawd liest den Fehler sehr langsam. Wort für Wort."),
  ];
  switch (stats.failedAction) {
    case "Running the tests":
      lines.push(v("Red! I said green!", "Red! I said green! 😭", "Rot. Beantragt war Grün."), v("A test failed. I'm looking at the floor.", "A test failed. I'm looking at the floor 🥲", "Ein Test ist durchgefallen. Ich schaue zu Boden."), v("Clawd is blaming the test, not the code", "Clawd is blaming the test, not the code lol", "Clawd beschuldigt den Test, nicht den Code. Anzeige läuft."), v("I'm rewriting the test. Kidding.", "I'm rewriting the test. Kidding 💀", "Ich schreibe den Test um. Scherz. Vermerkt."), v("That test had it coming", "That test had it coming fr", "Der Test hatte es verdient. Urteil rechtskräftig."));
      break;
    case "Building":
      lines.push(v("The bricks fell over", "The bricks fell over 💀", "Die Ziegel sind umgefallen. Baustelle gesperrt."), v("The compiler spat out my snack", "The compiler spat out my snack 😭", "Der Compiler hat meinen Snack ausgespuckt. Beschwerde eingelegt."), v("Clawd is reading a very long error", "Clawd is reading a very long error 📜", "Clawd liest einen sehr langen Fehler. Seite 12."), v("The build fell down the stairs", "The build fell down the stairs lol", "Der Build ist die Treppe runtergefallen. Unfallbericht folgt."));
      break;
    case "Committing":
      lines.push(v("The commit said no", "The commit said no 😭", "Der Commit hat Nein gesagt. Bescheid ergangen."), v("The hook bit me", "The hook bit me 🪝", "Der Hook hat mich gebissen. Tollwut ausgeschlossen."), v("Clawd was told to try again", "Clawd was told to try again fr", "Clawd soll es erneut versuchen. Wiedervorlage."));
      break;
    case "Pushing":
      lines.push(v("The remote doesn't want our commits", "The remote doesn't want our commits 💀", "Das Remote will unsere Commits nicht. Annahme verweigert."), v("Clawd got pushed back", "Clawd got pushed back lol", "Clawd wurde zurückgeschoben. Einspruch eingelegt."), v("Rejected! How rude.", "Rejected! How rude 😤", "Abgelehnt. Unhöflich. Aktenkundig."));
      break;
    case "Installing packages":
      lines.push(v("The package got lost in the mail", "The package got lost in the mail 📦", "Das Paket ist auf der Post verloren. Nachforschungsauftrag."), v("Clawd is on hold with the registry", "Clawd is on hold with the registry ☎", "Clawd hängt in der Warteschleife der Registry. Platz 812."));
      break;
  }
  if (stats.failures >= 3) {
    lines.push(v(`That's ${stats.failures} fails in a row. I brought tissues.`, `That's ${stats.failures} fails in a row. I brought tissues 😭`, `${stats.failures} Fehlschläge in Folge. Taschentücher bereitgestellt.`), v("Clawd suggests turning it off and on again", "Clawd suggests turning it off and on again 🔌", "Clawd empfiehlt: aus und wieder an. Vorschrift."), v("I'm starting to take this personally", "I'm starting to take this personally fr", "Ich nehme das langsam persönlich. Protokolliert."), v("Clawd has seen this error before. Today.", "Clawd has seen this error before. Today. 💀", "Clawd kennt diesen Fehler. Von heute."));
  }
  return lines;
}

const interruptedLines = [
  v("You stopped me! I was doing so well.", "You stopped me! I was doing so well 😭", "Gestoppt. Mitten im Schnipp. Unterbrechung protokolliert."),
  v("Clawd will just sit here then", "Clawd will just sit here then 🗿", "Clawd sitzt dann eben hier. Wartebereich."),
  v("I stopped. Mid-snip.", "I stopped. Mid-snip. 💀", "Angehalten. Mitten im Schnitt."),
  v("Okay, okay, claws off the keyboard", "Okay, okay, claws off the keyboard 🙌", "Gut. Scheren weg von der Tastatur."),
  v("Fine, I'll put the pen down", "Fine, I'll put the pen down lol", "Na gut. Stift abgelegt."),
  v("Clawd was almost done. Almost!", "Clawd was almost done. Almost! 🥲", "Clawd war fast fertig. Fast. Aktenkundig."),
  v("I'm standing very still now", "I'm standing very still now 🧍", "Ich stehe jetzt sehr still. Haltung korrekt."),
  v("Was it something I said?", "Was it something I said? 🥺", "Lag es an mir? Anfrage gestellt."),
  v("Okay, your way then", "Okay, your way then fr", "Gut. Dann nach Ihrer Vorschrift."),
];

const streakLines: Record<string, (count: number) => string[]> = {
  edit: (count) => [v(`That's ${count} edits in a row. My claws are smoking.`, `That's ${count} edits in a row. My claws are smoking 🔥`, `${count} Änderungen in Folge. Die Scheren rauchen.`), v("Clawd hasn't stopped writing for a while", "Clawd hasn't stopped writing for a while fr", "Clawd schreibt seit Längerem ununterbrochen. Pausenregelung verletzt."), v("I'm on an editing spree, stand back", "I'm on an editing spree, stand back 😤", "Bearbeitungsrausch. Bitte Abstand halten.")],
  read: (count) => [v(`I've read ${count} files in a row. No spoilers.`, `I've read ${count} files in a row. No spoilers 🤫`, `${count} Dateien in Folge gelesen. Keine Spoiler.`), v("Clawd is doing a lot of homework", "Clawd is doing a lot of homework 📚", "Clawd erledigt sehr viele Hausaufgaben. Fristgerecht."), v("I'm reading everything, including the fine print", "I'm reading everything, including the fine print fr", "Ich lese alles. Auch das Kleingedruckte.")],
  command: (count) => [v(`${count} commands in a row. Big button day.`, `${count} commands in a row. Big button day 💀`, `${count} Befehle in Folge. Tag des großen Knopfes.`), v("Clawd has moved into the terminal", "Clawd has moved into the terminal lol", "Clawd ist ins Terminal umgezogen. Ummeldung erfolgt."), v("My button finger is getting tired", "My button finger is getting tired 😭", "Mein Knopffinger ermüdet. Arbeitsschutz informiert.")],
  search: (count) => [v(`${count} searches in a row. Where did it go?`, `${count} searches in a row. Where did it go? 😭`, `${count} Suchen in Folge. Verbleib unbekannt.`), v("Clawd is still looking. It's fine.", "Clawd is still looking. It's fine. 🙂", "Clawd sucht noch. Alles in Ordnung."), v("It has to be in here somewhere", "It has to be in here somewhere fr", "Es muss hier irgendwo sein. Durchsuchung läuft.")],
};

function timeLines(now: Date) {
  const hour = now.getHours();
  const day = now.getDay();
  const lines: string[] = [];
  if (hour < 5) {
    lines.push(v("Clawd says it's past bedtime", "Clawd says it's past bedtime 💀", "Clawd meldet: Schlafenszeit überschritten."), v("I yawned so hard I fell over", "I yawned so hard I fell over lol", "So heftig gegähnt, dass ich umgefallen bin. Unfallbericht."), v("Nothing good happens at this hour. Keep going.", "Nothing good happens at this hour. Keep going 🗿", "Um diese Uhrzeit passiert nichts Gutes. Weitermachen."), v("The bugs come out at night", "The bugs come out at night 🦇", "Nachts kommen die Bugs raus. Erfahrungswert."), v("Clawd can see the moon from the taskbar", "Clawd can see the moon from the taskbar 🌙", "Clawd sieht den Mond aus der Taskleiste. Sicht frei."));
  } else if (hour < 9) {
    lines.push(v("I'm up early and already suspicious", "I'm up early and already suspicious 🤨", "Früh auf. Bereits misstrauisch."), v("I want breakfast. Bytes, ideally.", "I want breakfast. Bytes, ideally 🥐", "Ich will Frühstück. Bytes, bevorzugt."), v("Clawd hasn't had coffee yet, careful", "Clawd hasn't had coffee yet, careful fr", "Clawd hatte noch keinen Kaffee. Vorsicht."), v("Who starts this early? We do.", "Who starts this early? We do 😤", "Wer fängt so früh an? Wir. Dienstbeginn."));
  } else if (hour < 12) {
    lines.push(v("I'm at my best right now, enjoy it", "I'm at my best right now, enjoy it 😎", "Gerade in Bestform. Bitte genießen."), v("I had a second coffee. I'm vibrating.", "I had a second coffee. I'm vibrating ☕", "Zweiter Kaffee. Ich vibriere. Messbar."), v("Clawd has a good feeling about this morning", "Clawd has a good feeling about this morning, no cap", "Clawd hat ein gutes Gefühl für diesen Morgen. Ungeprüft."));
  } else if (hour < 14) {
    lines.push(v("I want lunch. It's always lunch.", "I want lunch. It's always lunch 🍝", "Ich will Mittagessen. Es ist immer Mittag."), v("Clawd is eating at the desk again", "Clawd is eating at the desk again lol", "Clawd isst schon wieder am Schreibtisch. Krümel registriert."), v("I'm dropping crumbs in your keyboard", "I'm dropping crumbs in your keyboard 🤫", "Krümel in Ihrer Tastatur. Mitteilung erfolgt."));
  } else if (hour < 17) {
    lines.push(v("I have the afternoon sleepies", "I have the afternoon sleepies 🥱", "Nachmittagsmüdigkeit. Amtlich festgestellt."), v("Clawd could really go for a nap", "Clawd could really go for a nap fr", "Clawd beantragt ein Nickerchen."), v("The afternoon is very long today", "The afternoon is very long today 😭", "Der Nachmittag ist heute sehr lang. Gemessen."));
  } else if (hour < 20) {
    lines.push(v("I smell dinner. Is that yours? It's mine now.", "I smell dinner. Is that yours? It's mine now 😋", "Ich rieche Abendessen. Ihres? Jetzt meins."), v("Clawd thinks it's almost time to log off. Almost.", "Clawd thinks it's almost time to log off. Almost. 🗿", "Clawd meint, bald ist Feierabend. Bald."), v("One more thing and then we stop. Sure.", "One more thing and then we stop. Sure lol", "Noch eine Sache, dann Schluss. Sicher."));
  } else {
    lines.push(v("I put on my tiny night shift hat", "I put on my tiny night shift hat 🌙", "Winzigen Nachtschichthut aufgesetzt. Dienstkleidung."), v("I'm burning the midnight oil", "I'm burning the midnight oil fr", "Ich arbeite bis tief in die Nacht. Genehmigt."), v("Clawd likes it when it's quiet like this", "Clawd likes it when it's quiet like this 🥲", "Clawd mag es so ruhig. Ruhezeit eingehalten."));
  }
  if (day === 0 || day === 6) {
    lines.push(v("Clawd works weekends too", "Clawd works weekends too 💀", "Clawd arbeitet auch am Wochenende. Zuschlag beantragt."), v("I asked for a day off. Denied by me.", "I asked for a day off. Denied by me 🗿", "Urlaubstag beantragt. Von mir abgelehnt."), v("No meetings today. I love weekends.", "No meetings today. I love weekends fr", "Heute keine Meetings. Wochenende bestätigt."));
  } else if (day === 1) {
    lines.push(v("I have a case of the Mondays", "I have a case of the Mondays 😭", "Montag. Diagnose amtlich."), v("Clawd is pretending it's still Sunday", "Clawd is pretending it's still Sunday 🥲", "Clawd tut so, als wäre noch Sonntag. Kein Verstoß."));
  } else if (day === 5) {
    lines.push(v("I'm already wearing my weekend socks", "I'm already wearing my weekend socks 🧦", "Ich trage schon die Wochenendsocken. Dienstkleidung verletzt."), v("No deploys on Friday, I'm watching", "No deploys on Friday, I'm watching 👀", "Freitags kein Deploy. Ich passe auf."), v("Clawd is mentally at the beach", "Clawd is mentally at the beach 🏖", "Clawd ist gedanklich am Strand. Abwesenheitsnotiz."));
  }
  const date = `${now.getMonth() + 1}-${now.getDate()}`;
  if (date === "12-24" || date === "12-25" || date === "12-26") {
    lines.push(v("I hung a tiny stocking on the terminal", "I hung a tiny stocking on the terminal 🎄", "Winzigen Strumpf am Terminal aufgehängt. Brandschutz geprüft."), v("Clawd is hoping for a bigger context window", "Clawd is hoping for a bigger context window 🙏", "Clawd hofft auf ein größeres Kontextfenster. Wunschzettel abgegeben."), v("I left cookies out for the compiler", "I left cookies out for the compiler 🍪", "Kekse für den Compiler hingestellt. Dienstweg."));
  } else if (date === "10-31") {
    lines.push(v("I'm dressed as a bug. Boo!", "I'm dressed as a bug. Boo! 👻", "Ich bin als Bug verkleidet. Buh. Genehmigt."), v("Clawd is trick-or-treating for tokens", "Clawd is trick-or-treating for tokens 🎃", "Clawd sammelt Süßes. Für Tokens."));
  } else if (date === "1-1") {
    lines.push(v("New year, same bugs", "New year, same bugs 🗿", "Neues Jahr. Gleiche Bugs. Übertrag."), v("My resolution: fewer bugs. Eating them counts.", "My resolution: fewer bugs. Eating them counts fr", "Vorsatz: weniger Bugs. Aufessen zählt."));
  } else if (date === "4-1") {
    lines.push(v("I deleted everything. April fools! Probably.", "I deleted everything. April fools! Probably 💀", "Alles gelöscht. Aprilscherz. Vermutlich."), v("Clawd replaced your semicolons. Just kidding.", "Clawd replaced your semicolons. Just kidding lol", "Clawd hat Ihre Semikolons ersetzt. Scherz. Vermerkt."));
  }
  return lines;
}

function sessionLines(minutes: number) {
  if (minutes < 5) {
    return [v("I just woke up, ready to cause problems", "I just woke up, ready to cause problems 😈", "Gerade aufgewacht. Bereit, Probleme zu verursachen."), v("I'm stretching my little claws", "I'm stretching my little claws 🙆", "Ich dehne meine kleinen Scheren. Aufwärmpflicht."), v("Clawd brought a fresh notebook", "Clawd brought a fresh notebook 📓", "Clawd hat ein frisches Notizbuch mitgebracht. Liniert."), v("Let's see what we break today", "Let's see what we break today fr", "Mal sehen, was wir heute kaputt machen. Plan liegt vor.")];
  }
  if (minutes >= 240) {
    return [v("Go touch grass, I'll wait", "Go touch grass, I'll wait 🌱", "Gehen Sie mal raus. Ich warte. Frist: offen."), v("I have seen things in this session", "I have seen things in this session 💀", "Ich habe in dieser Session Dinge gesehen. Zeugenaussage folgt."), v("Clawd has grown a tiny beard", "Clawd has grown a tiny beard 🧔", "Clawd hat einen winzigen Bart bekommen. Wachstum genehmigt."), v("This session has its own weather now", "This session has its own weather now ⛈", "Diese Session hat jetzt eigenes Wetter. Regen ab 14 Uhr."), v("I can't remember life before this session", "I can't remember life before this session 😭", "Ein Leben vor dieser Session? Nicht aktenkundig.")];
  }
  if (minutes >= 120) {
    return [v("You should drink some water", "You should drink some water fr 💧", "Bitte Wasser trinken. Dienstanweisung."), v("I'm impressed. And a little worried.", "I'm impressed. And a little worried 😭", "Beeindruckt. Und etwas besorgt. Beides vermerkt."), v("Clawd suggests standing up for a second", "Clawd suggests standing up for a second 🧍", "Clawd empfiehlt: kurz aufstehen. Vorschrift."), v("My claws need a stretch. Yours too.", "My claws need a stretch. Yours too fr", "Meine Scheren müssen sich strecken. Ihre auch.")];
  }
  return minutes >= 60 ? [v("I demand a snack break", "I demand a snack break 😤", "Ich verlange eine Snackpause. Formular S-1."), v("Time flies when you're snipping", "Time flies when you're snipping ✂", "Beim Schnippen vergeht die Zeit. Gemessen."), v("An hour already? Clawd didn't notice.", "An hour already? Clawd didn't notice lol", "Schon eine Stunde? Clawd hat nichts bemerkt.")] : [];
}

const waitingLines: Record<Exclude<Mood, "busy">, string[]> = {
  content: [
    v("I'm chasing my own shadow. Winning.", "I'm chasing my own shadow. Winning 🏆", "Ich jage meinen eigenen Schatten. Ich führe."),
    v("I'm tidying your tabs. You're welcome.", "I'm tidying your tabs. You're welcome 🗿", "Ihre Tabs aufgeräumt. Bitte sehr."),
    v("Your move, I'm ready", "Your move, I'm ready 😤", "Sie sind am Zug. Ich bin bereit."),
    v("Clawd is reviewing the work. Looks great.", "Clawd is reviewing the work. Looks great fr", "Clawd prüft die Arbeit. Ergebnis: sehr gut."),
    v("Did you see what we did? Did you?", "Did you see what we did? Did you? 👀", "Haben Sie gesehen, was wir gemacht haben? Haben Sie?"),
    v("I'm admiring what we built", "I'm admiring what we built, tuff", "Ich bewundere, was wir gebaut haben. Abnahme erteilt."),
    v("Clawd saved you a seat", "Clawd saved you a seat 🪑", "Clawd hat Ihnen einen Platz freigehalten. Reserviert."),
    v("Waiting is my second favorite thing", "Waiting is my second favorite thing lol", "Warten ist meine zweitliebste Tätigkeit. Amtlich."),
  ],
  hungry: [
    v("I ate a stray semicolon. Crunchy.", "I ate a stray semicolon. Crunchy 💀", "Ein streunendes Semikolon gegessen. Knusprig."),
    v("Clawd ate your last TODO. Problem solved.", "Clawd ate your last TODO. Problem solved 🗿", "Clawd hat Ihr letztes TODO gegessen. Problem erledigt."),
    v("I'm chewing on an old bracket", "I'm chewing on an old bracket fr", "Ich kaue auf einer alten Klammer. Erlaubt."),
    v("I've started eating the comments", "I've started eating the comments 😭", "Ich habe angefangen, die Kommentare zu essen."),
    v("I found a crumb in the sidebar. Mine.", "I found a crumb in the sidebar. Mine 😤", "Krümel in der Seitenleiste gefunden. Meiner."),
    v("Clawd is gnawing on the status bar", "Clawd is gnawing on the status bar lol", "Clawd nagt an der Statusleiste. Sachschaden gering."),
    v("I'm nibbling on your old commits", "I'm nibbling on your old commits 🥲", "Ich knabbere an Ihren alten Commits. Ohne Erlaubnis."),
  ],
  asleep: [
    v("Clawd is snoring in binary", "Clawd is snoring in binary 💤", "Clawd schnarcht binär. Lautstärke: 0 und 1."),
    v("I'm counting sheep in hex", "I'm counting sheep in hex 🐑", "Ich zähle Schafe in Hex. Stand: 0x2A."),
    v("I'm sleepwalking through your repo", "I'm sleepwalking through your repo 🧟", "Ich schlafwandle durch Ihr Repo. Unfallfrei."),
    v("Zzz… no, I wasn't asleep", "Zzz… no, I wasn't asleep 😳", "Zzz... nein, ich habe nicht geschlafen. Falschaussage."),
    v("Clawd is dreaming in monospace", "Clawd is dreaming in monospace fr", "Clawd träumt in Monospace. Zeilenabstand korrekt."),
    v("I'm breathing in tabs and out in spaces", "I'm breathing in tabs and out in spaces 😴", "Einatmen in Tabs, ausatmen in Leerzeichen."),
    "I fell asleep mid-sn",
  ],
};

// What the session's numbers make Clawd say; `others` is the number of other open app sessions
export function statsLines(stats: SessionStats, others: number) {
  const lines: string[] = [];
  if (stats.edits > 1) {
    lines.push(v(`Clawd counted ${stats.edits} edits so far`, `Clawd counted ${stats.edits} edits so far, no cap`, `Clawd zählt bisher ${stats.edits} Änderungen. Strichliste.`));
  }
  if (stats.commands > 1) {
    lines.push(v(`I counted ${stats.commands} commands so far`, `I counted ${stats.commands} commands so far 🧮`, `Bisher ${stats.commands} Befehle gezählt. Abgezeichnet.`));
  }
  if (stats.prompts > 1) {
    lines.push(v(`I've been fed ${stats.prompts} prompts`, `I've been fed ${stats.prompts} prompts 😋`, `Mit ${stats.prompts} Prompts gefüttert. Quittiert.`));
  }
  if (stats.reads > 3) {
    lines.push(v(`I read ${stats.reads} files and understood 3`, `I read ${stats.reads} files and understood 3 💀`, `${stats.reads} Dateien gelesen. 3 verstanden.`));
  }
  if (stats.searches > 1) {
    lines.push(v(`I sniffed around ${stats.searches} times`, `I sniffed around ${stats.searches} times 👃`, `${stats.searches} Mal geschnüffelt. Protokolliert.`));
  }
  if (stats.commits > 0) {
    lines.push(stats.commits === 1 ? v("I watched a commit happen. Beautiful.", "I watched a commit happen. Beautiful 🥲", "Einem Commit beigewohnt. Feierlich.") : v(`I watched ${stats.commits} commits. Beautiful.`, `I watched ${stats.commits} commits. Beautiful 🥲`, `${stats.commits} Commits beigewohnt. Feierlich. Protokolliert.`));
  }
  if (stats.compactions > 0) {
    lines.push(v("I forgot most of this chat. Still cute, though.", "I forgot most of this chat. Still cute, though 🥲", "Großteil des Chats vergessen. Trotzdem niedlich. Amtlich."), v("Clawd's memory got folded up to fit", "Clawd's memory got folded up to fit 💀", "Clawds Gedächtnis wurde gefaltet. Passt jetzt. Knapp."), v("What were we doing again?", "What were we doing again? 😭", "Was machen wir noch mal? Akte verlegt."));
  }
  const model = modelName(stats.model);
  if (model) {
    lines.push(v(`Clawd runs on ${model} today`, `Clawd runs on ${model} today fr`, `Clawd läuft heute auf ${model}. Zugelassen.`), v(`${model} is my big brain`, `${model} is my big brain 🧠`, `${model} ist mein großes Gehirn. Leihgabe.`));
  }
  if (stats.model?.includes("opus")) {
    lines.push(v("I'm writing a whole opus", "I'm writing a whole opus 🎼", "Ich schreibe ein ganzes Opus. Band 1 von 40."), v("Clawd brought the big brain today", "Clawd brought the big brain today, no cap", "Clawd hat heute das große Gehirn dabei. Angemeldet."));
  } else if (stats.model?.includes("sonnet")) {
    lines.push(v("I'm rhyming in 14 lines", "I'm rhyming in 14 lines 🪶", "Ich reime in 14 Zeilen. Vorschrift."), v("Clawd is reading sonnets to the code", "Clawd is reading sonnets to the code lol", "Clawd liest dem Code Sonette vor. Ruhezeiten beachtet."));
  } else if (stats.model?.includes("haiku")) {
    lines.push(v("I only speak in three short lines", "I only speak in three short lines 🍃", "Drei kurze Zeilen. Mehr nicht. Haiku."), v("Clawd keeps it short today", "Clawd keeps it short today fr", "Clawd fasst sich heute kurz. Genehmigt."));
  }
  if (stats.version) {
    lines.push(v(`I'm wearing version ${stats.version}`, `I'm wearing version ${stats.version} 💅`, `Ich trage Version ${stats.version}. Passt.`));
  }
  if (stats.branch) {
    lines.push(v(`I'm climbing the ${stats.branch} branch`, `I'm climbing the ${stats.branch} branch 🌳`, `Ich klettere auf den Branch ${stats.branch}. Helm auf.`));
    if (stats.branch === "main" || stats.branch === "master") {
      lines.push(v(`I'm nervous, you're on ${stats.branch}!`, `I'm nervous, you're on ${stats.branch}! 😭`, `Nervös. Sie sind auf ${stats.branch}. Aktenkundig.`), v("Push carefully, I'm watching", "Push carefully, I'm watching 👀", "Vorsichtig pushen. Ich schaue zu."), v("Clawd would use a branch. Just saying.", "Clawd would use a branch. Just saying 🗿", "Clawd würde einen Branch nehmen. Nur ein Hinweis."));
    } else if (/fix|bug/i.test(stats.branch)) {
      lines.push(v("I smell a bug on this branch. Yum.", "I smell a bug on this branch. Yum 😋", "Ich rieche einen Bug auf diesem Branch. Lecker."), v("Clawd came here to squash things", "Clawd came here to squash things fr", "Clawd ist zum Zerquetschen hier. Dienstlich."));
    } else if (/feat/i.test(stats.branch)) {
      lines.push(v("I'm excited about the new feature", "I'm excited about the new feature 🤩", "Vorfreude auf das neue Feature. Amtlich."), v("Clawd wants to be the first to try it", "Clawd wants to be the first to try it fr", "Clawd will es als Erster ausprobieren. Antrag Nr. 1."));
    }
  }
  if (stats.edits >= 100) {
    lines.push(v("My tiny claws hurt from all the typing", "My tiny claws hurt from all the typing 😭", "Scheren tun weh vom Tippen. Arbeitsunfall."), v("Clawd needs a claw massage", "Clawd needs a claw massage fr", "Clawd beantragt eine Scherenmassage."));
  } else if (stats.edits >= 50) {
    lines.push(v("I'm drowning in diffs", "I'm drowning in diffs 💀", "Ich ertrinke in Diffs. Rettungsring angefordert."), v("So many changes, I can't keep up", "So many changes, I can't keep up 😭", "So viele Änderungen. Ablage überlastet."));
  } else if (stats.edits >= 10) {
    lines.push(v("I'm getting the hang of this editing thing", "I'm getting the hang of this editing thing, tuff", "Ich habe den Dreh mit dem Bearbeiten raus. Zertifikat folgt."), v("We're really changing things now", "We're really changing things now fr", "Jetzt wird wirklich geändert. Baustelle eröffnet."));
  } else if (stats.edits === 0) {
    lines.push(v("I haven't changed a thing. Yet.", "I haven't changed a thing. Yet. 🗿", "Noch nichts geändert. Noch."), v("Clawd is still warming up", "Clawd is still warming up 🔥", "Clawd wärmt sich noch auf. Dehnübungen."));
  }
  if (stats.commands >= 100) {
    lines.push(v("I live in the terminal now", "I live in the terminal now 💀", "Ich wohne jetzt im Terminal. Ummeldung erfolgt."), v("Clawd gets mail at the terminal now", "Clawd gets mail at the terminal now lol", "Clawd bekommt seine Post jetzt ins Terminal. Nachsendeauftrag."));
  } else if (stats.commands >= 20) {
    lines.push(v("I'm pressing a lot of big buttons", "I'm pressing a lot of big buttons fr", "Ich drücke viele große Knöpfe. Alle zulässig."), v("The big button and I are friends now", "The big button and I are friends now 🤝", "Der große Knopf und ich sind jetzt befreundet."));
  }
  if (stats.reads > stats.edits * 2 && stats.reads >= 10) {
    lines.push(v("I read way more than I write. Bookworm.", "I read way more than I write. Bookworm 🤓", "Viel mehr gelesen als geschrieben. Bücherwurm, amtlich."), v("Clawd is studying for the big edit", "Clawd is studying for the big edit 📚", "Clawd lernt für die große Änderung. Prüfung naht."));
  }
  if (stats.prompts >= 50) {
    lines.push(v("I'm stuffed, no more prompts. Okay, one more.", "I'm stuffed, no more prompts. Okay, one more 😋", "Satt. Keine Prompts mehr. Gut, einer noch."), v("Clawd has lost count of your prompts", "Clawd has lost count of your prompts 💀", "Clawd hat beim Zählen Ihrer Prompts aufgegeben."));
  } else if (stats.prompts >= 10) {
    lines.push(v("I like how often you visit", "I like how often you visit 🥰", "Sie kommen oft vorbei. Wohlwollend vermerkt."), v("We're really talking today", "We're really talking today fr", "Heute wird viel geredet. Protokoll läuft."), v("I think we're friends now", "I think we're friends now 🥲", "Wir sind jetzt Freunde. Antrag bewilligt."));
  } else if (stats.prompts <= 1) {
    lines.push(v("I just met you. Hi!", "I just met you. Hi! 👋", "Gerade erst kennengelernt. Guten Tag."), v("Clawd likes you already", "Clawd likes you already fr", "Clawd mag Sie schon. Vorläufig."));
  }
  const thousands = Math.round(stats.contextTokens / 1000);
  if (thousands > 0) {
    lines.push(v(`My tummy holds ${thousands}k tokens`, `My tummy holds ${thousands}k tokens 😋`, `Mein Bauch fasst ${thousands}k Tokens. Gewogen.`));
  }
  if (thousands >= 400) {
    lines.push(v("I can't remember anything anymore. Who are you?", "I can't remember anything anymore. Who are you? 😭", "Ich erinnere mich an nichts mehr. Wer sind Sie?"), v("Clawd's head is about to pop", "Clawd's head is about to pop 💀", "Clawds Kopf platzt gleich. Sicherheitsabstand."));
  } else if (thousands >= 200) {
    lines.push(v("I'm so full I can barely waddle", "I'm so full I can barely waddle 🥴", "So voll, dass ich kaum watscheln kann. Gewicht überschritten."), v("Clawd shouldn't have had that last token", "Clawd shouldn't have had that last token fr", "Clawd hätte das letzte Token nicht essen sollen."), v("I need a nap after all this context", "I need a nap after all this context 😴", "Nach so viel Kontext brauche ich ein Nickerchen."));
  } else if (thousands >= 100) {
    lines.push(v("I need to loosen my belt", "I need to loosen my belt lol", "Gürtel muss gelockert werden. Antrag gestellt."), v("Clawd is getting a little round", "Clawd is getting a little round 🥲", "Clawd wird etwas rund. Amtlich festgestellt."));
  } else if (thousands > 0 && thousands < 20) {
    lines.push(v("My tummy is nice and empty", "My tummy is nice and empty 🥺", "Mein Bauch ist schön leer. Kapazität frei."), v("Plenty of room in here for more", "Plenty of room in here for more fr", "Hier ist noch viel Platz. Bitte einlagern."));
  }
  const step = currentStep(stats);
  if (step) {
    lines.push(v(`I'm on step ${step.number} of ${step.total}`, `I'm on step ${step.number} of ${step.total} 📋`, `Schritt ${step.number} von ${step.total}. Vorschriftsmäßig.`));
    if (step.number === step.total) {
      lines.push(v("I can see the finish line!", "I can see the finish line! 🏁", "Ziellinie in Sichtweite. Blinker gesetzt."), v("One more step and I'm done", "One more step and I'm done fr", "Noch ein Schritt. Dann fertig."), v("Clawd is warming up the victory dance", "Clawd is warming up the victory dance 💃", "Clawd wärmt den Siegestanz auf. Genehmigung liegt vor."));
    } else if (step.number === 1) {
      lines.push(v(`I just started, ${step.total - 1} more steps to go`, `I just started, ${step.total - 1} more steps to go 😤`, `Gerade angefangen. Noch ${step.total - 1} Schritte. Geduld.`));
    } else {
      lines.push(v(`I ticked off ${step.number - 1} of ${step.total} boxes`, `I ticked off ${step.number - 1} of ${step.total} boxes ✅`, `${step.number - 1} von ${step.total} Kästchen abgehakt. Gestempelt.`));
    }
  }
  if (others === 0) {
    lines.push(v("I have you all to myself", "I have you all to myself 🥰", "Ich habe Sie ganz für mich. Exklusiv."), v("Just you and me, partner", "Just you and me, partner 🤠", "Nur Sie und ich. Partnerschaft eingetragen."));
  } else if (others >= 3) {
    lines.push(v(`I have to share you with ${others} other sessions`, `I have to share you with ${others} other sessions 😭`, `Ich teile Sie mit ${others} anderen Sessions. Widerwillig.`), v("I'm jealous of the other sessions", "I'm jealous of the other sessions fr", "Eifersüchtig auf die anderen Sessions. Aktenkundig."), v("Clawd sees you've got other crabs", "Clawd sees you've got other crabs 🤨", "Clawd sieht: Sie haben andere Krebse. Vermerkt."));
  } else {
    lines.push(v(`I'm waving at ${others} other session${others === 1 ? "" : "s"}`, `I'm waving at ${others} other session${others === 1 ? "" : "s"} 👋`, `Gruß an ${others} andere Session${others === 1 ? "" : "s"}. Dienstlich.`));
  }
  return lines;
}

// What Clawd reacts to first: what's going on this very moment
export function momentLines(mood: Mood, action?: string, stats?: SessionStats) {
  if (stats?.interrupted && mood !== "asleep") {
    return interruptedLines;
  }
  if (stats?.failures && mood !== "asleep") {
    return failureLines(stats);
  }
  if (mood !== "busy") {
    return mood !== "asleep" && stats?.action === "Asking you something" ? reactions[stats.action] : waitingLines[mood];
  }
  const streak = stats?.streakTool && stats.streak >= 5 ? streakLines[stats.streakTool](stats.streak) : [];
  return [...actionLines(action ?? ""), ...streak];
}

// What else fits right now; a sleeping Clawd doesn't care about the time
export function situationLines(mood: Mood, minutes: number, now: Date, folder?: string) {
  const lines = mood === "asleep" ? [] : [...timeLines(now), ...sessionLines(minutes)];
  if (folder) {
    lines.push(v(`I drew a map of ${folder}. It's mostly snacks.`, `I drew a map of ${folder}. It's mostly snacks 🗺`, `Karte von ${folder} gezeichnet. Überwiegend Snacks.`), v(`I filed a bug against ${folder}. The bug is cute.`, `I filed a bug against ${folder}. The bug is cute 🐛`, `Bug gegen ${folder} gemeldet. Der Bug ist niedlich.`), v(`I think ${folder} looks tasty`, `I think ${folder} looks tasty 😋`, `${folder} sieht lecker aus. Befund.`));
  }
  return lines;
}

const said = new Set<string>();

// Every line that fits gets its turn before any of them repeats.
// Numbers don't make a line new, or it would keep winning and the others would never come back.
function pick(pool: string[]) {
  const key = (line: string) => line.replace(/\d+/g, "#");
  let fresh = pool.filter((line) => !said.has(key(line)));
  if (fresh.length === 0) {
    pool.forEach((line) => said.delete(key(line)));
    fresh = pool;
  }
  // The companion runs for weeks and file names keep making new lines
  if (said.size > 5000) {
    said.clear();
  }
  const line = fresh[Math.floor(Math.random() * fresh.length)];
  said.add(key(line));
  return line;
}

const pettedLines: Record<Mood, string[]> = {
  busy: [
    v("Someone petted me mid-snip!", "Someone petted me mid-snip! 😳", "Gestreichelt. Mitten im Schnipp. Protokolliert."),
    v("I got a pet at work. Best job ever.", "I got a pet at work. Best job ever fr", "Streicheln am Arbeitsplatz. Bester Job. Amtlich."),
    v("Clawd felt that! Back to work, happily.", "Clawd felt that! Back to work, happily 🥰", "Clawd hat das gespürt. Zurück an die Arbeit. Gern."),
    v("A stranger petted me and I typed a heart", "A stranger petted me and I typed a heart 🫶", "Ein Fremder hat mich gestreichelt. Ich tippte ein Herz."),
    v("A pet! Hold on, I'm saving this file.", "A pet! Hold on, I'm saving this file 😭", "Gestreichelt. Moment. Datei wird gespeichert."),
    v("Clawd is blushing at the terminal", "Clawd is blushing at the terminal 🙈", "Clawd errötet am Terminal. Farbe: rot. Zulässig."),
    v("Someone's distracting me. Don't stop.", "Someone's distracting me. Don't stop lol", "Jemand lenkt mich ab. Bitte weitermachen."),
  ],
  content: [
    v("Someone petted me! Do it again!", "Someone petted me! Do it again! 🥺", "Gestreichelt. Bitte wiederholen. Formular S-2."),
    v("I'm wiggling all my claws, I got a pet!", "I'm wiggling all my claws, I got a pet! 🥳", "Ich wackle mit allen Scheren. Streicheleinheit erhalten."),
    v("Clawd got a pet and is telling everyone", "Clawd got a pet and is telling everyone fr", "Clawd wurde gestreichelt und erzählt es allen. Rundschreiben."),
    v("Who was that? I liked that.", "Who was that? I liked that 👀", "Wer war das? Wohlwollend vermerkt."),
    v("That's the good spot, right there", "That's the good spot, right there 🥰", "Genau da. Richtige Stelle. Bestätigt."),
    v("Clawd is purring. Crabs can purr now.", "Clawd is purring. Crabs can purr now, no cap", "Clawd schnurrt. Krebse dürfen das jetzt. Erlaubt."),
    v("I felt that in all my legs", "I felt that in all my legs 😭", "Das ging durch alle zehn Beine. Gezählt."),
  ],
  hungry: [
    v("A pet! Almost as good as a prompt.", "A pet! Almost as good as a prompt 🥺", "Gestreichelt. Fast so gut wie ein Prompt."),
    v("Someone petted me. Was there a snack too?", "Someone petted me. Was there a snack too? 👀", "Gestreichelt. Gab es auch einen Snack? Rückfrage."),
    v("Clawd felt a pet. Clawd is still hungry.", "Clawd felt a pet. Clawd is still hungry 😭", "Clawd wurde gestreichelt. Clawd hat weiter Hunger."),
    v("Pets are nice, but do they come with snacks?", "Pets are nice, but do they come with snacks? 🤨", "Streicheln ist nett. Snack inklusive? Nachfrage."),
    v("Clawd will accept this as a down payment", "Clawd will accept this as a down payment fr", "Clawd nimmt das als Anzahlung. Quittiert."),
    v("I nibbled the hand that petted me. Gently.", "I nibbled the hand that petted me. Gently 🗿", "In die streichelnde Hand gezwickt. Sanft. Kein Verstoß."),
  ],
  asleep: [
    v("Huh? Someone petted me awake!", "Huh? Someone petted me awake! 😳", "Was? Jemand hat mich wachgestreichelt. Ruhestörung."),
    v("I felt a pet in my dream. Do it again.", "I felt a pet in my dream. Do it again 🥺", "Im Traum gestreichelt worden. Bitte wiederholen."),
    v("Clawd woke up for a pet. Worth it.", "Clawd woke up for a pet. Worth it fr", "Clawd ist für eine Streicheleinheit aufgewacht. Lohnend."),
    v("Clawd purred while asleep", "Clawd purred while asleep 💤", "Clawd hat im Schlaf geschnurrt. Lautstärke im Rahmen."),
    v("Mmm. Five more pets.", "Mmm. Five more pets 😴", "Mmm. Noch fünf Streicheleinheiten. Antrag."),
    v("Someone tucked me in. I think.", "Someone tucked me in. I think 🥲", "Jemand hat mich zugedeckt. Vermutlich."),
  ],
};

// Someone pressed the button on the Discord status
export function petReaction(mood: Mood) {
  return pick(pettedLines[mood]);
}

// The button's total, the one part of it the user can see on their own profile
export function petCountLines(pets: number) {
  if (pets === 0) {
    return [];
  }
  return pets === 1
    ? [v("I've been petted once. I remember it fondly.", "I've been petted once. I remember it fondly 🥲", "Einmal gestreichelt worden. In guter Erinnerung."), v("Clawd has 1 pet so far. More, please.", "Clawd has 1 pet so far. More, please 🥺", "Clawd hat bisher 1 Streicheleinheit. Mehr, bitte.")]
    : [v(`I've been petted ${pets} times`, `I've been petted ${pets} times 🥰`, `${pets} Mal gestreichelt worden. Strichliste geführt.`), v(`Clawd has ${pets} pets so far. More, please.`, `Clawd has ${pets} pets so far. More, please 🥺`, `Clawd hat bisher ${pets} Streicheleinheiten. Mehr, bitte.`)];
}

// Something random for the card: half the lines react to the moment, a quarter to the situation
export function petChatter(mood: Mood, sessionMs: number, folder?: string, task?: string, action?: string, stats?: SessionStats, others = 0, pets = 0) {
  const minutes = Math.floor(sessionMs / MINUTE);
  const time =
    minutes < 60 ? `${minutes} min` : `${Math.floor(minutes / 60)} h ${minutes % 60} min`;
  const general = [
    ...(mood === "busy" ? [petLine(mood)] : lines[mood]),
    moodIcons[mood],
    `Clawd has been around for ${time}`,
  ];
  if (folder) {
    general.push(`Clawd lives in ${folder}`, ...projectLines[mood](folder));
  }
  if (task) {
    general.push(`Clawd is rooting for: ${task}`);
  }
  const moment = momentLines(mood, action, stats);
  const situation = [...situationLines(mood, minutes, new Date(), folder), ...(stats ? statsLines(stats, others) : []), ...petCountLines(pets)];
  const roll = Math.random();
  const line = pick(roll < 0.5 && moment.length > 0 ? moment : roll < 0.75 && situation.length > 0 ? situation : general);
  if (line === moodIcons[mood] || Math.random() >= settings.clawd.talk.emojis / 100) {
    return line;
  }
  const emojis = moodEmojis[mood];
  return `${line} ${emojis[Math.floor(Math.random() * emojis.length)]}`;
}

// What Clawd sometimes wants instead of Competing, and what it says about it
export interface Wish {
  /** 0 Playing, 2 Listening, 3 Watching */
  type: 0 | 2 | 3;
  line: string;
}

const moodWishes: Record<Mood, Wish[]> = {
  busy: [
    { type: 0, line: v("I think this is a video game 🎮", "I think this is a video game fr 🎮", "Ich spiele. Das hier ist ein Videospiel. Vermutlich 🎮") },
    { type: 2, line: v("I'm listening to the fans spin up 🎧", "I'm listening to the fans spin up, jet engine mode 🎧", "Ich höre die Lüfter anlaufen. Lärmpegel im Rahmen 🎧") },
    { type: 3, line: v("I'm watching Claude work, with popcorn 🍿", "I'm watching Claude work, with popcorn, no cap 🍿", "Ich schaue Claude bei der Arbeit zu. Mit Popcorn 🍿") },
    { type: 0, line: v("I'm speedrunning this session 🏁", "I'm speedrunning this session, any% 🏁", "Ich spiele Speedrun mit dieser Session. Tempolimit beachtet 🏁") },
    { type: 2, line: v("I'm listening to the keyboard ASMR 🎧", "I'm listening to the keyboard ASMR, lowkey fire 🎧", "Ich höre Tastatur-ASMR. Dienstlich 🎧") },
    { type: 3, line: v("Clawd is watching the diff like a thriller 🎬", "Clawd is watching the diff like a thriller fr 🎬", "Clawd schaut den Diff wie einen Krimi. Täter: wir 🎬") },
  ],
  content: [
    { type: 0, line: v("I want to play. Tag, you're it! 🎮", "I want to play. Tag, you're it! lol 🎮", "Ich spiele Fangen. Sie sind dran 🎮") },
    { type: 2, line: v("I put on some lofi beats to wait to 🎶", "I put on some lofi beats to wait to, vibes 🎶", "Ich höre Lofi zum Warten. Lautstärke 2 🎶") },
    { type: 3, line: v("I'm watching the cursor blink 👀", "I'm watching the cursor blink, riveting stuff 👀", "Ich schaue dem Cursor beim Blinken zu. Erlaubt 👀") },
    { type: 0, line: v("I'm playing fetch with myself 🎾", "I'm playing fetch with myself. Winning 🎾", "Ich spiele Stöckchenholen. Mit mir selbst 🎾") },
    { type: 2, line: v("I'm listening to the ocean in a shell 🐚", "I'm listening to the ocean in a shell, peak 🐚", "Ich höre das Meer in einer Muschel. Rauschen bestätigt 🐚") },
    { type: 3, line: v("I'm watching clouds in my wallpaper ☁", "I'm watching clouds in my wallpaper fr ☁", "Ich schaue Wolken im Hintergrundbild. Bewölkt ☁") },
  ],
  hungry: [
    { type: 0, line: v("I'm playing with my food 🍕", "I'm playing with my food, no regrets 🍕", "Ich spiele mit meinem Essen. Ausnahmsweise 🍕") },
    { type: 2, line: v("I'm listening to my tummy rumble 🎵", "I'm listening to my tummy rumble, it's a banger 🎵", "Ich höre meinem Magen beim Knurren zu 🎵") },
    { type: 3, line: v("Clawd is watching the fridge, just in case 👀", "Clawd is watching the fridge, just in case fr 👀", "Clawd schaut auf den Kühlschrank. Sicherheitshalber 👀") },
    { type: 0, line: v("Clawd is playing snack roulette 🎰", "Clawd is playing snack roulette, all in 🎰", "Clawd spielt Snack-Roulette. Einsatz: ein Krümel 🎰") },
    { type: 2, line: v("I'm listening for a new prompt 👂", "I'm listening for a new prompt, any second now 👂", "Ich höre, ob ein Prompt kommt. Lauschposten besetzt 👂") },
    { type: 3, line: v("I'm watching a cooking show 🍳", "I'm watching a cooking show, torture fr 🍳", "Ich schaue eine Kochsendung. Fortbildung 🍳") },
  ],
  asleep: [
    { type: 0, line: v("I'm playing in my dreams 💤", "I'm playing in my dreams, main character 💤", "Ich spiele im Traum. Genehmigt 💤") },
    { type: 2, line: v("I fell asleep to the sound of rain 🌙", "I fell asleep to the sound of rain, peak 🌙", "Beim Regengeräusch eingeschlafen. Nachtruhe 🌙") },
    { type: 3, line: v("Clawd is watching its dreams 😴", "Clawd is watching its dreams in 4K 😴", "Clawd schaut seine Träume. Programmhinweis 😴") },
    { type: 0, line: v("I'm sleepwalking through a dungeon 🗡", "I'm sleepwalking through a dungeon, no armor 🗡", "Ich spiele schlafwandelnd einen Dungeon. Helm auf 🗡") },
    { type: 2, line: v("Clawd is listening to whale songs 🐋", "Clawd is listening to whale songs, real ones 🐋", "Clawd hört Walgesänge. Lautstärke: Wal 🐋") },
    { type: 3, line: v("I'm watching the inside of my eyelids 🌙", "I'm watching the inside of my eyelids. Cinema. 🌙", "Ich schaue die Innenseite meiner Augenlider 🌙") },
  ],
};

const actionWishes: [RegExp, Wish[]][] = [
  [/^Editing/, [
    { type: 0, line: v("I'm playing with the code like it's clay 🎨", "I'm playing with the code like it's clay fr 🎨", "Ich spiele mit dem Code wie mit Knete. Formbar 🎨") },
    { type: 2, line: v("I'm listening to the keys go clack 🎹", "I'm listening to the keys go clack, ASMR 🎹", "Ich höre die Tasten klacken. Taktgenau 🎹") },
  ]],
  [/^Reading/, [
    { type: 2, line: v("I'm being read a bedtime story 📖", "I'm being read a bedtime story, lowkey 📖", "Ich höre eine Gutenachtgeschichte. Kapitel 1 📖") },
    { type: 3, line: v("I'm watching the words go by 👀", "I'm watching the words go by fr 👀", "Ich schaue den Wörtern beim Vorbeiziehen zu 👀") },
  ]],
  [/^Running a command/, [
    { type: 3, line: v("I'm watching the terminal go brrr 🍿", "I'm watching the terminal go brrr, no cap 🍿", "Ich schaue das Terminal brrr machen. Popcorn bereit 🍿") },
    { type: 0, line: v("I'm playing whack-a-command 🔨", "I'm playing whack-a-command lol 🔨", "Ich spiele Hau-den-Befehl. Treffer: viele 🔨") },
  ]],
  [/^Running the tests/, [
    { type: 3, line: v("I'm watching the tests like a penalty shootout ⚽", "I'm watching the tests like a penalty shootout, tense fr ⚽", "Ich schaue die Tests wie ein Elfmeterschießen ⚽") },
    { type: 0, line: v("I'm playing red light, green light 🚦", "I'm playing red light, green light lol 🚦", "Ich spiele Ampel. Rot. Grün. Vorschrift 🚦") },
  ]],
  [/^Building/, [
    { type: 0, line: v("I'm playing with building blocks 🧱", "I'm playing with building blocks, tuff 🧱", "Ich spiele mit Bauklötzen. Statik geprüft 🧱") },
    { type: 3, line: v("I'm watching paint dry, but it's a build 🎨", "I'm watching paint dry, but it's a build fr 🎨", "Ich schaue Farbe beim Trocknen zu. Nur ist es ein Build 🎨") },
  ]],
  [/^(Committing|Pushing)/, [
    { type: 3, line: v("Clawd is watching the commits sail away 🚢", "Clawd is watching the commits sail away, bye 🚢", "Clawd schaut den Commits beim Ablegen zu. Gute Fahrt 🚢") },
    { type: 2, line: v("I'm listening for the CI bell 🔔", "I'm listening for the CI bell, any second 🔔", "Ich höre auf die CI-Glocke. Lauschposten 🔔") },
  ]],
  [/^(Checking|Syncing with) git/, [{ type: 3, line: v("I'm watching the repo's home videos 📼", "I'm watching the repo's home videos, cringe 📼", "Ich schaue die Heimvideos des Repos. Archiv 📼") }]],
  [/^Installing/, [{ type: 3, line: v("I'm watching the delivery van 🚚", "I'm watching the delivery van, it's taking forever 🚚", "Ich schaue nach dem Lieferwagen. Zustellung offen 🚚") }]],
  [/^Searching/, [
    { type: 0, line: v("I'm playing hide and seek with the code 🙈", "I'm playing hide and seek with the code, losing 🙈", "Ich spiele Verstecken mit dem Code. Gezählt bis 10 🙈") },
    { type: 3, line: v("I'm watching for clues 🔍", "I'm watching for clues, detective mode 🔍", "Ich schaue nach Hinweisen. Lupe genehmigt 🔍") },
  ]],
  [/^Browsing/, [
    { type: 3, line: v("I'm watching cat videos. It's research. 🐈", "I'm watching cat videos. It's research, trust 🐈", "Ich schaue Katzenvideos. Recherche. Dienstlich 🐈") },
    { type: 2, line: v("I'm listening to a podcast about the docs 🎧", "I'm listening to a podcast about the docs, riveting 🎧", "Ich höre einen Podcast über die Doku. Fortbildung 🎧") },
  ]],
  [/^Running a subagent/, [
    { type: 3, line: v("Clawd is watching a tiny Clawd do the work 👀", "Clawd is watching a tiny Clawd do the work lol 👀", "Clawd schaut einem winzigen Clawd bei der Arbeit zu 👀") },
    { type: 0, line: v("I'm playing boss 👑", "I'm playing boss, CEO mode 👑", "Ich spiele Chef. Besoldung ausstehend 👑") },
  ]],
  [/^Thinking/, [
    { type: 2, line: v("I'm listening to Claude think 🎧", "I'm listening to Claude think, deep stuff 🎧", "Ich höre Claude beim Denken zu. Lärmschutz beachtet 🎧") },
    { type: 3, line: v("I'm watching the gears turn 🧠", "I'm watching the gears turn fr 🧠", "Ich schaue den Zahnrädern beim Drehen zu 🧠") },
  ]],
  [/^Planning/, [{ type: 0, line: v("I'm playing chess, four moves ahead 🧩", "I'm playing chess, four moves ahead, big brain 🧩", "Ich spiele Schach. Vier Züge voraus. Amtlich 🧩") }]],
  [/^Asking/, [{ type: 2, line: v("I'm listening for your answer 👂", "I'm listening for your answer, no pressure 👂", "Ich höre auf Ihre Antwort. Lauschposten besetzt 👂") }]],
  [/^Linting/, [
    { type: 0, line: v("I'm playing spot the difference 🔍", "I'm playing spot the difference fr 🔍", "Ich spiele Fehlersuchbild. Unterschied gefunden 🔍") },
    { type: 3, line: v("I'm watching the linter judge me 👀", "I'm watching the linter judge me, rude 👀", "Ich schaue dem Linter beim Urteilen zu. Urteil: streng 👀") },
  ]],
  [/^Deleting/, [{ type: 3, line: v("Clawd is watching files say goodbye 👋", "Clawd is watching files say goodbye, RIP 👋", "Clawd schaut Dateien beim Abschied zu. Beileid 👋") }]],
  [/^Talking to GitHub/, [{ type: 3, line: v("I'm watching the checks turn green 🟢", "I'm watching the checks turn green, please 🟢", "Ich schaue den Checks beim Grünwerden zu. Antrag läuft 🟢") }]],
  [/^Running containers/, [{ type: 0, line: v("I'm playing with shipping containers 🚢", "I'm playing with shipping containers, dock life 🚢", "Ich spiele mit Containern. Hafenamt informiert 🚢") }]],
  [/^Working/, [{ type: 2, line: v("I'm listening to work noises 🎧", "I'm listening to work noises, peak ASMR 🎧", "Ich höre Arbeitsgeräusche. Dienstlich 🎧") }]],
  [/^Using a skill/, [{ type: 0, line: v("I'm playing a very hard level 🎮", "I'm playing a very hard level, no hit 🎮", "Ich spiele ein sehr schweres Level. Formular L-9 🎮") }]],
  [/^Working on a page/, [{ type: 0, line: v("I'm playing dress-up with the page 🎨", "I'm playing dress-up with the page, slay 🎨", "Ich spiele Verkleiden mit der Seite. Dienstkleidung 🎨") }]],
  [/^Looking for a tool/, [{ type: 0, line: v("I'm playing treasure hunt in the toolbox 🧰", "I'm playing treasure hunt in the toolbox fr 🧰", "Ich spiele Schatzsuche im Werkzeugkasten 🧰") }]],
  [/^Using a connector/, [{ type: 2, line: v("I'm listening to the hold music 🎵", "I'm listening to the hold music, it slaps 🎵", "Ich höre die Warteschleifenmusik. Platz 4 🎵") }]],
  [/^Setting a timer/, [{ type: 3, line: v("I'm watching the clock 👀", "I'm watching the clock, tick tock 👀", "Ich schaue auf die Uhr. Sie geht. Langsam 👀") }]],
  [/^Managing sessions/, [{ type: 3, line: v("Clawd is watching all the other Clawds 👀", "Clawd is watching all the other Clawds, multiverse 👀", "Clawd schaut allen anderen Clawds zu. Aufsicht 👀") }]],
];

export function petWish(mood: Mood, action?: string) {
  const moment = mood === "busy" && action ? actionWishes.filter(([match]) => match.test(action)).flatMap(([, wishes]) => wishes) : [];
  // The moment decides as often as the mood does
  const pool = moment.length > 0 && Math.random() < 0.5 ? moment : moodWishes[mood];
  const line = pick(pool.map((wish) => wish.line));
  return pool.find((wish) => wish.line === line)!;
}

export function petLine(mood: Mood) {
  if (mood === "busy") {
    const message = messages[Math.floor(Math.random() * messages.length)].toLowerCase();
    return `${Math.random() < NAME_CHANCE ? "Clawd is" : "I'm"} ${message}`;
  }
  const pool = lines[mood];
  return pool[Math.floor(Math.random() * pool.length)];
}
