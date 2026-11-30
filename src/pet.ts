import { messages } from "./messages";
import { currentStep, modelName, type SessionStats } from "./session-stats";
import { readSettings } from "./settings";

export type Mood = "busy" | "content" | "hungry" | "asleep";

const settings = readSettings();
const brainrot = settings.clawd.talk.lines === "brainrot";
// Every line comes in the default and the brainrot preset
const v = (plain: string, spicy: string) => (brainrot ? spicy : plain);

const MINUTE = 60_000;
// Clawd mostly says "I", and sometimes talks about itself by name
const NAME_CHANCE = 0.2;

const lines: Record<Exclude<Mood, "busy">, string[]> = {
  content: [
    v("I'm wagging my claws *snip snip*", "I'm wagging my claws *snip snip* lol"),
    v("A new prompt, pretty please?", "A new prompt, pretty please? 🥺"),
    v("I'm watching the cursor blink. Blink back!", "I'm watching the cursor blink. Blink back! 👀"),
    v("Clawd did a little dance. Nobody saw. Rude.", "Clawd did a little dance. Nobody saw. Rude fr 😭"),
    v("I'm sunbathing under your monitor", "I'm sunbathing under your monitor, lowkey vibing 😎"),
    v("I'm practicing my sideways walk", "I'm practicing my sideways walk. It's giving crab 🗿"),
    v("All done! Do I get a treat?", "All done! Do I get a treat? 🥺"),
    v("Clawd is admiring the finished work", "Clawd is admiring the finished work. Tuff."),
    v("I'm polishing my shell for no reason", "I'm polishing my shell for no reason fr"),
    v("I'm blowing tiny bubbles", "I'm blowing tiny bubbles 🫧"),
    v("Clawd is doing laps around the taskbar", "Clawd is doing laps around the taskbar, no cap"),
    v("That went well. I'm taking all the credit.", "That went well. I'm taking all the credit lol"),
    v("I'm humming the build success song", "I'm humming the build success song 🎶"),
  ],
  hungry: [
    v("I'm hungry, feed me a prompt!", "I'm hungry bro, feed me a prompt! 😭"),
    v("My tummy is rumbling in Morse code", "My tummy is rumbling in Morse code 💀"),
    v("Clawd is staring at you. Unblinkingly.", "Clawd is staring at you. Unblinkingly. 🗿"),
    v("I miss you (and your prompts)", "I miss you (and your prompts, mostly) 🥲"),
    v("I'm nibbling on the scrollbar", "I'm nibbling on the scrollbar ngl"),
    v("Did you forget about me?", "Did you forget about me? Fr? 😭"),
    v("Clawd would do anything for one small prompt", "Clawd would do anything for one small prompt. Anything. 🙏"),
    v("I can smell a prompt from here", "I can smell a prompt from here, no cap"),
    v("I'd trade a claw for some context", "I'd trade a claw for some context fr"),
    v("Clawd is writing a sad poem about snacks", "Clawd is writing a sad poem about snacks 🥲"),
    v("I licked the screen. No prompts there either.", "I licked the screen. No prompts there either 💀"),
    v("I'm getting hangry over here", "I'm getting hangry over here, bro"),
  ],
  asleep: [
    v("Clawd is asleep. Zzz…", "Clawd is asleep. Zzz… 😴"),
    v("I'm dreaming of infinite tokens", "I'm dreaming of infinite tokens, lowkey heaven"),
    v("Shh, I'm napping on your keyboard", "Shh, I'm napping on your keyboard 🤫"),
    v("I'm dreaming of a sea without bugs", "I'm dreaming of a sea without bugs. Peak."),
    v("Clawd is curled up in the status bar", "Clawd is curled up in the status bar, cozy fr"),
    v("Do not wake me, I'm compiling a dream", "Do not wake me bro, I'm compiling a dream"),
    v("I'm snoozing in the recycle bin", "I'm snoozing in the recycle bin 🗑"),
    v("Clawd dreamed the tests passed", "Clawd dreamed the tests passed. Peak fiction 💀"),
    v("I'm hibernating. Come back in spring.", "I'm hibernating. Come back in spring fr"),
    v("Zzz… merge conflict… zzz", "Zzz… merge conflict… zzz 😭"),
    v("I'm drooling on the space bar", "I'm drooling on the space bar, sorry not sorry"),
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
    v(`I'm helping with ${project} (mostly cheering)`, `I'm helping with ${project} (mostly cheering, ngl)`),
    v(`I'm sniffing around ${project}`, `I'm sniffing around ${project} 👃`),
    v(`Clawd is making ${project} better. Probably.`, `Clawd is making ${project} better. Probably. 🗿`),
    v(`I'm carrying ${project} on my tiny back`, `I'm carrying ${project} on my tiny back fr`),
    v(`I'm rearranging ${project} while nobody looks`, `I'm rearranging ${project} while nobody looks 🤫`),
    v(`Clawd is giving ${project} a good scrub`, `Clawd is giving ${project} a good scrub 🧽`),
    v(`${project} and I are in the zone`, `${project} and I are locked in, no cap`),
  ],
  content: (project) => [
    v(`I'm guarding ${project} with tiny claws`, `I'm guarding ${project} with tiny claws 💪`),
    v(`I hid a snack in ${project}`, `I hid a snack in ${project}. Don't look 👀`),
    v(`I'm proud of ${project} today`, `I'm proud of ${project} today fr 🥲`),
    v(`I'm taking a victory lap around ${project}`, `I'm taking a victory lap around ${project}, tuff`),
    v(`Clawd approves of ${project}`, `Clawd approves of ${project}. W.`),
    v(`${project} looks good from down here`, `${project} looks good from down here, ngl`),
  ],
  hungry: (project) => [
    v(`I want to get back to ${project}`, `I want to get back to ${project} 😭`),
    v(`Clawd is looking for crumbs in ${project}`, `Clawd is looking for crumbs in ${project} 🔍`),
    v(`${project} needs us. And I need a snack.`, `${project} needs us. And I need a snack fr`),
    v(`I checked ${project} for leftovers. Nothing.`, `I checked ${project} for leftovers. Nothing 💀`),
    v(`Clawd would eat ${project} if it had sauce`, `Clawd would eat ${project} if it had sauce, no cap`),
    v(`Remember ${project}? I do.`, `Remember ${project}? I do 🥲`),
  ],
  asleep: (project) => [
    v(`Clawd is dreaming of ${project}`, `Clawd is dreaming of ${project} 💭`),
    v(`I fell asleep on ${project}. Do not disturb.`, `I fell asleep on ${project}. Do not disturb 🤫`),
    v(`I'm snoring somewhere in ${project}`, `I'm snoring somewhere in ${project} lol`),
    v(`I'm using ${project} as a pillow`, `I'm using ${project} as a pillow, it's comfy fr`),
    v(`Clawd tucked ${project} in for the night`, `Clawd tucked ${project} in for the night 🥱`),
    v(`${project} can wait until I wake up`, `${project} can wait until I wake up 🗿`),
  ],
};

