import React, { useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  Wand2,
  Sparkles,
  BookOpen,
  Map,
  PenSquare,
  Lightbulb,
  ArrowRight,
  RefreshCw,
  MessageSquareQuote,
  Target,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Slider } from "@/components/ui/slider";

const openingLines = {
  fantasy:
    "Rain tapped the stained-glass windows of the Moon Archive as Liora unfolded a map that only appeared under lightning.",
  mystery:
    "At 11:43 PM, the last train arrived empty, except for one velvet suitcase and a note addressed to you.",
  scifi:
    "The colony lights on Eos-9 flickered twice—the signal for system failure, sabotage, or first contact.",
  school:
    "On the morning of the storytelling contest, a folded page appeared in your locker with the words: Finish me if you dare.",
};

const fillGapBank = {
  fantasy: [
    "Name a secret place hidden beneath the city.",
    "What magical rule can never be broken?",
    "Who is following the hero, and why?",
    "What object looks ordinary but is powerful?",
  ],
  mystery: [
    "What detail makes the clue feel suspicious?",
    "Who has the strongest reason to lie?",
    "What was missing from the crime scene?",
    "What memory suddenly becomes important?",
  ],
  scifi: [
    "What system starts to fail first?",
    "What does the strange transmission sound like?",
    "Who disagrees with the mission leader?",
    "What scientific rule creates the danger?",
  ],
  school: [
    "What rumour is spreading across campus?",
    "What personal fear makes this harder?",
    "Who becomes an unlikely ally?",
    "What deadline raises the stakes?",
  ],
};

const branchBank = {
  fantasy: [
    {
      label: "Follow the glowing map",
      effect:
        "You trace the silver lines across the parchment and discover that the route leads below the archive, where old kings once hid their bargains.",
    },
    {
      label: "Ask the librarian for forbidden records",
      effect:
        "The librarian hesitates, then slides over a chained book whose pages whisper every time your name is mentioned.",
    },
    {
      label: "Ignore the map and chase the shadow outside",
      effect:
        "You bolt into the storm and catch sight of a masked figure carrying the same crest that appears on your family seal.",
    },
  ],
  mystery: [
    {
      label: "Open the suitcase immediately",
      effect:
        "Inside is a camera, a key, and a single photo of you standing somewhere you have never been.",
    },
    {
      label: "Question the station guard",
      effect:
        "The guard insists nobody boarded, but his sleeve is dusted with the same silver powder found on the suitcase handle.",
    },
    {
      label: "Read the note under better light",
      effect:
        "Tilted toward the lamp, the ink reveals a second line: Trust the lie that sounds kindest.",
    },
  ],
  scifi: [
    {
      label: "Answer the transmission",
      effect:
        "A voice responds in perfect imitation of your own, finishing a sentence you had only thought, not spoken.",
    },
    {
      label: "Seal the reactor wing",
      effect:
        "Emergency doors crash shut, but the internal sensors report motion on the wrong side of the walls.",
    },
    {
      label: "Wake the off-shift engineer",
      effect:
        "The engineer arrives pale and breathless, carrying an old manual for a system that should not exist on this station.",
    },
  ],
  school: [
    {
      label: "Use the mysterious page as your opening",
      effect:
        "The audience goes silent as you read, because the story describes the room exactly as it is now.",
    },
    {
      label: "Show the page to your best friend",
      effect:
        "Your friend laughs at first, then points out a line that predicts what your teacher says next.",
    },
    {
      label: "Search for who wrote it",
      effect:
        "A trail of torn notebook scraps leads to the old rehearsal hall that has been locked all semester.",
    },
  ],
};

const helperActions = [
  {
    key: "detail",
    label: "Add sensory detail",
    icon: Sparkles,
    apply: (text) =>
      text
        ? `${text} The air smelled faintly of rain and metal, and every sound felt sharper than it should have.`
        : "Add what the character sees, hears, or smells so the moment feels real.",
  },
  {
    key: "dialogue",
    label: "Add dialogue",
    icon: MessageSquareQuote,
    apply: (text) =>
      text
        ? `${text} \n\n\"We don't have much time,\" someone whispered from the dark.`
        : "Let a character speak to reveal fear, conflict, or personality.",
  },
  {
    key: "stakes",
    label: "Raise the stakes",
    icon: Target,
    apply: (text) =>
      text
        ? `${text} If the hero chooses wrong now, something important will be lost before dawn.`
        : "Ask: what can be lost if the character fails right now?",
  },
  {
    key: "twist",
    label: "Add a twist",
    icon: RefreshCw,
    apply: (text) =>
      text
        ? `${text} Then the clue stops looking helpful and starts looking like a trap.`
        : "Introduce a surprise that changes what the reader thought was true.",
  },
];