const fileLines: [RegExp, string[]][] = [
  [/\.md$/i, [v("I'm a serious novelist now", "I'm a serious novelist now 🗿"), v("Clawd is working on chapter two", "Clawd is working on chapter two, plot twist incoming"), v("I'm adding a heading to the heading", "I'm adding a heading to the heading lol"), v("Clawd demands a table of contents", "Clawd demands a table of contents fr"), v("I'm bolding things for emphasis", "I'm bolding things for emphasis, trust")]],
  [/\.json$/i, [v("I'm counting curly braces. Lost count. Again.", "I'm counting curly braces. Lost count. Again 💀"), v("One missing comma and I'm doomed", "One missing comma and I'm cooked"), v("No trailing commas, I promise", "No trailing commas, I promise fr"), v("Clawd misses having comments", "Clawd misses having comments 🥲")]],
  [/test/i, [v("I'm hiding my eyes until the tests pass", "I'm hiding my eyes until the tests pass 🙈"), v("I'm testing the test that tests the tests", "I'm testing the test that tests the tests 💀"), v("Clawd asserts that snacks are true", "Clawd asserts that snacks are true, no cap"), v("I'm mocking everything. Even you.", "I'm mocking everything. Even you lol")]],
  [/\.java$/i, [v("Clawd ordered more coffee", "Clawd ordered more coffee ☕"), v("I'm building an AbstractSnackFactoryBean", "I'm building an AbstractSnackFactoryBean 💀"), v("I wrote 40 lines to say hello", "I wrote 40 lines to say hello. Java moment."), v("Clawd has a getter for every claw", "Clawd has a getter for every claw fr")]],
  [/\.tsx?$/i, [v("I'm arguing with the types and losing", "I'm arguing with the types and losing 😭"), v("I told the compiler it's any. It cried.", "I told the compiler it's any. It cried 💀"), v("Clawd is undefined and proud", "Clawd is undefined and proud 🗿"), v("I cast it as unknown and walked away", "I cast it as unknown and walked away lol"), v("Clawd is narrowing the type very slowly", "Clawd is narrowing the type very slowly, trust")]],
  [/\.jsx?$/i, [v("I'm adding 1 and '1'. Fun!", "I'm adding 1 and '1'. Fun! 🤡"), v("Clawd doesn't need types, Clawd has courage", "Clawd doesn't need types, Clawd has aura"), v("It worked, and nobody knows why", "It worked, and nobody knows why 💀"), v("I typed === with confidence", "I typed === with confidence fr")]],
  [/\.py$/i, [v("I'm nervously checking my indentation", "I'm nervously checking my indentation 😰"), v("I'm wrestling a very small snake", "I'm wrestling a very small snake 🐍"), v("Clawd counted four spaces. Again.", "Clawd counted four spaces. Again. 🗿"), v("I imported antigravity for morale", "I imported antigravity for morale, no cap")]],
  [/\.(cpp|c|h|hpp)$/i, [v("I'm afraid of pointers, they point at me", "I'm afraid of pointers, they point at me 😭"), v("Clawd dereferenced a snack. Segfault.", "Clawd dereferenced a snack. Segfault 💀"), v("I forgot to free my snack", "I forgot to free my snack. Memory leak era."), v("Clawd is managing memory, badly", "Clawd is managing memory, badly lol")]],
  [/\.(css|scss)$/i, [v("I've been centering this div since Tuesday", "I've been centering this div since Tuesday 😭"), v("I made it 1px to the left. Better.", "I made it 1px to the left. Peak."), v("I added !important. Don't tell anyone.", "I added !important. Don't tell anyone 🤫"), v("Clawd thinks it needs more gradient", "Clawd thinks it needs more gradient fr")]],
  [/\.html?$/i, [v("I'm closing every tag I open. Mostly.", "I'm closing every tag I open. Mostly. 🗿"), v("Clawd is nesting divs like a tiny bird", "Clawd is nesting divs like a tiny bird 🐦"), v("I'm wrapping that in one more div", "I'm wrapping that in one more div lol"), v("Clawd wants a marquee tag back", "Clawd wants a marquee tag back fr")]],
  [/\.rs$/i, [v("The borrow checker took my snack", "The borrow checker took my snack 😭"), v("I'm borrowing this claw, not moving it", "I'm borrowing this claw, not moving it, trust"), v("Clawd is fighting the lifetimes", "Clawd is fighting the lifetimes. Losing. 💀"), v("It compiled, so I must be right", "It compiled, so I must be right 🗿")]],
  [/\.go$/i, [v("if err != nil, I cry", "if err != nil, I cry 😭"), v("Clawd is handling the error. Again.", "Clawd is handling the error. Again. 🗿"), v("I fixed it by running gofmt", "I fixed it by running gofmt, tuff"), v("Clawd launched a goroutine to get snacks", "Clawd launched a goroutine to get snacks lol")]],
  [/\.(sh|ps1|bat|cmd|vbs)$/i, [v("I'm writing a spell for the terminal", "I'm writing a spell for the terminal 🪄"), v("Clawd hopes nobody runs this as admin", "Clawd hopes nobody runs this as admin 💀"), v("I'm quoting every variable, just in case", "I'm quoting every variable, just in case fr"), v("Clawd read the script before running it. Mostly.", "Clawd read the script before running it. Mostly. 🗿")]],
  [/\.ya?ml$/i, [v("One wrong space and it all falls down", "One wrong space and it all falls down 💀"), v("Clawd is counting spaces in the config", "Clawd is counting spaces in the config, again"), v("Is that a string or a boolean? Who knows.", "Is that a string or a boolean? Who knows 🤷"), v("I'm indenting with my whole body", "I'm indenting with my whole body fr")]],
  [/\.sql$/i, [v("DROP TABLE snacks? Never.", "DROP TABLE snacks? Never 😤"), v("I forgot the WHERE. Kidding. Probably.", "I forgot the WHERE. Kidding. Probably 💀"), v("I joined six tables for one snack", "I joined six tables for one snack lol"), v("Clawd is selecting star, sorry", "Clawd is selecting star, sorry not sorry")]],
  [/\.lock$|lock\.json$/i, [v("Nobody reads lock files. Except me.", "Nobody reads lock files. Except me 🗿"), v("I'm admiring 9000 lines of nothing", "I'm admiring 9000 lines of nothing fr"), v("Clawd is pretending to review this", "Clawd is pretending to review this lol"), v("This file is longer than my life", "This file is longer than my life 💀")]],
  [/\.(png|jpe?g|gif|svg|ico)$/i, [v("I'm posing for this picture", "I'm posing for this picture 📸"), v("Clawd is an art critic now", "Clawd is an art critic now, it's mid"), v("I look great in this one", "I look great in this one ngl"), v("Clawd would center that a bit more", "Clawd would center that a bit more fr")]],
];

// What Clawd says to what's happening right now, a new action needs an entry
const reactions: Record<string, string[]> = {
  "Running a command": [
    v("I pressed the big button. Oops?", "I pressed the big button. Oops? 💀"),
    v("I'm watching the terminal go brrr", "I'm watching the terminal go brrr fr"),
    v("I have my claws crossed for this command", "I have my claws crossed for this command 🤞"),
    v("I'm reading the output like tea leaves", "I'm reading the output like tea leaves 🔮"),
    v("Clawd is blowing on the terminal for luck", "Clawd is blowing on the terminal for luck lol"),
    v("I asked the shell nicely", "I asked the shell nicely 🙏"),
    v("I hope that wasn't the wrong folder", "I hope that wasn't the wrong folder 😭"),
    v("Clawd is waiting for the exit code", "Clawd is waiting for the exit code, lowkey nervous"),
    v("I'm guarding the terminal from bugs", "I'm guarding the terminal from bugs 💪"),
    v("Beep boop, I speak fluent shell", "Beep boop, I speak fluent shell, no cap"),
    v("I typed nothing and it still ran", "I typed nothing and it still ran 💀"),
  ],
  "Running the tests": [
    v("Green, please be green", "Green, please be green 🙏"),
    v("Clawd has every claw crossed", "Clawd has every claw crossed 🤞"),
    v("I bribed the tests with snacks", "I bribed the tests with snacks lol"),
    v("I can't watch. I'm watching.", "I can't watch. I'm watching. 😭"),
    v("I'm rooting for every single test", "I'm rooting for every single test fr"),
    v("I'm reading the dots like tea leaves", "I'm reading the dots like tea leaves 🔮"),
    v("Clawd wrote a good luck note to each test", "Clawd wrote a good luck note to each test 🥲"),
    v("Please don't be flaky, please don't be flaky", "Please don't be flaky, please don't be flaky 😭"),
    v("It passed on my claw", "It passed on my claw 🗿"),
    v("I'm hugging the test runner", "I'm hugging the test runner, no cap"),
  ],
  Building: [
    v("I'm stacking bricks very carefully", "I'm stacking bricks very carefully 🧱"),
    v("Clawd is wearing a tiny hard hat", "Clawd is wearing a tiny hard hat 👷"),
    v("I'm watching the progress bar like a movie", "I'm watching the progress bar like a movie 🍿"),
    v("It compiles on my claw", "It compiles on my claw 🗿"),
    v("I'm feeding the compiler. It's picky.", "I'm feeding the compiler. It's picky fr"),
    v("Clawd is sweeping up the sawdust", "Clawd is sweeping up the sawdust lol"),
    v("I'm hitting it with a tiny hammer", "I'm hitting it with a tiny hammer 🔨"),
    v("Almost done. That's what I always say.", "Almost done. That's what I always say 💀"),
    v("I put the bundle on a diet", "I put the bundle on a diet, tuff"),
    v("I'm supervising the bricks", "I'm supervising the bricks 🗿"),
  ],
  Linting: [
    v("I got told off for a missing comma", "I got told off for a missing comma 😭"),
    v("Clawd is ironing the code", "Clawd is ironing the code fr"),
    v("I'm picking lint out of my shell", "I'm picking lint out of my shell lol"),
    v("I sorted the imports by smell", "I sorted the imports by smell 👃"),
    v("Clawd lost an argument with a semicolon", "Clawd lost an argument with a semicolon 💀"),
    v("I'm combing the code's hair", "I'm combing the code's hair 💅"),
    v("The linter says I have opinions", "The linter says I have opinions. Real."),
    v("I fixed the spaces. So many spaces.", "I fixed the spaces. So many spaces 😭"),
    v("I'm tidying up before guests arrive", "I'm tidying up before guests arrive, no cap"),
  ],
  "Installing packages": [
    v("node_modules just ate my house", "node_modules just ate my house 💀"),
    v("Clawd is unpacking boxes", "Clawd is unpacking boxes 📦"),
    v("I'm carrying packages, one claw at a time", "I'm carrying packages, one claw at a time fr"),
    v("I hope nobody ordered another left-pad", "I hope nobody ordered another left-pad lol"),
    v("Clawd signed for 847 packages", "Clawd signed for 847 packages 😭"),
    v("My hard drive just sighed", "My hard drive just sighed 🥲"),
    v("I'm reading every license. Not really.", "I'm reading every license. Not really lol"),
    v("One dependency brought all its friends", "One dependency brought all its friends 💀"),
    v("I'm stacking boxes in the hallway", "I'm stacking boxes in the hallway 📦"),
  ],
  Committing: [
    v("I'm signing it with a tiny claw print", "I'm signing it with a tiny claw print ✍"),
    v("Clawd wrote a very serious commit message", "Clawd wrote a very serious commit message 🗿"),
    v("It's official now. No take-backs.", "It's official now. No take-backs fr"),
    v("I'm saving my progress before the boss fight", "I'm saving my progress before the boss fight ⚔"),
    v("Clawd is writing history, literally", "Clawd is writing history, literally 📜"),
    v("Dear diary, today we changed some code", "Dear diary, today we changed some code 🥲"),
    v("I'm taking a snapshot. Say cheese!", "I'm taking a snapshot. Say cheese! 📸"),
    v("That one's going in the scrapbook", "That one's going in the scrapbook fr"),
    v("I'm pressing the save button of destiny", "I'm pressing the save button of destiny, no cap"),
  ],
  Pushing: [
    v("Off it goes! Bye, little commits", "Off it goes! Bye, little commits 👋"),
    v("Clawd is waving at the remote", "Clawd is waving at the remote lol"),
    v("I'm pushing with both claws", "I'm pushing with both claws 💪"),
    v("Into the cloud with you", "Into the cloud with you ☁"),
    v("I hope the remote is in a good mood", "I hope the remote is in a good mood 🙏"),
    v("Clawd is holding the door for the commits", "Clawd is holding the door for the commits, gentleman fr"),
    v("Go on, little branch, see the world", "Go on, little branch, see the world 🥲"),
    v("I'm mailing our code to the internet", "I'm mailing our code to the internet 📮"),
    v("Heave! Ho! There it goes.", "Heave! Ho! There it goes 🚀"),
  ],
  "Syncing with git": [
    v("I'm hoping for no merge conflicts", "I'm hoping for no merge conflicts 🙏"),
    v("Clawd is untangling the branches", "Clawd is untangling the branches fr"),
    v("I brought the latest snacks from the remote", "I brought the latest snacks from the remote lol"),
    v("Clawd is making everyone agree", "Clawd is making everyone agree 🤝"),
    v("I'm stitching the timelines back together", "I'm stitching the timelines back together, multiverse moment"),
    v("I'm catching up on the gossip", "I'm catching up on the gossip 👀"),
    v("Please, no conflicts today", "Please, no conflicts today 😭"),
    v("I fetched. Good boy, me.", "I fetched. Good boy, me 🐶"),
  ],
  "Checking git": [
    v("I'm reading the diary of this repo", "I'm reading the diary of this repo 📖"),
    v("I'm checking who wrote this. Oh. It was us.", "I'm checking who wrote this. Oh. It was us 💀"),
    v("Clawd is snooping through the history", "Clawd is snooping through the history 👀"),
    v("I asked git what happened. It sighed.", "I asked git what happened. It sighed 🥲"),
    v("I'm looking at what we changed. Yikes.", "I'm looking at what we changed. Yikes 😭"),
    v("Clawd is counting the untracked files", "Clawd is counting the untracked files fr"),
    v("I'm reading the log like a mystery novel", "I'm reading the log like a mystery novel 🔍"),
    v("I'm comparing before and after photos", "I'm comparing before and after photos lol"),
    v("git says we're on a branch. I'm in a tree.", "git says we're on a branch. I'm in a tree 🌳"),
  ],
  "Talking to GitHub": [
    v("I'm waving at the octocat", "I'm waving at the octocat 👋"),
    v("Clawd is sending the octocat a letter", "Clawd is sending the octocat a letter 💌"),
    v("I'm checking if CI likes me yet", "I'm checking if CI likes me yet 🥺"),
    v("I'm reading the checks with one eye open", "I'm reading the checks with one eye open 😭"),
    v("Clawd left a tiny comment", "Clawd left a tiny comment, no cap"),
    v("I'm tapping on GitHub's window", "I'm tapping on GitHub's window lol"),
    v("I hope that check goes green", "I hope that check goes green 🙏"),
    v("Clawd is asking for a review, politely", "Clawd is asking for a review, politely fr"),
  ],
  "Deleting files": [
    v("Snip snip, gone", "Snip snip, gone 💀"),
    v("I'm holding a tiny funeral", "I'm holding a tiny funeral 🪦"),
    v("Clawd didn't see anything", "Clawd didn't see anything 🤫"),
    v("Goodbye, little file. I barely knew you.", "Goodbye, little file. I barely knew you 🥲"),
    v("Clawd says it was time", "Clawd says it was time fr"),
    v("Less code, fewer bugs. I'm a genius.", "Less code, fewer bugs. I'm a genius 🗿"),
    v("I'm emptying the snack wrappers", "I'm emptying the snack wrappers lol"),
    v("I swear that file was like this", "I swear that file was like this 😭"),
    v("Into the void, little bytes", "Into the void, little bytes 🕳"),
  ],
  "Running containers": [
    v("I'm stacking containers like a tiny dock worker", "I'm stacking containers like a tiny dock worker fr"),
    v("Clawd is living in a box, by choice", "Clawd is living in a box, by choice 📦"),
    v("I'm riding the whale", "I'm riding the whale 🐳"),
    v("Clawd is packing a very small suitcase", "Clawd is packing a very small suitcase 🧳"),
    v("It works in my container", "It works in my container 🗿"),
    v("I'm putting boxes inside boxes", "I'm putting boxes inside boxes lol"),
    v("I'm waving at the whale", "I'm waving at the whale 👋"),
    v("Clawd is pulling images all day", "Clawd is pulling images all day, no cap"),
  ],
  "Searching the code": [
    v("I'm digging through the code like a beach", "I'm digging through the code like a beach 🏖"),
    v("I lost my snack somewhere in the code", "I lost my snack somewhere in the code 😭"),
    v("I'm sniffing for clues, detective hat on", "I'm sniffing for clues, detective hat on 🕵"),
    v("Clawd found something. It was lint.", "Clawd found something. It was lint 💀"),
    v("I know it's in here somewhere", "I know it's in here somewhere fr"),
    v("I'm turning over every rock in this repo", "I'm turning over every rock in this repo 🪨"),
    v("Clawd checked under the couch too", "Clawd checked under the couch too lol"),
    v("I'm following a trail of semicolons", "I'm following a trail of semicolons 👣"),
    v("It's always in the last file", "It's always in the last file 🗿"),
    v("I'm squinting at the search results", "I'm squinting at the search results 🧐"),
    v("I found it! No wait, that's a different one.", "I found it! No wait, that's a different one 😭"),
  ],
  "Browsing the web": [
    v("I'm surfing the web on a tiny board", "I'm surfing the web on a tiny board 🏄"),
    v("I opened 40 tabs. Send help.", "I opened 40 tabs. Send help 😭"),
    v("I only went in for one page", "I only went in for one page, trust"),
    v("Clawd fell down a rabbit hole", "Clawd fell down a rabbit hole 🐇"),
    v("I'm reading the comments. Bad idea.", "I'm reading the comments. Bad idea 💀"),
    v("I'm checking if this is still true", "I'm checking if this is still true fr"),
    v("Clawd promises it's for work", "Clawd promises it's for work 🤞"),
    v("I found the docs. They're from 2014.", "I found the docs. They're from 2014 💀"),
    v("I'm reading the fine print with a tiny lens", "I'm reading the fine print with a tiny lens 🔍"),
    v("I declined all the cookies. Ate them first.", "I declined all the cookies. Ate them first 🍪"),
  ],
  "Running a subagent": [
    v("I called a friend for help", "I called a friend for help 📞"),
    v("Clawd is bossing around a tiny Clawd", "Clawd is bossing around a tiny Clawd lol"),
    v("I hired an intern. It's also me.", "I hired an intern. It's also me 💀"),
    v("I'm supervising from a small chair", "I'm supervising from a small chair 🪑"),
    v("I delegated. Very senior of me.", "I delegated. Very senior of me 🗿"),
    v("Clawd cloned itself. It's fine.", "Clawd cloned itself. It's fine 🙂"),
    v("My tiny coworker is doing great", "My tiny coworker is doing great fr"),
    v("I'm taking credit for this later", "I'm taking credit for this later, no cap"),
    v("I sent a smaller me into the code", "I sent a smaller me into the code 🫡"),
    v("I'm waiting for the report, feet up", "I'm waiting for the report, feet up 😎"),
  ],
  Thinking: [
    v("I'm thinking very, very hard", "I'm thinking very, very hard 🤔"),
    v("Smoke is coming out of my ears", "Smoke is coming out of my ears 💀"),
    v("Hold on, I almost had it", "Hold on, I almost had it 😭"),
    v("Clawd is staring into the middle distance", "Clawd is staring into the middle distance 🗿"),
    v("I'm loading a big thought", "I'm loading a big thought ⏳"),
    v("My one brain cell is on overtime", "My one brain cell is on overtime fr"),
    v("Clawd is carrying the one", "Clawd is carrying the one lol"),
    v("I'm thinking about thinking", "I'm thinking about thinking 🤯"),
    v("Wait. No. Wait. Yes.", "Wait. No. Wait. Yes. 💡"),
    v("I'm consulting my inner crab", "I'm consulting my inner crab, no cap"),
    v("I had an idea, it's loading", "I had an idea, it's loading fr"),
    v("Clawd can hear the gears from here", "Clawd can hear the gears from here ⚙"),
  ],
  Working: [
    v("I'm doing something. Don't ask what.", "I'm doing something. Don't ask what 🤫"),
    v("Clawd is very busy and important", "Clawd is very busy and important 🗿"),
    v("My claws are full", "My claws are full fr"),
    v("I'm pulling levers, some of them real", "I'm pulling levers, some of them real lol"),
    v("Clawd is on it, whatever it is", "Clawd is on it, whatever it is 🫡"),
    v("I'm being extremely productive, trust me", "I'm being extremely productive, trust me 😤"),
    v("I'm doing the thing with the stuff", "I'm doing the thing with the stuff, no cap"),
    v("I'm busy. Very official.", "I'm busy. Very official. 💼"),
    v("Clawd looks busy, and that's half the job", "Clawd looks busy, and that's half the job 💀"),
  ],
  "Asking you something": [
    v("I have a question! Claw raised.", "I have a question! Claw raised 🙋"),
    v("Clawd is waiting for your answer, patiently", "Clawd is waiting for your answer, patiently 🥺"),
    v("Your turn! I'm all ears. I have no ears.", "Your turn! I'm all ears. I have no ears 💀"),
    v("I can't decide, you pick", "I can't decide, you pick 😭"),
    v("I need a grown-up", "I need a grown-up fr"),
    v("Clawd is holding up a tiny sign", "Clawd is holding up a tiny sign 🪧"),
    v("I'm tapping my claws, no pressure", "I'm tapping my claws, no pressure 👀"),
    v("Pick one. I'll pretend I agree.", "Pick one. I'll pretend I agree lol"),
    v("I'm waiting right here. Staring.", "I'm waiting right here. Staring. 🗿"),
  ],
  Planning: [
    v("I'm drawing a plan on a napkin", "I'm drawing a plan on a napkin ✏"),
    v("Clawd made a big map with an X on it", "Clawd made a big map with an X on it 🗺"),
    v("I have a plan. It has snacks in it.", "I have a plan. It has snacks in it fr"),
    v("Step one: don't panic", "Step one: don't panic 😭"),
    v("Clawd drew arrows. So many arrows.", "Clawd drew arrows. So many arrows 💀"),
    v("I'm making a list and checking it twice", "I'm making a list and checking it twice 📝"),
    v("This plan has a backup plan", "This plan has a backup plan, big brain"),
    v("I'm moving tiny figures around a map", "I'm moving tiny figures around a map, general mode"),
    v("Measure twice, snip once", "Measure twice, snip once ✂"),
  ],
  "Using a skill": [
    v("I'm showing off my new trick", "I'm showing off my new trick 😎"),
    v("Clawd read the manual for once", "Clawd read the manual for once 💀"),
    v("I learned this one yesterday", "I learned this one yesterday, no cap"),
    v("Clawd has been practicing this", "Clawd has been practicing this fr"),
    v("Watch this, I'm a professional", "Watch this, I'm a professional 🗿"),
    v("I'm following the recipe exactly", "I'm following the recipe exactly 🍳"),
    v("I have a certificate for this. Somewhere.", "I have a certificate for this. Somewhere 😭"),
  ],
  "Working on a page": [
    v("I'm making something pretty", "I'm making something pretty 💅"),
    v("Clawd is hanging it on the fridge", "Clawd is hanging it on the fridge 🥲"),
    v("I'm choosing a font for way too long", "I'm choosing a font for way too long 😭"),
    v("I'm picking colors, this takes hours", "I'm picking colors, this takes hours fr"),
    v("Clawd moved the button one more time", "Clawd moved the button one more time lol"),
    v("I'm adding a tiny bit of sparkle", "I'm adding a tiny bit of sparkle, slay"),
    v("It looks great on my very small screen", "It looks great on my very small screen, trust"),
  ],
  "Looking for a tool": [
    v("I'm rummaging through the toolbox", "I'm rummaging through the toolbox 🧰"),
    v("Clawd lost the tiny hammer", "Clawd lost the tiny hammer 😭"),
    v("I know I put that wrench somewhere", "I know I put that wrench somewhere fr"),
    v("Clawd is checking every drawer", "Clawd is checking every drawer 🔍"),
    v("It's always in the last drawer", "It's always in the last drawer 🗿"),
    v("I found a tool. Wrong one.", "I found a tool. Wrong one 💀"),
    v("I'm reading the labels on the toolbox", "I'm reading the labels on the toolbox lol"),
  ],
  "Using a connector": [
    v("I'm making a phone call", "I'm making a phone call 📞"),
    v("Clawd is plugging in another cable", "Clawd is plugging in another cable 🔌"),
    v("I know a guy. He has an API.", "I know a guy. He has an API 😎"),
    v("Clawd is asking another app nicely", "Clawd is asking another app nicely 🙏"),
    v("I'm passing notes between apps", "I'm passing notes between apps 📝"),
    v("I have a friend on the outside", "I have a friend on the outside fr"),
    v("Hold please, I'm on the other line", "Hold please, I'm on the other line ☎"),
  ],
  "Setting a timer": [
    v("I set a tiny alarm", "I set a tiny alarm ⏰"),
    v("Clawd is watching the clock", "Clawd is watching the clock 👀"),
    v("Wake me when it's done", "Wake me when it's done 😴"),
    v("I'm counting to a very big number", "I'm counting to a very big number fr"),
    v("Clawd will be back. Probably.", "Clawd will be back. Probably. 🗿"),
    v("I'm watching the pot, it won't boil", "I'm watching the pot, it won't boil 😭"),
    v("I'll just wait here, it's fine", "I'll just wait here, it's fine 🙂"),
  ],
  "Managing sessions": [
    v("I'm tidying the sidebar", "I'm tidying the sidebar 🧹"),
    v("Clawd is herding sessions", "Clawd is herding sessions fr"),
    v("I'm passing a note to another me", "I'm passing a note to another me 📝"),
    v("Clawd is sorting the chats by vibe", "Clawd is sorting the chats by vibe, no cap"),
    v("I'm putting the other Clawds to work", "I'm putting the other Clawds to work 😤"),
    v("I'm organizing my many selves", "I'm organizing my many selves, multiverse moment"),
    v("I labeled everything. You're welcome.", "I labeled everything. You're welcome 🗿"),
  ],
};