function sentenceCoach(sentence, mood, genre) {
  const base = sentence?.trim();
  if (!base) {
    return [
      "Start with a simple action: 'Liora opened the door and froze.'",
      "Add a feeling after the action: '...because the room looked exactly like her dream.'",
      "End with a hook that makes the reader continue.",
    ];
  }

  const dramatic = `${base.replace(/\.$/, "")}, and for a second, everything around them seemed to hold its breath.`;
  const vivid = `${base.replace(/\.$/, "")}. A faint sound, like distant glass or static, made the moment feel wrong.`;
  const guided =
    genre === "mystery"
      ? `${base.replace(/\.$/, "")}. One detail didn't fit, and that was the detail worth following.`
      : genre === "scifi"
      ? `${base.replace(/\.$/, "")}. The system log said it was impossible, which made it even harder to ignore.`
      : genre === "school"
      ? `${base.replace(/\.$/, "")}. It should have felt normal, but everyone in the room reacted a little too late.`
      : `${base.replace(/\.$/, "")}. That was when the old rule everyone feared began to make sense.`;

  const moodLine = mood > 65
    ? "Try making the sentence more tense with a countdown, threat, or narrowing choice."
    : mood < 35
    ? "Try making the sentence warmer with curiosity, wonder, or a small emotional detail."
    : "This sentence works well in the middle of a scene where the mystery is still opening up.";

  return [dramatic, vivid, guided, moodLine];
}

function makePromptResponse(prompt, genre, guidance, tension) {
  const clean = prompt.trim();
  if (!clean) {
    return {
      paragraph: "Type a direction like 'make the villain seem trustworthy' or 'take the story into an abandoned tunnel' and the demo will shape the next beat.",
      choices: [
        "Ask a harder question",
        "Reveal a hidden memory",
        "Let the setting create danger",
      ],
      guidance: "Guidance will suggest structure, pacing, and details as the reader steers the story.",
    };
  }

  const lower = clean.toLowerCase();
  let paragraph = "";

  if (lower.includes("villain") || lower.includes("enemy") || lower.includes("trust")) {
    paragraph =
      "The suspicious figure steps forward not with a weapon, but with an answer to a question only the hero has been afraid to ask. That makes them harder to dismiss—and more dangerous to believe.";
  } else if (lower.includes("tunnel") || lower.includes("door") || lower.includes("hidden") || lower.includes("secret")) {
    paragraph =
      "A concealed path opens beneath the ordinary world, and the deeper the hero goes, the more the story shifts from choice into consequence. The setting itself becomes a clue.";
  } else if (lower.includes("romance") || lower.includes("friend") || lower.includes("relationship")) {
    paragraph =
      "A quiet emotional thread enters the scene: someone notices the hero's fear before the hero admits it. That creates closeness, but also a new weakness the story can test.";
  } else if (lower.includes("funny") || lower.includes("light") || lower.includes("humor")) {
    paragraph =
      "The tension breaks for a moment with an awkward, human reaction. The laugh doesn't remove the danger; it just makes the characters feel more real before the next problem lands.";
  } else {
    paragraph =
      `The story bends toward your instruction: ${clean}. Instead of jumping straight to the result, the scene now adds one obstacle, one clue, and one emotional reaction so the change feels earned.`;
  }

  const guidanceText =
    guidance > 70
      ? "Strong guidance: start with an action, add a clue, then end on an unanswered question."
      : guidance > 40
      ? "Balanced guidance: keep one clear goal in the scene and let the new idea complicate it."
      : "Light guidance: follow the vibe of the prompt and leave more space for improvisation.";

  const tensionWord = tension > 70 ? "urgent" : tension > 40 ? "uneasy" : "curious";

  const choicePool = [
    `Make the next beat more ${tensionWord}`,
    "Let another character interrupt",
    "Turn the clue into a moral choice",
    "Reveal what the hero is hiding",
    "Use the environment as part of the conflict",
  ];

  return {
    paragraph,
    choices: choicePool.slice(0, 3),
    guidance: guidanceText,
  };
}