function actionLines(action: string) {
  const file = action.match(/^(?:Editing|Reading) (.+)$/)?.[1];
  const fileTypeLines = fileLines.filter(([type]) => file && type.test(file)).flatMap(([, lines]) => lines);
  if (action.startsWith("Editing")) {
    return [
      v(`I'm holding the pen for ${file}`, `I'm holding the pen for ${file} ✍`),
      v(`I'm proofreading ${file} very seriously`, `I'm proofreading ${file} very seriously 🧐`),
      v(`Clawd drew a little heart in ${file}`, `Clawd drew a little heart in ${file} 🫶`),
      v(`I'm fixing ${file}. Or breaking it. We'll see.`, `I'm fixing ${file}. Or breaking it. We'll see 💀`),
      v(`I left a tiny claw mark on ${file}`, `I left a tiny claw mark on ${file} lol`),
      v(`Clawd is rewriting ${file} from memory`, `Clawd is rewriting ${file} from memory fr`),
      v(`I'm whispering sweet nothings to ${file}`, `I'm whispering sweet nothings to ${file} 🥰`),
      v(`${file} looks better already. Doesn't it?`, `${file} looks better already. Doesn't it? 🥺`),
      v(`I'm moving things around in ${file} with one claw`, `I'm moving things around in ${file} with one claw, trust`),
      v(`I hope ${file} isn't load-bearing`, `I hope ${file} isn't load-bearing 😭`),
      ...fileTypeLines,
    ];
  }
  if (action.startsWith("Reading")) {
    return [
      v(`I'm reading ${file} upside down`, `I'm reading ${file} upside down 🙃`),
      v(`I took notes on ${file}. They're all drawings.`, `I took notes on ${file}. They're all drawings lol`),
      v(`Clawd is sniffing ${file}`, `Clawd is sniffing ${file} 👃`),
      v(`I'm reading ${file} out loud to myself`, `I'm reading ${file} out loud to myself fr`),
      v(`Who wrote ${file}? I have questions.`, `Who wrote ${file}? I have questions 🤨`),
      v(`Clawd read ${file} and needs a moment`, `Clawd read ${file} and needs a moment 😭`),
      v(`I'm highlighting all of ${file}`, `I'm highlighting all of ${file}, no cap`),
      v(`${file} has a surprise ending`, `${file} has a surprise ending 👀`),
      v(`I'm skimming ${file}. Don't tell anyone.`, `I'm skimming ${file}. Don't tell anyone 🤫`),
      v(`I found a typo in ${file}, I think`, `I found a typo in ${file}, I think 🧐`),
      ...fileTypeLines,
    ];
  }
  return reactions[action] ?? [];
}

function failureLines(stats: SessionStats) {
  const lines = [
    v("That didn't work. I saw nothing.", "That didn't work. I saw nothing 🙈"),
    v("Oops. I blame the semicolon.", "Oops. I blame the semicolon 💀"),
    v("Clawd is pretending that didn't happen", "Clawd is pretending that didn't happen 🗿"),
    v("Ouch, red text. I'm offering a hug.", "Ouch, red text. I'm offering a hug 🫂"),
    v("I'm sure that was supposed to happen", "I'm sure that was supposed to happen fr"), v("Clawd will just try that again", "Clawd will just try that again lol"), v("I meant to do that", "I meant to do that, trust"), v("It worked on my claw", "It worked on my claw 😭"), v("Have you tried asking nicely?", "Have you tried asking nicely? 🙏"), v("Red text builds character", "Red text builds character, no cap"), v("Clawd is reading the error very slowly", "Clawd is reading the error very slowly 🧐"),
  ];
  switch (stats.failedAction) {
    case "Running the tests":
      lines.push(v("Red! I said green!", "Red! I said green! 😭"), v("A test failed. I'm looking at the floor.", "A test failed. I'm looking at the floor 🥲"), v("Clawd is blaming the test, not the code", "Clawd is blaming the test, not the code lol"), v("I'm rewriting the test. Kidding.", "I'm rewriting the test. Kidding 💀"), v("That test had it coming", "That test had it coming fr"));
      break;
    case "Building":
      lines.push(v("The bricks fell over", "The bricks fell over 💀"), v("The compiler spat out my snack", "The compiler spat out my snack 😭"), v("Clawd is reading a very long error", "Clawd is reading a very long error 📜"), v("The build fell down the stairs", "The build fell down the stairs lol"));
      break;
    case "Committing":
      lines.push(v("The commit said no", "The commit said no 😭"), v("The hook bit me", "The hook bit me 🪝"), v("Clawd was told to try again", "Clawd was told to try again fr"));
      break;
    case "Pushing":
      lines.push(v("The remote doesn't want our commits", "The remote doesn't want our commits 💀"), v("Clawd got pushed back", "Clawd got pushed back lol"), v("Rejected! How rude.", "Rejected! How rude 😤"));
      break;
    case "Installing packages":
      lines.push(v("The package got lost in the mail", "The package got lost in the mail 📦"), v("Clawd is on hold with the registry", "Clawd is on hold with the registry ☎"));
      break;
  }
  if (stats.failures >= 3) {
    lines.push(v(`That's ${stats.failures} fails in a row. I brought tissues.`, `That's ${stats.failures} fails in a row. I brought tissues 😭`), v("Clawd suggests turning it off and on again", "Clawd suggests turning it off and on again 🔌"), v("I'm starting to take this personally", "I'm starting to take this personally fr"), v("Clawd has seen this error before. Today.", "Clawd has seen this error before. Today. 💀"));
  }
  return lines;
}

const interruptedLines = [
  v("You stopped me! I was doing so well.", "You stopped me! I was doing so well 😭"),
  v("Clawd will just sit here then", "Clawd will just sit here then 🗿"),
  v("I stopped. Mid-snip.", "I stopped. Mid-snip. 💀"),
  v("Okay, okay, claws off the keyboard", "Okay, okay, claws off the keyboard 🙌"),
  v("Fine, I'll put the pen down", "Fine, I'll put the pen down lol"),
  v("Clawd was almost done. Almost!", "Clawd was almost done. Almost! 🥲"),
  v("I'm standing very still now", "I'm standing very still now 🧍"),
  v("Was it something I said?", "Was it something I said? 🥺"),
  v("Okay, your way then", "Okay, your way then fr"),
];

const streakLines: Record<string, (count: number) => string[]> = {
  edit: (count) => [v(`That's ${count} edits in a row. My claws are smoking.`, `That's ${count} edits in a row. My claws are smoking 🔥`), v("Clawd hasn't stopped writing for a while", "Clawd hasn't stopped writing for a while fr"), v("I'm on an editing spree, stand back", "I'm on an editing spree, stand back 😤")],
  read: (count) => [v(`I've read ${count} files in a row. No spoilers.`, `I've read ${count} files in a row. No spoilers 🤫`), v("Clawd is doing a lot of homework", "Clawd is doing a lot of homework 📚"), v("I'm reading everything, including the fine print", "I'm reading everything, including the fine print fr")],
  command: (count) => [v(`${count} commands in a row. Big button day.`, `${count} commands in a row. Big button day 💀`), v("Clawd has moved into the terminal", "Clawd has moved into the terminal lol"), v("My button finger is getting tired", "My button finger is getting tired 😭")],
  search: (count) => [v(`${count} searches in a row. Where did it go?`, `${count} searches in a row. Where did it go? 😭`), v("Clawd is still looking. It's fine.", "Clawd is still looking. It's fine. 🙂"), v("It has to be in here somewhere", "It has to be in here somewhere fr")],
};

function timeLines(now: Date) {
  const hour = now.getHours();
  const day = now.getDay();
  const lines: string[] = [];
  if (hour < 5) {
    lines.push(v("Clawd says it's past bedtime", "Clawd says it's past bedtime 💀"), v("I yawned so hard I fell over", "I yawned so hard I fell over lol"), v("Nothing good happens at this hour. Keep going.", "Nothing good happens at this hour. Keep going 🗿"), v("The bugs come out at night", "The bugs come out at night 🦇"), v("Clawd can see the moon from the taskbar", "Clawd can see the moon from the taskbar 🌙"));
  } else if (hour < 9) {
    lines.push(v("I'm up early and already suspicious", "I'm up early and already suspicious 🤨"), v("I want breakfast. Bytes, ideally.", "I want breakfast. Bytes, ideally 🥐"), v("Clawd hasn't had coffee yet, careful", "Clawd hasn't had coffee yet, careful fr"), v("Who starts this early? We do.", "Who starts this early? We do 😤"));
  } else if (hour < 12) {
    lines.push(v("I'm at my best right now, enjoy it", "I'm at my best right now, enjoy it 😎"), v("I had a second coffee. I'm vibrating.", "I had a second coffee. I'm vibrating ☕"), v("Clawd has a good feeling about this morning", "Clawd has a good feeling about this morning, no cap"));
  } else if (hour < 14) {
    lines.push(v("I want lunch. It's always lunch.", "I want lunch. It's always lunch 🍝"), v("Clawd is eating at the desk again", "Clawd is eating at the desk again lol"), v("I'm dropping crumbs in your keyboard", "I'm dropping crumbs in your keyboard 🤫"));
  } else if (hour < 17) {
    lines.push(v("I have the afternoon sleepies", "I have the afternoon sleepies 🥱"), v("Clawd could really go for a nap", "Clawd could really go for a nap fr"), v("The afternoon is very long today", "The afternoon is very long today 😭"));
  } else if (hour < 20) {
    lines.push(v("I smell dinner. Is that yours? It's mine now.", "I smell dinner. Is that yours? It's mine now 😋"), v("Clawd thinks it's almost time to log off. Almost.", "Clawd thinks it's almost time to log off. Almost. 🗿"), v("One more thing and then we stop. Sure.", "One more thing and then we stop. Sure lol"));
  } else {
    lines.push(v("I put on my tiny night shift hat", "I put on my tiny night shift hat 🌙"), v("I'm burning the midnight oil", "I'm burning the midnight oil fr"), v("Clawd likes it when it's quiet like this", "Clawd likes it when it's quiet like this 🥲"));
  }
  if (day === 0 || day === 6) {
    lines.push(v("Clawd works weekends too", "Clawd works weekends too 💀"), v("I asked for a day off. Denied by me.", "I asked for a day off. Denied by me 🗿"), v("No meetings today. I love weekends.", "No meetings today. I love weekends fr"));
  } else if (day === 1) {
    lines.push(v("I have a case of the Mondays", "I have a case of the Mondays 😭"), v("Clawd is pretending it's still Sunday", "Clawd is pretending it's still Sunday 🥲"));
  } else if (day === 5) {
    lines.push(v("I'm already wearing my weekend socks", "I'm already wearing my weekend socks 🧦"), v("No deploys on Friday, I'm watching", "No deploys on Friday, I'm watching 👀"), v("Clawd is mentally at the beach", "Clawd is mentally at the beach 🏖"));
  }
  const date = `${now.getMonth() + 1}-${now.getDate()}`;
  if (date === "12-24" || date === "12-25" || date === "12-26") {
    lines.push(v("I hung a tiny stocking on the terminal", "I hung a tiny stocking on the terminal 🎄"), v("Clawd is hoping for a bigger context window", "Clawd is hoping for a bigger context window 🙏"), v("I left cookies out for the compiler", "I left cookies out for the compiler 🍪"));
  } else if (date === "10-31") {
    lines.push(v("I'm dressed as a bug. Boo!", "I'm dressed as a bug. Boo! 👻"), v("Clawd is trick-or-treating for tokens", "Clawd is trick-or-treating for tokens 🎃"));
  } else if (date === "1-1") {
    lines.push(v("New year, same bugs", "New year, same bugs 🗿"), v("My resolution: fewer bugs. Eating them counts.", "My resolution: fewer bugs. Eating them counts fr"));
  } else if (date === "4-1") {
    lines.push(v("I deleted everything. April fools! Probably.", "I deleted everything. April fools! Probably 💀"), v("Clawd replaced your semicolons. Just kidding.", "Clawd replaced your semicolons. Just kidding lol"));
  }
  return lines;
}