export default function ChooseAdventureDemo() {
  const [genre, setGenre] = useState("fantasy");
  const [guidance, setGuidance] = useState([72]);
  const [tension, setTension] = useState([58]);
  const [story, setStory] = useState([openingLines.fantasy]);
  const [prompt, setPrompt] = useState("");
  const [draftSentence, setDraftSentence] = useState("");
  const [toolOutput, setToolOutput] = useState("Pick a helper to enrich the current scene or improve a rough sentence.");

  const promptResponse = useMemo(
    () => makePromptResponse(prompt, genre, guidance[0], tension[0]),
    [prompt, genre, guidance, tension]
  );

  const sentenceIdeas = useMemo(
    () => sentenceCoach(draftSentence, tension[0], genre),
    [draftSentence, tension, genre]
  );

  const fillGaps = useMemo(() => fillGapBank[genre], [genre]);
  const branches = useMemo(() => branchBank[genre], [genre]);

  const switchGenre = (nextGenre) => {
    setGenre(nextGenre);
    setStory([openingLines[nextGenre]]);
    setPrompt("");
    setToolOutput("Genre changed. The demo reset the opening so you can test a new story direction.");
  };

  const applyBranch = (effect) => {
    setStory((prev) => [...prev, effect]);
  };

  const applyPrompt = () => {
    setStory((prev) => [...prev, promptResponse.paragraph]);
    setToolOutput(promptResponse.guidance);
  };

  const applyHelper = (fn) => {
    const latest = story[story.length - 1] || "";
    setToolOutput(fn(latest));
  };

  const useIdea = (idea) => {
    setDraftSentence(idea);
    setToolOutput("Moved one suggestion into the sentence box so the writer can keep building from it.");
  };

  const restart = () => {
    setStory([openingLines[genre]]);
    setPrompt("");
    setDraftSentence("");
    setToolOutput("The scene has been reset. Try a new branch, prompt, or writing helper.");
  };

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8">
      <div className="mx-auto max-w-7xl space-y-6">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="grid gap-4 lg:grid-cols-[1.3fr_0.7fr]"
        >
          <Card className="rounded-3xl border-0 shadow-lg">
            <CardHeader className="pb-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <CardTitle className="text-2xl md:text-3xl">Choose-Your-Own-Adventure Story Studio</CardTitle>
                  <CardDescription className="mt-1 text-sm md:text-base">
                    An interactive writing demo where readers steer the plot, fill story gaps, and get sentence-level help while building their own path.
                  </CardDescription>
                </div>
                <div className="flex items-center gap-2">
                  <Badge className="rounded-full px-3 py-1">Interactive demo</Badge>
                  <Badge variant="secondary" className="rounded-full px-3 py-1">Prompt-guided writing</Badge>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-4">
                {[
                  ["fantasy", "Fantasy"],
                  ["mystery", "Mystery"],
                  ["scifi", "Sci‑Fi"],
                  ["school", "School Drama"],
                ].map(([key, label]) => (
                  <button
                    key={key}
                    onClick={() => switchGenre(key)}
                    className={`rounded-2xl border px-4 py-3 text-left transition ${
                      genre === key
                        ? "border-slate-900 bg-slate-900 text-white"
                        : "border-slate-200 bg-white hover:border-slate-400"
                    }`}
                  >
                    <div className="text-sm font-medium">{label}</div>
                    <div className={`mt-1 text-xs ${genre === key ? "text-slate-200" : "text-slate-500"}`}>
                      Test the same interface with a different story mood.
                    </div>
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className="rounded-3xl border-0 shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-xl">
                <Map className="h-5 w-5" /> Story controls
              </CardTitle>
              <CardDescription>Adjust how much support the interface gives the writer.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span>Guidance level</span>
                  <span className="text-slate-500">{guidance[0]}%</span>
                </div>
                <Slider value={guidance} onValueChange={setGuidance} max={100} step={1} />
                <p className="text-xs text-slate-500">Higher guidance gives more structure, pacing tips, and clearer next steps.</p>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span>Tension</span>
                  <span className="text-slate-500">{tension[0]}%</span>
                </div>
                <Slider value={tension} onValueChange={setTension} max={100} step={1} />
                <p className="text-xs text-slate-500">Use this to influence whether the suggestions feel calm, uneasy, or urgent.</p>
              </div>

              <Button variant="outline" className="w-full rounded-2xl" onClick={restart}>
                <RefreshCw className="mr-2 h-4 w-4" /> Reset current story
              </Button>
            </CardContent>
          </Card>
        </motion.div>

        <div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
          <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}>
            <Card className="rounded-3xl border-0 shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-xl">
                  <BookOpen className="h-5 w-5" /> Live story
                </CardTitle>
                <CardDescription>
                  Readers choose a branch, then refine the path with prompts and writing tools.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="rounded-3xl bg-slate-900 p-5 text-slate-50 shadow-inner">
                  <div className="mb-3 flex items-center gap-2 text-sm text-slate-300">
                    <Badge variant="secondary" className="rounded-full bg-slate-700 text-slate-100 hover:bg-slate-700">
                      {genre}
                    </Badge>
                    <span>Scene {story.length}</span>
                  </div>
                  <div className="space-y-4 text-[15px] leading-7 md:text-base">
                    {story.map((line, idx) => (
                      <motion.p
                        key={`${line}-${idx}`}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.25 }}
                        className={idx === story.length - 1 ? "text-white" : "text-slate-300"}
                      >
                        {line}
                      </motion.p>
                    ))}
                  </div>
                </div>

                <div className="grid gap-3 md:grid-cols-3">
                  {branches.map((branch) => (
                    <button
                      key={branch.label}
                      onClick={() => applyBranch(branch.effect)}
                      className="rounded-2xl border border-slate-200 bg-white p-4 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-slate-400"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <div className="font-medium text-slate-900">{branch.label}</div>
                          <div className="mt-1 text-sm text-slate-500">Branch the story with a ready-made scene beat.</div>
                        </div>
                        <ArrowRight className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                      </div>
                    </button>
                  ))}
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="space-y-6">
            <Card className="rounded-3xl border-0 shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-xl">
                  <Wand2 className="h-5 w-5" /> Prompt the next direction
                </CardTitle>
                <CardDescription>
                  Type how you want the story to go, and the interface turns it into a guided next beat.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Textarea
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="Example: make the villain seem trustworthy, bring the story into a hidden tunnel, or add a moral choice"
                  className="min-h-[110px] rounded-2xl"
                />
                <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-4">
                  <div className="text-sm font-medium text-slate-900">Suggested next beat</div>
                  <p className="mt-2 text-sm leading-6 text-slate-600">{promptResponse.paragraph}</p>
                  <p className="mt-3 text-xs text-slate-500">{promptResponse.guidance}</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {promptResponse.choices.map((choice) => (
                    <Badge key={choice} variant="secondary" className="rounded-full px-3 py-1">
                      {choice}
                    </Badge>
                  ))}
                </div>
                <Button className="w-full rounded-2xl" onClick={applyPrompt}>
                  Add this to the story
                </Button>
              </CardContent>
            </Card>

            <Card className="rounded-3xl border-0 shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-xl">
                  <Lightbulb className="h-5 w-5" /> Fill the gaps
                </CardTitle>
                <CardDescription>
                  Prompt cards help users who know the vibe they want but not the exact sentence yet.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid gap-3">
                  {fillGaps.map((idea) => (
                    <button
                      key={idea}
                      onClick={() => setPrompt(idea)}
                      className="rounded-2xl border border-slate-200 p-3 text-left text-sm transition hover:border-slate-400 hover:bg-slate-50"
                    >
                      {idea}
                    </button>
                  ))}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        <div className="grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
          <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
            <Card className="h-full rounded-3xl border-0 shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-xl">
                  <PenSquare className="h-5 w-5" /> Sentence helper
                </CardTitle>
                <CardDescription>
                  Drop in a rough sentence and get stronger phrasing, scene texture, and idea prompts.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Input
                  value={draftSentence}
                  onChange={(e) => setDraftSentence(e.target.value)}
                  placeholder="Type a rough sentence, like: She opened the door and was scared."
                  className="rounded-2xl"
                />

                <div className="space-y-2">
                  {sentenceIdeas.map((idea, idx) => (
                    <button
                      key={`${idea}-${idx}`}
                      onClick={() => useIdea(idea)}
                      className="w-full rounded-2xl border border-slate-200 bg-white p-3 text-left text-sm leading-6 transition hover:border-slate-400 hover:bg-slate-50"
                    >
                      {idea}
                    </button>
                  ))}
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
            <Card className="h-full rounded-3xl border-0 shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-xl">
                  <Sparkles className="h-5 w-5" /> Writing tools panel
                </CardTitle>
                <CardDescription>
                  One-click supports for users who need help extending a scene, not just generating a whole story.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-3 md:grid-cols-2">
                  {helperActions.map((action) => {
                    const Icon = action.icon;
                    return (
                      <Button
                        key={action.key}
                        variant="outline"
                        onClick={() => applyHelper(action.apply)}
                        className="h-auto justify-start rounded-2xl px-4 py-4 text-left"
                      >
                        <div className="flex items-start gap-3">
                          <Icon className="mt-0.5 h-4 w-4 shrink-0" />
                          <div>
                            <div className="font-medium">{action.label}</div>
                            <div className="mt-1 text-xs text-slate-500">Apply support to the current scene instantly.</div>
                          </div>
                        </div>
                      </Button>
                    );
                  })}
                </div>

                <div className="rounded-3xl border border-slate-200 bg-slate-50 p-4">
                  <div className="mb-2 text-sm font-medium text-slate-900">Tool output</div>
                  <p className="whitespace-pre-line text-sm leading-6 text-slate-600">{toolOutput}</p>
                </div>

                <div className="rounded-3xl bg-gradient-to-br from-slate-900 to-slate-700 p-5 text-white">
                  <div className="text-sm font-medium">Why this interface works</div>
                  <ul className="mt-3 space-y-2 text-sm text-slate-200">
                    <li>• Users can shape the plot without needing perfect wording first.</li>
                    <li>• Guidance reduces blank-page pressure with prompts and structure.</li>
                    <li>• Fill-in-the-gap cards turn vague ideas into concrete story beats.</li>
                    <li>• Sentence-level help supports writing growth instead of replacing it.</li>
                  </ul>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