function sessionLines(minutes: number) {
  if (minutes < 5) {
    return [v("I just woke up, ready to cause problems", "I just woke up, ready to cause problems 😈"), v("I'm stretching my little claws", "I'm stretching my little claws 🙆"), v("Clawd brought a fresh notebook", "Clawd brought a fresh notebook 📓"), v("Let's see what we break today", "Let's see what we break today fr")];
  }
  if (minutes >= 240) {
    return [v("Go touch grass, I'll wait", "Go touch grass, I'll wait 🌱"), v("I have seen things in this session", "I have seen things in this session 💀"), v("Clawd has grown a tiny beard", "Clawd has grown a tiny beard 🧔"), v("This session has its own weather now", "This session has its own weather now ⛈"), v("I can't remember life before this session", "I can't remember life before this session 😭")];
  }
  if (minutes >= 120) {
    return [v("You should drink some water", "You should drink some water fr 💧"), v("I'm impressed. And a little worried.", "I'm impressed. And a little worried 😭"), v("Clawd suggests standing up for a second", "Clawd suggests standing up for a second 🧍"), v("My claws need a stretch. Yours too.", "My claws need a stretch. Yours too fr")];
  }
  return minutes >= 60 ? [v("I demand a snack break", "I demand a snack break 😤"), v("Time flies when you're snipping", "Time flies when you're snipping ✂"), v("An hour already? Clawd didn't notice.", "An hour already? Clawd didn't notice lol")] : [];
}

const waitingLines: Record<Exclude<Mood, "busy">, string[]> = {
  content: [
    v("I'm chasing my own shadow. Winning.", "I'm chasing my own shadow. Winning 🏆"),
    v("I'm tidying your tabs. You're welcome.", "I'm tidying your tabs. You're welcome 🗿"),
    v("Your move, I'm ready", "Your move, I'm ready 😤"),
    v("Clawd is reviewing the work. Looks great.", "Clawd is reviewing the work. Looks great fr"),
    v("Did you see what we did? Did you?", "Did you see what we did? Did you? 👀"),
    v("I'm admiring what we built", "I'm admiring what we built, tuff"),
    v("Clawd saved you a seat", "Clawd saved you a seat 🪑"),
    v("Waiting is my second favorite thing", "Waiting is my second favorite thing lol"),
  ],
  hungry: [
    v("I ate a stray semicolon. Crunchy.", "I ate a stray semicolon. Crunchy 💀"),
    v("Clawd ate your last TODO. Problem solved.", "Clawd ate your last TODO. Problem solved 🗿"),
    v("I'm chewing on an old bracket", "I'm chewing on an old bracket fr"),
    v("I've started eating the comments", "I've started eating the comments 😭"),
    v("I found a crumb in the sidebar. Mine.", "I found a crumb in the sidebar. Mine 😤"),
    v("Clawd is gnawing on the status bar", "Clawd is gnawing on the status bar lol"),
    v("I'm nibbling on your old commits", "I'm nibbling on your old commits 🥲"),
  ],
  asleep: [
    v("Clawd is snoring in binary", "Clawd is snoring in binary 💤"),
    v("I'm counting sheep in hex", "I'm counting sheep in hex 🐑"),
    v("I'm sleepwalking through your repo", "I'm sleepwalking through your repo 🧟"),
    v("Zzz… no, I wasn't asleep", "Zzz… no, I wasn't asleep 😳"),
    v("Clawd is dreaming in monospace", "Clawd is dreaming in monospace fr"),
    v("I'm breathing in tabs and out in spaces", "I'm breathing in tabs and out in spaces 😴"),
    "I fell asleep mid-sn",
  ],
};

// What the session's numbers make Clawd say; `others` is the number of other open app sessions
export function statsLines(stats: SessionStats, others: number) {
  const lines: string[] = [];
  if (stats.edits > 1) {
    lines.push(v(`Clawd counted ${stats.edits} edits so far`, `Clawd counted ${stats.edits} edits so far, no cap`));
  }
  if (stats.commands > 1) {
    lines.push(v(`I counted ${stats.commands} commands so far`, `I counted ${stats.commands} commands so far 🧮`));
  }
  if (stats.prompts > 1) {
    lines.push(v(`I've been fed ${stats.prompts} prompts`, `I've been fed ${stats.prompts} prompts 😋`));
  }
  if (stats.reads > 3) {
    lines.push(v(`I read ${stats.reads} files and understood 3`, `I read ${stats.reads} files and understood 3 💀`));
  }
  if (stats.searches > 1) {
    lines.push(v(`I sniffed around ${stats.searches} times`, `I sniffed around ${stats.searches} times 👃`));
  }
  if (stats.commits > 0) {
    lines.push(stats.commits === 1 ? v("I watched a commit happen. Beautiful.", "I watched a commit happen. Beautiful 🥲") : v(`I watched ${stats.commits} commits. Beautiful.`, `I watched ${stats.commits} commits. Beautiful 🥲`));
  }
  if (stats.compactions > 0) {
    lines.push(v("I forgot most of this chat. Still cute, though.", "I forgot most of this chat. Still cute, though 🥲"), v("Clawd's memory got folded up to fit", "Clawd's memory got folded up to fit 💀"), v("What were we doing again?", "What were we doing again? 😭"));
  }
  const model = modelName(stats.model);
  if (model) {
    lines.push(v(`Clawd runs on ${model} today`, `Clawd runs on ${model} today fr`), v(`${model} is my big brain`, `${model} is my big brain 🧠`));
  }
  if (stats.model?.includes("opus")) {
    lines.push(v("I'm writing a whole opus", "I'm writing a whole opus 🎼"), v("Clawd brought the big brain today", "Clawd brought the big brain today, no cap"));
  } else if (stats.model?.includes("sonnet")) {
    lines.push(v("I'm rhyming in 14 lines", "I'm rhyming in 14 lines 🪶"), v("Clawd is reading sonnets to the code", "Clawd is reading sonnets to the code lol"));
  } else if (stats.model?.includes("haiku")) {
    lines.push(v("I only speak in three short lines", "I only speak in three short lines 🍃"), v("Clawd keeps it short today", "Clawd keeps it short today fr"));
  }
  if (stats.version) {
    lines.push(v(`I'm wearing version ${stats.version}`, `I'm wearing version ${stats.version} 💅`));
  }
  if (stats.branch) {
    lines.push(v(`I'm climbing the ${stats.branch} branch`, `I'm climbing the ${stats.branch} branch 🌳`));
    if (stats.branch === "main" || stats.branch === "master") {
      lines.push(v(`I'm nervous, you're on ${stats.branch}!`, `I'm nervous, you're on ${stats.branch}! 😭`), v("Push carefully, I'm watching", "Push carefully, I'm watching 👀"), v("Clawd would use a branch. Just saying.", "Clawd would use a branch. Just saying 🗿"));
    } else if (/fix|bug/i.test(stats.branch)) {
      lines.push(v("I smell a bug on this branch. Yum.", "I smell a bug on this branch. Yum 😋"), v("Clawd came here to squash things", "Clawd came here to squash things fr"));
    } else if (/feat/i.test(stats.branch)) {
      lines.push(v("I'm excited about the new feature", "I'm excited about the new feature 🤩"), v("Clawd wants to be the first to try it", "Clawd wants to be the first to try it fr"));
    }
  }
  if (stats.edits >= 100) {
    lines.push(v("My tiny claws hurt from all the typing", "My tiny claws hurt from all the typing 😭"), v("Clawd needs a claw massage", "Clawd needs a claw massage fr"));
  } else if (stats.edits >= 50) {
    lines.push(v("I'm drowning in diffs", "I'm drowning in diffs 💀"), v("So many changes, I can't keep up", "So many changes, I can't keep up 😭"));
  } else if (stats.edits >= 10) {
    lines.push(v("I'm getting the hang of this editing thing", "I'm getting the hang of this editing thing, tuff"), v("We're really changing things now", "We're really changing things now fr"));
  } else if (stats.edits === 0) {
    lines.push(v("I haven't changed a thing. Yet.", "I haven't changed a thing. Yet. 🗿"), v("Clawd is still warming up", "Clawd is still warming up 🔥"));
  }
  if (stats.commands >= 100) {
    lines.push(v("I live in the terminal now", "I live in the terminal now 💀"), v("Clawd gets mail at the terminal now", "Clawd gets mail at the terminal now lol"));
  } else if (stats.commands >= 20) {
    lines.push(v("I'm pressing a lot of big buttons", "I'm pressing a lot of big buttons fr"), v("The big button and I are friends now", "The big button and I are friends now 🤝"));
  }
  if (stats.reads > stats.edits * 2 && stats.reads >= 10) {
    lines.push(v("I read way more than I write. Bookworm.", "I read way more than I write. Bookworm 🤓"), v("Clawd is studying for the big edit", "Clawd is studying for the big edit 📚"));
  }
  if (stats.prompts >= 50) {
    lines.push(v("I'm stuffed, no more prompts. Okay, one more.", "I'm stuffed, no more prompts. Okay, one more 😋"), v("Clawd has lost count of your prompts", "Clawd has lost count of your prompts 💀"));
  } else if (stats.prompts >= 10) {
    lines.push(v("I like how often you visit", "I like how often you visit 🥰"), v("We're really talking today", "We're really talking today fr"), v("I think we're friends now", "I think we're friends now 🥲"));
  } else if (stats.prompts <= 1) {
    lines.push(v("I just met you. Hi!", "I just met you. Hi! 👋"), v("Clawd likes you already", "Clawd likes you already fr"));
  }
  const thousands = Math.round(stats.contextTokens / 1000);
  if (thousands > 0) {
    lines.push(v(`My tummy holds ${thousands}k tokens`, `My tummy holds ${thousands}k tokens 😋`));
  }
  if (thousands >= 400) {
    lines.push(v("I can't remember anything anymore. Who are you?", "I can't remember anything anymore. Who are you? 😭"), v("Clawd's head is about to pop", "Clawd's head is about to pop 💀"));
  } else if (thousands >= 200) {
    lines.push(v("I'm so full I can barely waddle", "I'm so full I can barely waddle 🥴"), v("Clawd shouldn't have had that last token", "Clawd shouldn't have had that last token fr"), v("I need a nap after all this context", "I need a nap after all this context 😴"));
  } else if (thousands >= 100) {
    lines.push(v("I need to loosen my belt", "I need to loosen my belt lol"), v("Clawd is getting a little round", "Clawd is getting a little round 🥲"));
  } else if (thousands > 0 && thousands < 20) {
    lines.push(v("My tummy is nice and empty", "My tummy is nice and empty 🥺"), v("Plenty of room in here for more", "Plenty of room in here for more fr"));
  }
  const step = currentStep(stats);
  if (step) {
    lines.push(v(`I'm on step ${step.number} of ${step.total}`, `I'm on step ${step.number} of ${step.total} 📋`));
    if (step.number === step.total) {
      lines.push(v("I can see the finish line!", "I can see the finish line! 🏁"), v("One more step and I'm done", "One more step and I'm done fr"), v("Clawd is warming up the victory dance", "Clawd is warming up the victory dance 💃"));
    } else if (step.number === 1) {
      lines.push(v(`I just started, ${step.total - 1} more steps to go`, `I just started, ${step.total - 1} more steps to go 😤`));
    } else {
      lines.push(v(`I ticked off ${step.number - 1} of ${step.total} boxes`, `I ticked off ${step.number - 1} of ${step.total} boxes ✅`));
    }
  }
  if (others === 0) {
    lines.push(v("I have you all to myself", "I have you all to myself 🥰"), v("Just you and me, partner", "Just you and me, partner 🤠"));
  } else if (others >= 3) {
    lines.push(v(`I have to share you with ${others} other sessions`, `I have to share you with ${others} other sessions 😭`), v("I'm jealous of the other sessions", "I'm jealous of the other sessions fr"), v("Clawd sees you've got other crabs", "Clawd sees you've got other crabs 🤨"));
  } else {
    lines.push(v(`I'm waving at ${others} other session${others === 1 ? "" : "s"}`, `I'm waving at ${others} other session${others === 1 ? "" : "s"} 👋`));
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
    lines.push(v(`I drew a map of ${folder}. It's mostly snacks.`, `I drew a map of ${folder}. It's mostly snacks 🗺`), v(`I filed a bug against ${folder}. The bug is cute.`, `I filed a bug against ${folder}. The bug is cute 🐛`), v(`I think ${folder} looks tasty`, `I think ${folder} looks tasty 😋`));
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
    v("Someone petted me mid-snip!", "Someone petted me mid-snip! 😳"),
    v("I got a pet at work. Best job ever.", "I got a pet at work. Best job ever fr"),
    v("Clawd felt that! Back to work, happily.", "Clawd felt that! Back to work, happily 🥰"),
    v("A stranger petted me and I typed a heart", "A stranger petted me and I typed a heart 🫶"),
    v("A pet! Hold on, I'm saving this file.", "A pet! Hold on, I'm saving this file 😭"),
    v("Clawd is blushing at the terminal", "Clawd is blushing at the terminal 🙈"),
    v("Someone's distracting me. Don't stop.", "Someone's distracting me. Don't stop lol"),
  ],
  content: [
    v("Someone petted me! Do it again!", "Someone petted me! Do it again! 🥺"),
    v("I'm wiggling all my claws, I got a pet!", "I'm wiggling all my claws, I got a pet! 🥳"),
    v("Clawd got a pet and is telling everyone", "Clawd got a pet and is telling everyone fr"),
    v("Who was that? I liked that.", "Who was that? I liked that 👀"),
    v("That's the good spot, right there", "That's the good spot, right there 🥰"),
    v("Clawd is purring. Crabs can purr now.", "Clawd is purring. Crabs can purr now, no cap"),
    v("I felt that in all my legs", "I felt that in all my legs 😭"),
  ],
  hungry: [
    v("A pet! Almost as good as a prompt.", "A pet! Almost as good as a prompt 🥺"),
    v("Someone petted me. Was there a snack too?", "Someone petted me. Was there a snack too? 👀"),
    v("Clawd felt a pet. Clawd is still hungry.", "Clawd felt a pet. Clawd is still hungry 😭"),
    v("Pets are nice, but do they come with snacks?", "Pets are nice, but do they come with snacks? 🤨"),
    v("Clawd will accept this as a down payment", "Clawd will accept this as a down payment fr"),
    v("I nibbled the hand that petted me. Gently.", "I nibbled the hand that petted me. Gently 🗿"),
  ],
  asleep: [
    v("Huh? Someone petted me awake!", "Huh? Someone petted me awake! 😳"),
    v("I felt a pet in my dream. Do it again.", "I felt a pet in my dream. Do it again 🥺"),
    v("Clawd woke up for a pet. Worth it.", "Clawd woke up for a pet. Worth it fr"),
    v("Clawd purred while asleep", "Clawd purred while asleep 💤"),
    v("Mmm. Five more pets.", "Mmm. Five more pets 😴"),
    v("Someone tucked me in. I think.", "Someone tucked me in. I think 🥲"),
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
    ? [v("I've been petted once. I remember it fondly.", "I've been petted once. I remember it fondly 🥲"), v("Clawd has 1 pet so far. More, please.", "Clawd has 1 pet so far. More, please 🥺")]
    : [v(`I've been petted ${pets} times`, `I've been petted ${pets} times 🥰`), v(`Clawd has ${pets} pets so far. More, please.`, `Clawd has ${pets} pets so far. More, please 🥺`)];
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
    { type: 0, line: v("I think this is a video game 🎮", "I think this is a video game fr 🎮") },
    { type: 2, line: v("I'm listening to the fans spin up 🎧", "I'm listening to the fans spin up, jet engine mode 🎧") },
    { type: 3, line: v("I'm watching Claude work, with popcorn 🍿", "I'm watching Claude work, with popcorn, no cap 🍿") },
    { type: 0, line: v("I'm speedrunning this session 🏁", "I'm speedrunning this session, any% 🏁") },
    { type: 2, line: v("I'm listening to the keyboard ASMR 🎧", "I'm listening to the keyboard ASMR, lowkey fire 🎧") },
    { type: 3, line: v("Clawd is watching the diff like a thriller 🎬", "Clawd is watching the diff like a thriller fr 🎬") },
  ],
  content: [
    { type: 0, line: v("I want to play. Tag, you're it! 🎮", "I want to play. Tag, you're it! lol 🎮") },
    { type: 2, line: v("I put on some lofi beats to wait to 🎶", "I put on some lofi beats to wait to, vibes 🎶") },
    { type: 3, line: v("I'm watching the cursor blink 👀", "I'm watching the cursor blink, riveting stuff 👀") },
    { type: 0, line: v("I'm playing fetch with myself 🎾", "I'm playing fetch with myself. Winning 🎾") },
    { type: 2, line: v("I'm listening to the ocean in a shell 🐚", "I'm listening to the ocean in a shell, peak 🐚") },
    { type: 3, line: v("I'm watching clouds in my wallpaper ☁", "I'm watching clouds in my wallpaper fr ☁") },
  ],
  hungry: [
    { type: 0, line: v("I'm playing with my food 🍕", "I'm playing with my food, no regrets 🍕") },
    { type: 2, line: v("I'm listening to my tummy rumble 🎵", "I'm listening to my tummy rumble, it's a banger 🎵") },
    { type: 3, line: v("Clawd is watching the fridge, just in case 👀", "Clawd is watching the fridge, just in case fr 👀") },
    { type: 0, line: v("Clawd is playing snack roulette 🎰", "Clawd is playing snack roulette, all in 🎰") },
    { type: 2, line: v("I'm listening for a new prompt 👂", "I'm listening for a new prompt, any second now 👂") },
    { type: 3, line: v("I'm watching a cooking show 🍳", "I'm watching a cooking show, torture fr 🍳") },
  ],
  asleep: [
    { type: 0, line: v("I'm playing in my dreams 💤", "I'm playing in my dreams, main character 💤") },
    { type: 2, line: v("I fell asleep to the sound of rain 🌙", "I fell asleep to the sound of rain, peak 🌙") },
    { type: 3, line: v("Clawd is watching its dreams 😴", "Clawd is watching its dreams in 4K 😴") },
    { type: 0, line: v("I'm sleepwalking through a dungeon 🗡", "I'm sleepwalking through a dungeon, no armor 🗡") },
    { type: 2, line: v("Clawd is listening to whale songs 🐋", "Clawd is listening to whale songs, real ones 🐋") },
    { type: 3, line: v("I'm watching the inside of my eyelids 🌙", "I'm watching the inside of my eyelids. Cinema. 🌙") },
  ],
};

const actionWishes: [RegExp, Wish[]][] = [
  [/^Editing/, [
    { type: 0, line: v("I'm playing with the code like it's clay 🎨", "I'm playing with the code like it's clay fr 🎨") },
    { type: 2, line: v("I'm listening to the keys go clack 🎹", "I'm listening to the keys go clack, ASMR 🎹") },
  ]],
  [/^Reading/, [
    { type: 2, line: v("I'm being read a bedtime story 📖", "I'm being read a bedtime story, lowkey 📖") },
    { type: 3, line: v("I'm watching the words go by 👀", "I'm watching the words go by fr 👀") },
  ]],
  [/^Running a command/, [
    { type: 3, line: v("I'm watching the terminal go brrr 🍿", "I'm watching the terminal go brrr, no cap 🍿") },
    { type: 0, line: v("I'm playing whack-a-command 🔨", "I'm playing whack-a-command lol 🔨") },
  ]],
  [/^Running the tests/, [
    { type: 3, line: v("I'm watching the tests like a penalty shootout ⚽", "I'm watching the tests like a penalty shootout, tense fr ⚽") },
    { type: 0, line: v("I'm playing red light, green light 🚦", "I'm playing red light, green light lol 🚦") },
  ]],
  [/^Building/, [
    { type: 0, line: v("I'm playing with building blocks 🧱", "I'm playing with building blocks, tuff 🧱") },
    { type: 3, line: v("I'm watching paint dry, but it's a build 🎨", "I'm watching paint dry, but it's a build fr 🎨") },
  ]],
  [/^(Committing|Pushing)/, [
    { type: 3, line: v("Clawd is watching the commits sail away 🚢", "Clawd is watching the commits sail away, bye 🚢") },
    { type: 2, line: v("I'm listening for the CI bell 🔔", "I'm listening for the CI bell, any second 🔔") },
  ]],
  [/^(Checking|Syncing with) git/, [{ type: 3, line: v("I'm watching the repo's home videos 📼", "I'm watching the repo's home videos, cringe 📼") }]],
  [/^Installing/, [{ type: 3, line: v("I'm watching the delivery van 🚚", "I'm watching the delivery van, it's taking forever 🚚") }]],
  [/^Searching/, [
    { type: 0, line: v("I'm playing hide and seek with the code 🙈", "I'm playing hide and seek with the code, losing 🙈") },
    { type: 3, line: v("I'm watching for clues 🔍", "I'm watching for clues, detective mode 🔍") },
  ]],
  [/^Browsing/, [
    { type: 3, line: v("I'm watching cat videos. It's research. 🐈", "I'm watching cat videos. It's research, trust 🐈") },
    { type: 2, line: v("I'm listening to a podcast about the docs 🎧", "I'm listening to a podcast about the docs, riveting 🎧") },
  ]],
  [/^Running a subagent/, [
    { type: 3, line: v("Clawd is watching a tiny Clawd do the work 👀", "Clawd is watching a tiny Clawd do the work lol 👀") },
    { type: 0, line: v("I'm playing boss 👑", "I'm playing boss, CEO mode 👑") },
  ]],
  [/^Thinking/, [
    { type: 2, line: v("I'm listening to Claude think 🎧", "I'm listening to Claude think, deep stuff 🎧") },
    { type: 3, line: v("I'm watching the gears turn 🧠", "I'm watching the gears turn fr 🧠") },
  ]],
  [/^Planning/, [{ type: 0, line: v("I'm playing chess, four moves ahead 🧩", "I'm playing chess, four moves ahead, big brain 🧩") }]],
  [/^Asking/, [{ type: 2, line: v("I'm listening for your answer 👂", "I'm listening for your answer, no pressure 👂") }]],
  [/^Linting/, [
    { type: 0, line: v("I'm playing spot the difference 🔍", "I'm playing spot the difference fr 🔍") },
    { type: 3, line: v("I'm watching the linter judge me 👀", "I'm watching the linter judge me, rude 👀") },
  ]],
  [/^Deleting/, [{ type: 3, line: v("Clawd is watching files say goodbye 👋", "Clawd is watching files say goodbye, RIP 👋") }]],
  [/^Talking to GitHub/, [{ type: 3, line: v("I'm watching the checks turn green 🟢", "I'm watching the checks turn green, please 🟢") }]],
  [/^Running containers/, [{ type: 0, line: v("I'm playing with shipping containers 🚢", "I'm playing with shipping containers, dock life 🚢") }]],
  [/^Working/, [{ type: 2, line: v("I'm listening to work noises 🎧", "I'm listening to work noises, peak ASMR 🎧") }]],
  [/^Using a skill/, [{ type: 0, line: v("I'm playing a very hard level 🎮", "I'm playing a very hard level, no hit 🎮") }]],
  [/^Working on a page/, [{ type: 0, line: v("I'm playing dress-up with the page 🎨", "I'm playing dress-up with the page, slay 🎨") }]],
  [/^Looking for a tool/, [{ type: 0, line: v("I'm playing treasure hunt in the toolbox 🧰", "I'm playing treasure hunt in the toolbox fr 🧰") }]],
  [/^Using a connector/, [{ type: 2, line: v("I'm listening to the hold music 🎵", "I'm listening to the hold music, it slaps 🎵") }]],
  [/^Setting a timer/, [{ type: 3, line: v("I'm watching the clock 👀", "I'm watching the clock, tick tock 👀") }]],
  [/^Managing sessions/, [{ type: 3, line: v("Clawd is watching all the other Clawds 👀", "Clawd is watching all the other Clawds, multiverse 👀") }]],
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
