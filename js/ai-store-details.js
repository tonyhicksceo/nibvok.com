/* NIBVOK AI Store — per-sku merchandising copy (PRODUCT_DETAILS).
 *
 * EXTRACTED from pages/ai-store.html (2026-09-29) so the store grid and the
 * per-product landing page (pages/product.html) read the SAME copy from ONE
 * place. Duplicating this ~2100-line block into the landing page would have let
 * the two surfaces drift; the store keeps working exactly as before because the
 * identifier and shape are unchanged, only relocated.
 *
 * The store loads this with <script src="../js/ai-store-details.js"></script>
 * BEFORE its inline script, so `PRODUCT_DETAILS` is a global by the time the
 * inline script reads it (it already guards with `typeof PRODUCT_DETAILS !== "undefined"`).
 *
 * Every field is OPTIONAL. Keys are catalog skus; 89 of 89 are present.
 *   lede      string   — one or two sentences: what this does FOR the buyer
 *   forWho    string   — who this is for ("you if you ...")
 *   benefits  string[] — what it does for you (3-5, plain language)
 *   includes  string[] — what you actually get
 *   steps     string[] — how to use it
 *   video     string   — path/URL to the short explainer video
 */
const PRODUCT_DETAILS = {
 "caption-vault": {
  "lede": "200 captions written in four tones and sorted by topic. Pick one, fill in your details, and post.",
  "forWho": "You if you post photos or product shots and stall when the caption box opens.",
  "benefits": [
   "Choose from bold, friendly, expert or funny",
   "Find captions by topic instead of scrolling blindly",
   "Fill the blank spots instead of starting from nothing",
   "Copy a line into any app or scheduler"
  ],
  "includes": [
   "All 200 captions in one PDF",
   "The same captions in a sortable CSV",
   "A JSON and text version of the set",
   "A guide to when each tone fits best",
   "A topic index for quick lookup",
   "A worksheet for your placeholder spots"
  ],
  "steps": [
   "Open the topic index and find your post type",
   "Pick a tone that fits the photo",
   "Swap the placeholders for your own details",
   "Copy the line into your app or scheduler"
  ]
 },
 "carousel-copy-kit": {
  "lede": "60 carousel outlines with the copy already written, slide by slide, from cover line to closing ask.",
  "forWho": "You if you want to post carousels but dread writing every slide yourself.",
  "benefits": [
   "Start from a full outline instead of a blank deck",
   "See what each slide is for before you design",
   "Reuse one structure for your own topic",
   "Edit the text in Canva, Slides or a doc"
  ],
  "includes": [
   "60 carousel outlines written slide by slide",
   "Copy for cover lines, body slides and the close",
   "A CSV of all the slide copy for editing",
   "A JSON version of the same set",
   "A how-to-use guide for building the slides"
  ],
  "steps": [
   "Open the CSV and skim the outlines",
   "Pick one that matches your topic",
   "Replace the subject matter with your own",
   "Paste the slides into your design tool"
  ]
 },
 "comment-bait-bank": {
  "lede": "200 prompts written to be easy to answer, grouped by the kind of post you make.",
  "forWho": "You if your posts get seen but almost nobody leaves a comment.",
  "benefits": [
   "Give people something specific to answer",
   "Match the prompt to reels, photos or text posts",
   "Keep prompts short enough to read on screen",
   "Use lines that fit almost any topic"
  ],
  "includes": [
   "200 comment prompts in one file",
   "A JSON version for filtering by format",
   "Prompts grouped by the post format",
   "Reply follow-up lines for the first comments",
   "Notes on where to place each prompt"
  ],
  "steps": [
   "Pick the format of your next post",
   "Choose a prompt from that group",
   "Drop it into your caption or on-screen text",
   "Reply to the first comments it brings"
  ]
 },
 "cta-swipe-file": {
  "lede": "150 calls to action grouped by what you want people to do, each in a soft and a direct version.",
  "forWho": "You if your posts end with \"link in bio\" and not much else.",
  "benefits": [
   "End your posts with a clear next step",
   "Pick a soft or direct version to fit the post",
   "Find lines by goal instead of searching",
   "Fit your own offer or link into the blanks"
  ],
  "includes": [
   "150 calls to action in one file",
   "Lines grouped by follow, save, comment, click, buy",
   "A soft and a direct version of each line",
   "A CSV with goal and tone columns",
   "A JSON file grouped by goal",
   "A blank template for writing your own"
  ],
  "steps": [
   "Decide what you want viewers to do next",
   "Open the group for that goal",
   "Pick soft or direct wording",
   "Add your link or offer and post"
  ]
 },
 "email-subject-vault": {
  "lede": "250 subject lines sorted by intent, each paired with preview text so the two read as one thought.",
  "forWho": "You if you email a list and write the subject line last, in a hurry.",
  "benefits": [
   "Pick a line by the job it does",
   "See the subject and preview text together",
   "Swap in names, dates and offer details",
   "Write a subject line in seconds"
  ],
  "includes": [
   "250 subject lines grouped by intent",
   "Matching preview text for every line",
   "A plain text file for quick copying",
   "A JSON version of the full set",
   "Notes on length and the mobile cutoff"
  ],
  "steps": [
   "Choose the intent that fits your email",
   "Pick a subject and its preview text",
   "Fill the placeholders with your own details",
   "Paste both into your email tool"
  ]
 },
 "headline-lab": {
  "lede": "300 headlines filed by format, so you can see the shape of a line before you write your own.",
  "forWho": "You if you need a working title before you can start writing anything.",
  "benefits": [
   "Draft two or three titles and choose between them",
   "See the same idea written several ways",
   "Find lines sized for video, articles or posts",
   "Learn the shape instead of copying the line"
  ],
  "includes": [
   "300 headlines across six formats",
   "A format label on every line",
   "A JSON file of the full set",
   "The same lines in a read-through file",
   "A blank template to add your own"
  ],
  "steps": [
   "Skim the six format groups",
   "Pick the format that suits your piece",
   "Swap the subject for your own topic",
   "Keep two drafts and pick the better one"
  ]
 },
 "longform-script-system": {
  "lede": "A repeatable way to script 8 to 15 minute videos, with eight structures and a trim pass for long drafts.",
  "forWho": "You if you make longer YouTube videos and want one process to follow each time.",
  "benefits": [
   "Follow the same process for every video",
   "See how many words each section needs",
   "Check your claims before you record",
   "Cut an overlong draft back into shape"
  ],
  "includes": [
   "A written guide to the script system",
   "8 structures for 8 to 15 minute videos",
   "Section blocks with word count targets",
   "A research and claim-check sheet",
   "A trim pass for cutting long drafts",
   "Setup notes for a Notion workspace"
  ],
  "steps": [
   "Fill the research sheet with your sources",
   "Pick a structure from the index",
   "Write each section to its word budget",
   "Run the trim pass before recording"
  ]
 },
 "script-template-library": {
  "lede": "40 script structures broken into ordered beats, covering talking-head, list, story, tutorial, reaction and case study videos.",
  "forWho": "You if you know your topic well but freeze when it is time to structure a script.",
  "benefits": [
   "Start from ordered beats instead of a blank page",
   "See the opener, middle and close listed apart",
   "Pick a structure that fits your video length",
   "Adapt the wording to any topic"
  ],
  "includes": [
   "40 script structures in a sortable file",
   "A JSON version of the same set",
   "Beats listed in order for every structure",
   "The length band noted for each structure",
   "B-roll and on-screen text noted per structure"
  ],
  "steps": [
   "Open the file and filter by format",
   "Read the beats for one structure",
   "Paste the beats into your doc",
   "Fill each beat with your own words"
  ]
 },
 "story-sequence-pack": {
  "lede": "50 story frameworks that lay out each slide in order, from setup through the turn to the payoff.",
  "forWho": "You if you use Stories to warm up your audience and keep running out of sequence ideas.",
  "benefits": [
   "Run a full sequence without planning it live",
   "See which slide does which job",
   "Know where a poll or link sticker fits",
   "Adapt any framework to your own topic"
  ],
  "includes": [
   "50 story sequences with the slide flow spelled out",
   "A CSV of all 50 for sorting",
   "A JSON version of the same set",
   "Setup, turn and payoff labelled in each one",
   "Sticker slots noted, like poll or question"
  ],
  "steps": [
   "Pick a framework that fits your goal",
   "Read the slide-by-slide notes",
   "Fill each slide with your own content",
   "Post the whole sequence in one sitting"
  ]
 },
 "viral-hook-pack": {
  "lede": "600 opening lines sorted by niche and by framework, so the first few seconds never start from a blank page.",
  "forWho": "You if you write opening lines for short videos every single day.",
  "benefits": [
   "Find a line by niche or by style",
   "Adapt a hook with a few small changes",
   "Pick a style that fits your format",
   "Sort and search the whole set"
  ],
  "includes": [
   "All 600 hooks in a PDF",
   "The same hooks in a sortable CSV",
   "A JSON file of the full set",
   "A guide to the 12 hook frameworks",
   "A worksheet for rewriting a hook",
   "A chart matching formats to frameworks"
  ],
  "steps": [
   "Open the CSV and filter by niche",
   "Pick a hook that fits your topic",
   "Rewrite it using the worksheet if needed",
   "Copy it into your video or caption"
  ]
 },
 "channel-audit-toolkit": {
  "lede": "A 40-point scorecard for one channel, plus a ranked list of what to fix first.",
  "forWho": "You if you are reviewing a channel before a push and want a fixed order to work in.",
  "benefits": [
   "Check profile, content, retention and CTAs",
   "Score each point pass or fail",
   "See which fixes matter most first",
   "Run it on your channel or a client's"
  ],
  "includes": [
   "40 checks in one scorecard file",
   "A pass or fail test for each point",
   "A scoring file that ranks the fixes",
   "A JSON version of the scorecard",
   "An answer sheet for recording results"
  ],
  "steps": [
   "Open the scorecard and read each test",
   "Mark pass or fail as you check",
   "Let the sheet rank the failures",
   "Work down the fix list in order"
  ]
 },
 "cross-post-matrix": {
  "lede": "A grid that takes one idea and maps it across six platforms, with notes on how each version differs.",
  "forWho": "You if you publish the same idea in several places and want the right version for each one.",
  "benefits": [
   "Plan one idea across video, image, text and email",
   "See the length and opener each platform wants",
   "Work from a filled example row",
   "Plan a week of posts in the blank rows"
  ],
  "includes": [
   "A grid mapping one idea across six platforms",
   "Notes per platform on format and length",
   "Reference cards for each platform",
   "A checklist for adapting each build",
   "A worked example row to follow"
  ],
  "steps": [
   "Write your core idea in the top row",
   "Read the platform cards for each format",
   "Fill one column for each platform",
   "Run the checklist before you publish"
  ]
 },
 "engagement-playbook": {
  "lede": "Reply banks and DM flows you can copy, with a tracker for the follow-ups you owe people.",
  "forWho": "You if your comments and DMs have grown past what you can answer off the top of your head.",
  "benefits": [
   "Answer common comments faster",
   "Follow one flow for each kind of DM",
   "Keep your replies sounding like you",
   "See every open follow-up in one place"
  ],
  "includes": [
   "Reply banks for comments and questions",
   "DM flows for collabs, leads and support",
   "A follow-up tracker sheet",
   "Tone notes for keeping replies consistent",
   "A JSON version of the reply banks"
  ],
  "steps": [
   "Open the reply bank for your situation",
   "Copy the line and fill the placeholders",
   "Log the follow-up in the tracker",
   "Check the tracker before you close the app"
  ]
 },
 "follower-growth-30": {
  "lede": "A four-week posting plan with a theme, format and prompt for each day, plus a log to record what happened.",
  "forWho": "You if you want a defined month of posting instead of deciding it fresh each morning.",
  "benefits": [
   "Start each day knowing what to post",
   "Batch a week of posts ahead of time",
   "Mark off the days so your habit shows",
   "Review week four against what you kept"
  ],
  "includes": [
   "30 day slots with theme, format and prompt",
   "A CSV of the full 30-day plan",
   "Weekly batch sheets for working ahead",
   "A habit log to mark the days you posted",
   "A review log for what you kept or dropped"
  ],
  "steps": [
   "Read the plan and note your themes",
   "Batch the first week in one sitting",
   "Post each day and tick the habit log",
   "Run the review pass at the end"
  ]
 },
 "hashtag-sets": {
  "lede": "Ready-made tag sets in sizes of 5, 10 and 20, grouped by niche so you can match the set to the post.",
  "forWho": "You if you want a starting point for tags instead of assembling them each time.",
  "benefits": [
   "Pick a set that matches your post",
   "Get broad, mid-size and specific tags",
   "Copy a set straight into any app",
   "Vary your tags using the rotation sheet"
  ],
  "includes": [
   "Tag bundles in sets of 5, 10 and 20",
   "Sets grouped by niche, with an index",
   "A plain text file for quick copying",
   "A CSV and JSON version of the sets",
   "A rotation sheet to vary your tags"
  ],
  "steps": [
   "Find your niche in the index",
   "Pick the 5, 10 or 20 tag set",
   "Copy the tags into your post",
   "Rotate to another set next time"
  ]
 },
 "niche-trend-signals": {
  "lede": "Templates for recording how a niche is behaving, using a rising, steady or saturated scale.",
  "forWho": "You if you are choosing which niche to put effort into next and want your notes in one place.",
  "benefits": [
   "Write down what you see in a fixed format",
   "Use one scale instead of vague impressions",
   "Track the same niche across several weeks",
   "Compare your own notes to worked examples"
  ],
  "includes": [
   "A report template to fill in per niche",
   "A scale sheet defining rising, steady and saturated",
   "A tracking log for noting change over weeks",
   "Worked example reports to compare against",
   "A JSON file of the signal framework"
  ],
  "steps": [
   "Read the scale definitions first",
   "Fill one report for each niche you follow",
   "Log your notes every week",
   "Compare the readings before you commit"
  ]
 },
 "posting-time-engine": {
  "lede": "Matrix worksheets for mapping your own posting slots by platform and weekday.",
  "forWho": "You if you post whenever you remember and want a schedule you can actually test.",
  "benefits": [
   "Map your week by platform and day",
   "Log your real timings instead of guessing",
   "Test one slot against another over weeks",
   "Keep your spacing and batching notes handy"
  ],
  "includes": [
   "Slot matrices by platform and weekday",
   "A CSV and JSON version of the matrix grid",
   "A fill-in method for logging your own timings",
   "A rotation sheet to test one slot against another",
   "A rubric for choosing between slots",
   "Worked examples and planning notes"
  ],
  "steps": [
   "Read the fill-in method",
   "Log the times you actually posted",
   "Run a rotation test for a few weeks",
   "Keep the slots that worked better"
  ]
 },
 "retention-analytics-pack": {
  "lede": "Templates for noting where viewers drop off and what was on screen at that moment.",
  "forWho": "You if you want to find your recurring drop-off point instead of guessing at it.",
  "benefits": [
   "Tie each drop to the moment on screen",
   "Compare the same pattern across videos",
   "Keep your notes in one place for edits",
   "Fill it in from exported analytics data"
  ],
  "includes": [
   "A per-video log for drop-off times and beats",
   "A curve-shape reference with common patterns",
   "A comparison sheet across several videos",
   "A video index to track which log is which",
   "A notation guide for filling in the log"
  ],
  "steps": [
   "Open the video index and add a new video",
   "Log the drop-off times and the beat playing",
   "Note your edit or pacing idea",
   "Compare the log against earlier videos"
  ]
 },
 "viral-teardown-library": {
  "lede": "50 worksheets that split a post into hook, structure, pacing, visuals and call to action.",
  "forWho": "You if you want to learn from strong posts by taking them apart on purpose.",
  "benefits": [
   "Break a post down the same way each time",
   "Ask why each part was chosen",
   "Run it on other people's posts or your own",
   "Collect the repeats in one pattern log"
  ],
  "includes": [
   "50 teardown worksheets, one per post",
   "Fields for hook, structure, pacing, visuals and CTA",
   "A CSV of all 50 worksheets",
   "A JSON version of the same set",
   "A worksheet file you can edit and reuse",
   "A log for collecting repeats across teardowns"
  ],
  "steps": [
   "Pick a post that did well",
   "Fill one worksheet in the file",
   "Answer the prompts about each part",
   "Note any repeat you see in the log"
  ]
 },
 "ai-agent-playbooks": {
  "lede": "Twelve written playbooks for the admin jobs that eat your week. Each one tells you the trigger, the steps and what to check when a run fails.",
  "forWho": "You if you run a content channel and want to hand the repeating admin jobs to an AI tool.",
  "benefits": [
   "Follow each playbook by hand before you automate anything",
   "See which tools a job needs before you start it",
   "Know what to check when a run goes wrong",
   "Keep one log of every automation you run"
  ],
  "includes": [
   "Twelve playbooks, written out and also as data",
   "A sheet listing the tools each job assumes",
   "A run log you fill in each time a job fires",
   "A README that explains how to read the set",
   "A manifest listing every item in the pack"
  ],
  "steps": [
   "Read a playbook and run it by hand once",
   "Check the tool sheet for what you need",
   "Log the run in the sheet",
   "Move it into your automation tool last"
  ]
 },
 "ai-avatar-ugc-kit": {
  "lede": "Scripts, hooks and shot lists for making faceless product videos with an AI avatar. Built so you never appear on camera.",
  "forWho": "You if you make product videos with an AI avatar and want a script to follow.",
  "benefits": [
   "Start each video from a script instead of a blank page",
   "Pick a hook that suits one speaking avatar",
   "Keep your product wording factual with a claims list",
   "Reuse the same caption blocks across platforms",
   "See how each clip type gets packed for a platform"
  ],
  "includes": [
   "Ad scripts as a spreadsheet, a document and data",
   "A sheet of hook formats for one speaking avatar",
   "A prompt library for your avatar and video tools",
   "Caption and overlay copy blocks to drop in",
   "A sheet mapping each clip type to a platform",
   "A note on avatar disclosure and platform review"
  ],
  "steps": [
   "Paste a prompt to set up your avatar",
   "Pick a hook and fill in the script",
   "Generate or film the avatar scenes",
   "Add captions, then read the disclosure note"
  ]
 },
 "ai-brand-voice-trainer": {
  "lede": "Turn writing you already have into a short voice profile. Paste it into any AI writing session and get drafts closer to your own voice.",
  "forWho": "You if you write with an AI tool and the drafts come back sounding like everyone else.",
  "benefits": [
   "Pull the traits of your voice from your own writing",
   "Carry one short profile into any writing session",
   "Keep a list of words you never want to see",
   "Edit drafts back to your voice with a checklist"
  ],
  "includes": [
   "A workbook that walks you through the process",
   "A worksheet for marking up your own samples",
   "A blank profile template and a filled example",
   "A do-not-say list of words and habits",
   "A review checklist, as a document and as data",
   "Before-and-after examples of voice edits"
  ],
  "steps": [
   "Gather a few pieces of your own writing",
   "Mark the traits using the worksheet",
   "Fill the template into a short profile",
   "Paste it into your next AI session"
  ]
 },
 "ai-prompt-pack": {
  "lede": "250 ready-to-paste prompts for the jobs that slow a week down: hooks, scripts, titles, thumbnails and reworking old posts.",
  "forWho": "You if you already use a chat model and want a starting point for every post.",
  "benefits": [
   "Stop writing the same prompt from scratch each time",
   "Find the right prompt by task in a few seconds",
   "Swap the marked slots for your niche and format",
   "Get a steady starting point for every post"
  ],
  "includes": [
   "All 250 prompts written out in plain text",
   "A prompt index sorted by task",
   "A blank prompt template you can reuse",
   "The same prompts in a file other tools can read"
  ],
  "steps": [
   "Open the index and pick your task",
   "Copy a prompt into your chat model",
   "Swap the slots for your niche and format",
   "Save the versions that work for you"
  ]
 },
 "ai-repurpose-engine": {
  "lede": "One long piece of content becomes twelve shorter ones. Each change has its own prompt and a spec for the platform it lands on.",
  "forWho": "You if you publish one long piece a week and want it to work on several platforms.",
  "benefits": [
   "Make twelve shorter pieces from one long one",
   "Follow a ready prompt for each kind of change",
   "Know the length and shape each platform wants",
   "Track which source piece produced which output"
  ],
  "includes": [
   "Twelve set changes, each with a prompt to paste",
   "Format specs for each place you post",
   "A guide on which pieces to make first",
   "A tracker linking each source piece to its outputs"
  ],
  "steps": [
   "Pick your longest recent piece",
   "Run the prompts one at a time",
   "Check each output against the format spec",
   "Log what you made in the tracker"
  ]
 },
 "ai-research-copilot": {
  "lede": "A four-stage research process for choosing a niche. Each stage has a prompt, a place to record findings and a rule for carrying on.",
  "forWho": "You if you are picking a niche or testing a new angle before you spend time publishing.",
  "benefits": [
   "Move through four clear research stages in order",
   "See the questions your audience already asks",
   "Log the content that already exists in your space",
   "Decide with a written rule, not a gut feeling",
   "Check how good a source is before you trust it"
  ],
  "includes": [
   "Stage prompts as a document and as data",
   "A research brief you fill in as you go",
   "A sheet to catalogue content already out there",
   "A worksheet turning findings into content angles",
   "A rubric for judging how good a source is",
   "A written guide to the whole process"
  ],
  "steps": [
   "Fill the brief with your starting idea",
   "Run the stage prompts in order",
   "Record what you find in the sheets",
   "Use the rubric to decide what to publish"
  ]
 },
 "ai-thumbnail-prompts": {
  "lede": "120 written image prompts for covers, thumbnails and title cards. Each one names the framing, lighting and background.",
  "forWho": "You if you make your own thumbnails and want a steady look without a designer.",
  "benefits": [
   "Start from a written prompt instead of a blank box",
   "Pick a composition that suits your topic",
   "Get prompts shaped for wide cover crops",
   "Name and keep track of every version you make"
  ],
  "includes": [
   "All 120 prompts written out in plain text",
   "The same 120 prompts in a sheet and as data",
   "A checklist for adding text over a thumbnail",
   "A naming sheet to keep your versions apart"
  ],
  "steps": [
   "Pick the composition type that fits your topic",
   "Paste the prompt into your image tool",
   "Add your title and check the overlay list",
   "Name each version so you can find it again"
  ]
 },
 "ai-video-workflow": {
  "lede": "A step order for making a short video with AI tools, from idea to upload. Each stage says what goes in and what done looks like.",
  "forWho": "You if you make short videos with AI tools and want the same steps every time.",
  "benefits": [
   "Follow one path from idea to finished upload",
   "Know what a good output looks like at each stage",
   "Track clips and takes on one shot list",
   "Avoid the export-time rebuild with a publish list"
  ],
  "includes": [
   "A stage list showing the order of the work",
   "Stage prompts in a file you can read",
   "A shot list sheet for clips and takes",
   "A publish checklist covering titles and covers",
   "Notes on the stages where runs usually stall"
  ],
  "steps": [
   "Write the idea and script first",
   "Record the voice, then gather the visuals",
   "Track every clip on the shot list",
   "Work the publish checklist before you upload"
  ]
 },
 "ai-voiceover-kit": {
  "lede": "Script formats and voice settings for clean AI narration. Comes with 20 narration scripts already shaped for a voice tool.",
  "forWho": "You if you add narration to videos or slideshows with an AI voice tool.",
  "benefits": [
   "Write scripts that avoid odd readings from the voice",
   "Use punctuation to control where the voice pauses",
   "Keep your own settings in one log",
   "Check how to say numbers and hard words"
  ],
  "includes": [
   "20 narration scripts as text and as a sheet",
   "A settings reference for common AI voice tools",
   "A log sheet for the settings you try",
   "A pronunciation cheat sheet for tricky words"
  ],
  "steps": [
   "Format your script with the punctuation rules",
   "Check the settings sheet for your tool",
   "Render the voice and note what you used",
   "Fix odd readings using the pronunciation list"
  ]
 },
 "creator-launch-kit": {
  "lede": "Everything you need to open a new channel: setup lists, profile wording, a 30-day plan and a posting routine you can keep.",
  "forWho": "You if you are opening a creator channel from an empty account.",
  "benefits": [
   "Set up each platform with a written checklist",
   "Fill your profile and bio from templates",
   "Know what to post for your first 30 days",
   "Make several posts in one sitting",
   "Log what you published in one tracker"
  ],
  "includes": [
   "Setup checklists for each platform",
   "Profile and bio templates you fill in",
   "A 30-day starter plan as a sheet",
   "A launch week checklist, day by day",
   "A worksheet for making posts in batches",
   "A tracker for what you published"
  ],
  "steps": [
   "Work the setup checklist for your platform",
   "Fill your profile from the templates",
   "Block a day to batch your first posts",
   "Log each post in the tracker"
  ]
 },
 "digital-product-launch": {
  "lede": "A plan for taking a digital product from idea to a live checkout. Written for one person working without a team.",
  "forWho": "You if you are launching a digital product on your own, without an agency.",
  "benefits": [
   "Define the offer before you build anything",
   "Set a price using a written worksheet",
   "Write your sales page from ready frames",
   "Check everything before launch day",
   "Review the launch to plan the next one"
  ],
  "includes": [
   "An offer definition sheet",
   "A pricing worksheet",
   "Sales page copy frames",
   "A launch week schedule",
   "A pre-launch checklist",
   "A post-launch review sheet"
  ],
  "steps": [
   "Read the launch plan from top to bottom",
   "Fill in the offer and pricing sheets",
   "Write the sales page from the frames",
   "Run the pre-launch checklist before you open"
  ]
 },
 "faceless-media-pack": {
  "lede": "A full launch set for faceless channels on five platforms. Blueprints, a 30-day calendar, scripts, hooks and captions.",
  "forWho": "You if you are starting faceless channels on more than one platform.",
  "benefits": [
   "See the format and posting rhythm for five platforms",
   "Follow a 30-day calendar with a topic per day",
   "Write faster from ready script templates",
   "Reuse hooks and captions across your platforms",
   "Check the launch list before you publish"
  ],
  "includes": [
   "Five channel blueprints, one per platform",
   "A 30-day calendar with one topic per day",
   "Script templates shaped as hook, points and close",
   "A file of 20 opening hooks to adapt",
   "Caption and hashtag sets for each platform",
   "A file naming five ways to earn from channels"
  ],
  "steps": [
   "Pick the platforms you will run",
   "Fill the calendar with 30 days of topics",
   "Write from the script templates and hooks",
   "Work the launch checklist before posting"
  ]
 },
 "faceless-youtube-kit": {
  "lede": "A setup kit for a YouTube channel you never appear on. The first ten videos are planned out for you.",
  "forWho": "You if you are building a YouTube channel without being on camera.",
  "benefits": [
   "Set up your channel with a written guide",
   "Write long videos and Shorts from templates",
   "Plan ten videos before you record anything",
   "Keep a posting rhythm on a schedule"
  ],
  "includes": [
   "A channel setup guide",
   "Script templates for long videos and Shorts",
   "Title frameworks and thumbnail frameworks",
   "A plan for your first ten videos",
   "A publishing checklist",
   "A publishing schedule sheet"
  ],
  "steps": [
   "Work through the channel setup guide",
   "Pick your first ten video topics",
   "Write each one from the script templates",
   "Use the checklist before each upload"
  ]
 },
 "instagram-reels-launch": {
  "lede": "A launch kit for an Instagram account built on Reels. Formats, hooks, captions and a 30-day plan to post from.",
  "forWho": "You if you are starting or rebuilding an Instagram account around Reels.",
  "benefits": [
   "See the Reels formats that suit your topic",
   "Write captions faster from templates",
   "Mix Reels, carousels and Stories in one plan",
   "Track saves and shares in one sheet"
  ],
  "includes": [
   "A breakdown of the main Reels formats",
   "Caption templates you fill in",
   "A file of hooks and one of carousel layouts",
   "A 30-day posting plan as a sheet",
   "A written launch plan for the account",
   "A tracking sheet for saves and shares"
  ],
  "steps": [
   "Pick two formats to start with",
   "Fill the posting plan for 30 days",
   "Write each post from the hook and caption files",
   "Log saves and shares after each post"
  ]
 },
 "newsletter-launch-kit": {
  "lede": "A launch kit for starting a newsletter. Five issue formats, a welcome sequence and a first month calendar.",
  "forWho": "You if you are starting a newsletter and want one repeatable issue shape.",
  "benefits": [
   "Settle the name and angle up front",
   "Write every issue from one of five formats",
   "Send a welcome sequence to new readers",
   "Write subject lines from ready frameworks",
   "Work a sign-up page checklist"
  ],
  "includes": [
   "Five issue formats with fill-in templates",
   "A welcome email sequence",
   "Subject line frameworks",
   "A sign-up page checklist",
   "A first-month publishing calendar",
   "A written launch plan for the newsletter"
  ],
  "steps": [
   "Read the launch plan and pick your angle",
   "Choose an issue format and fill it in",
   "Set up the welcome sequence",
   "Follow the calendar for the first month"
  ]
 },
 "podcast-launch-kit": {
  "lede": "Ten podcast episodes outlined before you record a single one. Plus setup, recording and release guides.",
  "forWho": "You if you are launching a podcast and want the first ten episodes planned first.",
  "benefits": [
   "Plan ten episodes with talking points and questions",
   "Set up the show with a written guide",
   "Record and edit from checklists",
   "Keep to a release schedule"
  ],
  "includes": [
   "Ten episode outlines as a document and as data",
   "A question list for each episode",
   "Intro and outro script templates",
   "Recording and editing checklists",
   "A show setup guide with description and cover brief",
   "A release schedule sheet"
  ],
  "steps": [
   "Read the show setup guide first",
   "Pick and order your first ten episodes",
   "Write each one from its outline and questions",
   "Follow the checklists when you record"
  ]
 },
 "tiktok-shop-launch": {
  "lede": "A launch set for selling through TikTok Shop. Product research, shop setup and the video formats that suit product clips.",
  "forWho": "You if you are opening a TikTok Shop storefront or selling as an affiliate.",
  "benefits": [
   "Shortlist products with a research sheet",
   "Set up your shop from a checklist",
   "Film demos, reviews and problem clips from scripts",
   "Write captions and hooks from templates",
   "See which video formats you keep repeating"
  ],
  "includes": [
   "A product research sheet and shortlist",
   "A shop setup checklist",
   "Video format scripts for product clips",
   "Caption and hook templates",
   "A posting plan sheet",
   "A performance log, plus notes on reading it"
  ],
  "steps": [
   "Shortlist products on the research sheet",
   "Work the shop setup checklist",
   "Post from the plan using the format scripts",
   "Log each post and check the formats that worked"
  ]
 },
 "affiliate-launch-system": {
  "lede": "Templates and checklists for running a partner or affiliate promotion, so you are not writing every email from scratch.",
  "forWho": "You if you are organising partners or affiliates to help promote a launch.",
  "benefits": [
   "Give every partner the same clear brief and dates",
   "Hand partners ready-made posts and email blurbs",
   "See who has published and who has not",
   "Know the rules for disclosing paid partnerships",
   "Keep outreach and reminders on a dated timeline"
  ],
  "includes": [
   "A partner brief template you fill in with your offer details",
   "A swipe copy file with short posts and email blurbs",
   "A checklist of what partners need before they publish",
   "A launch timeline spreadsheet with slots for outreach",
   "A tracking sheet for partners, links and status",
   "A note on disclosure rules to share with partners"
  ],
  "steps": [
   "Fill in the partner brief with your offer details",
   "Send partners the brief and the swipe copy",
   "Book outreach and reminder dates on the timeline",
   "Tick off each partner as they publish"
  ]
 },
 "checkout-conversion-kit": {
  "lede": "Copy blocks and checklists for the last step of a sale, where buyers often stop.",
  "forWho": "You if your traffic reaches the cart but does not always finish the order.",
  "benefits": [
   "Rewrite your cart and checkout words with ready blocks",
   "Offer a small add-on right before payment",
   "Find the spots where buyers drop off",
   "Record each change you test and what happened"
  ],
  "includes": [
   "Cart and checkout copy blocks you can adapt",
   "Order bump templates with notes on where to place them",
   "An audit checklist of common sticking points",
   "A sheet for logging each test and its result",
   "Layout notes on buttons, forms and messages"
  ],
  "steps": [
   "Run the audit checklist over your current checkout",
   "Fix the sticking points it turns up",
   "Paste in the copy blocks and add an order bump",
   "Log each change and the outcome in the sheet"
  ]
 },
 "digital-store-setup": {
  "lede": "A step-by-step guide to opening a store that sells downloads.",
  "forWho": "You if you are opening your first storefront for digital downloads.",
  "benefits": [
   "Compare platforms on the things that matter",
   "Follow one checklist from account setup to first sale",
   "Build product pages section by section",
   "Set up file delivery and order receipts",
   "Test a real order before you tell anyone"
  ],
  "includes": [
   "A written guide to building the store",
   "A platform comparison sheet you can fill in",
   "A product page outline with each section listed",
   "Notes on setting up delivery and receipts",
   "A setup checklist covering account to first product",
   "A pre-launch checklist including a test order"
  ],
  "steps": [
   "Compare platforms and pick one",
   "Work down the setup checklist",
   "Write your first product page from the outline",
   "Run the test order before launch"
  ]
 },
 "funnel-blueprint": {
  "lede": "Four maps for the paths creators build most, with the pages and emails for each one.",
  "forWho": "You if you sell your own digital products and want a clear plan before you build.",
  "benefits": [
   "See the whole path from free offer to sale",
   "Get a page-by-page sheet for each stage",
   "Know what each email should say and when",
   "Build in the right order so nothing is half-finished"
  ],
  "includes": [
   "Four maps covering lead magnet, launch, evergreen and upsell",
   "Page build sheets listing every section and button",
   "Email sequence outlines with timing and goal per email",
   "Opt-in and sales page copy blocks you can adapt",
   "A launch checklist to follow while building"
  ],
  "steps": [
   "Pick the map that fits what you are launching",
   "Follow the build sheet to make each page",
   "Load the email outlines into your mailing tool",
   "Work the launch checklist before going live"
  ]
 },
 "media-kit-builder": {
  "lede": "Twenty media kit layouts planned block by block, so you have something to send to sponsors without starting from a blank page.",
  "forWho": "You if you need a finished-looking kit to send with sponsor and collaboration enquiries.",
  "benefits": [
   "Start from twenty layouts instead of a blank page",
   "Fill in pre-built blocks for audience and past work",
   "Follow copy prompts to draft each section fast",
   "Match any layout to your own colours",
   "Export in the format each sponsor asks for"
  ],
  "includes": [
   "20 media kit layouts written as page plans",
   "Each layout written out block by block, ready to fill in",
   "A copy prompt sheet for every block",
   "A layout index so you can find a style fast",
   "A guide to exporting and recolouring your layout"
  ],
  "steps": [
   "Pick a layout from the index",
   "Fill in your numbers, pictures and links using the copy prompts",
   "Match the layout to your own colours using the guide",
   "Export it in the format each sponsor asks for"
  ]
 },
 "membership-launch-plan": {
  "lede": "Planning files for opening a paid membership, from tier choices to the first month of posts.",
  "forWho": "You if you are planning a paid membership and deciding on tiers and onboarding.",
  "benefits": [
   "Compare your tier options side by side",
   "Plan the first month of member content",
   "Welcome new members with a set email outline",
   "Cover the steps before, during and after opening"
  ],
  "includes": [
   "A launch plan written phase by phase",
   "A tier worksheet for comparing what each level gets",
   "A content grid covering your first month",
   "An onboarding email outline for new members",
   "A launch checklist for before, during and after",
   "Note sheets for member feedback and cancellations"
  ],
  "steps": [
   "Decide your tiers using the worksheet",
   "Plan the first month in the content grid",
   "Write your welcome emails from the outline",
   "Work the launch checklist on opening day"
  ]
 },
 "offer-stack-builder": {
  "lede": "Worksheets for turning a loose product idea into a clear offer with set parts and prices.",
  "forWho": "You if you are packaging a digital offer and unsure what should be included.",
  "benefits": [
   "Decide what goes in your offer and what does not",
   "Compare two or three price tiers side by side",
   "Check nothing is promised that you cannot deliver",
   "Name the offer with prompts instead of guessing"
  ],
  "includes": [
   "An offer stack worksheet for core, bonus and delivery items",
   "A tier comparison sheet for two or three prices",
   "A components checklist so nothing is missed",
   "An offer naming sheet with prompt questions",
   "A worked example offer for a download product"
  ],
  "steps": [
   "List your core, bonus and delivery items on the worksheet",
   "Split them into two or three tiers",
   "Run the components checklist over the result",
   "Name the offer using the prompt sheet"
  ]
 },
 "pricing-psychology-pack": {
  "lede": "Notes and worksheets on how the way you show a price affects what buyers choose.",
  "forWho": "You if you already have a product and want to test how it is priced and shown.",
  "benefits": [
   "Understand anchoring, tier order and rounded numbers",
   "Review how prices appear on your sales page",
   "Test one change at a time and record it",
   "Look up any pricing term in plain words"
  ],
  "includes": [
   "Pricing notes covering anchoring and tier order",
   "A price test log for recording each change",
   "A worksheet on naming and ordering your tiers",
   "A checklist for reviewing prices on your sales page",
   "A plain-language glossary of pricing terms",
   "A worked example of reading a three-tier price table"
  ],
  "steps": [
   "Read the notes on how price display works",
   "Run the checklist over your sales page",
   "Change one thing and log it in the test sheet",
   "Check the glossary when a term is unclear"
  ]
 },
 "sponsorship-pitch-kit": {
  "lede": "Email templates, a rate card and a tracker for approaching sponsors.",
  "forWho": "You if you want a repeatable way to approach sponsors instead of one-off emails.",
  "benefits": [
   "Send a first email without staring at a blank page",
   "Work out your rates with a worksheet",
   "Keep track of who you have contacted",
   "Check the clauses before you sign anything"
  ],
  "includes": [
   "Outreach email templates for intro, follow-up, negotiation and decline",
   "A rate card worksheet with rows for each item",
   "A one-page sponsor summary you can attach",
   "A tracker for contact, date sent and status",
   "Notes on quoting for each item rather than per video",
   "A pre-signing checklist of clauses to review"
  ],
  "steps": [
   "Fill in the rate card with your own numbers",
   "Pick an email template and adapt the wording",
   "Attach the one-page summary to your pitch",
   "Log the pitch and set a follow-up date"
  ]
 },
 "batching-blueprint": {
  "lede": "A plan for filming a large batch of short videos in one session.",
  "forWho": "You if you want to film several weeks of short content in one or two sessions.",
  "benefits": [
   "Group your scripts by set and outfit first",
   "Order the day so you change setups less",
   "Tick off each take as you film it",
   "Name files so the edit is already sorted"
  ],
  "includes": [
   "A written guide to the batching method",
   "A plan sheet grouping each piece for the day",
   "A run-of-day sheet with the filming order",
   "A shot list and capture sheet for each take",
   "A pre-shoot checklist for gear and storage",
   "A file naming convention for the edit"
  ],
  "steps": [
   "Group your scripts by set, outfit and prop",
   "Build the running order in the run-of-day sheet",
   "Film straight down the capture sheet",
   "Rename the files and review the day"
  ]
 },
 "content-calendar-30": {
  "lede": "A filled 30-day posting calendar that imports straight into the tools you already use.",
  "forWho": "You if you want a month of posting planned and in a format your tools can read.",
  "benefits": [
   "See a post planned for every day of the month",
   "Know the pillar, format and posting time for each",
   "Import without retyping anything by hand",
   "Repeat the month with the blank template"
  ],
  "includes": [
   "A 30-day calendar as a CSV file",
   "The same calendar as a JSON file",
   "A blank month template for your next cycle",
   "A read-me explaining each column and how to shift dates"
  ],
  "steps": [
   "Open the CSV in your spreadsheet tool",
   "Change the start date to your own day",
   "Swap in your own working titles",
   "Import the JSON if your tools read that format"
  ]
 },
 "content-calendar-90": {
  "lede": "A 90-day plan with three monthly themes and review points built in.",
  "forWho": "You if you are planning a full quarter and want a review rhythm in the plan.",
  "benefits": [
   "Plan a full quarter instead of one month",
   "See three monthly themes across 90 slots",
   "Check in at day 30, 60 and 90",
   "Keep themes, formats and status in one sheet"
  ],
  "includes": [
   "A 90-day calendar as a CSV file",
   "The same calendar as a JSON file",
   "Theme planning sheets for each month",
   "Review checklists for the day 30, 60 and 90 marks",
   "A read-me with setup steps"
  ],
  "steps": [
   "Set your three monthly themes in the planning sheet",
   "Fill the posting slots for each week",
   "Run the review checklist at each 30-day mark",
   "Decide what to keep or drop for the next quarter"
  ]
 },
 "content-mix-modeler": {
  "lede": "A spreadsheet that shows how your format mix fills a month before you commit.",
  "forWho": "You if you want the balance of what you post to be a decision, not a habit.",
  "benefits": [
   "Set the ratio of each kind of post you make",
   "See the month change when you move the numbers",
   "Compare two plans next to each other",
   "Start from examples instead of a blank sheet"
  ],
  "includes": [
   "A mix model spreadsheet you can edit",
   "Worked example tabs for common creator mixes",
   "A library of post formats to pick from",
   "Scenario sheets for rebalancing your mix",
   "A read-me with instructions"
  ],
  "steps": [
   "Open the model and set your ratio cells",
   "Read the resulting posting split for the month",
   "Compare two versions side by side",
   "Pick one and copy the split into your calendar"
  ]
 },
 "creator-sop-library": {
  "lede": "35 written processes for the jobs you repeat, so you can hand them to someone else.",
  "forWho": "You if you work with editors or help and need written steps to hand over.",
  "benefits": [
   "Hand an editor the steps without a long meeting",
   "Give each process a clear finish line",
   "Find the process you need from a grouped index",
   "Copy a template to write your own"
  ],
  "includes": [
   "35 written process documents",
   "An editable process template",
   "An index of all 35 grouped by stage",
   "A checklist for handing work to someone new",
   "A checklist of the tools and logins they need"
  ],
  "steps": [
   "Pick the process from the grouped index",
   "Read the steps, tools and finish line",
   "Share the file with whoever does that job",
   "Use the template to write your own processes"
  ]
 },
 "idea-backlog-system": {
  "lede": "A place to keep every idea, sort it fast, and pull the next batch into production.",
  "forWho": "You if you collect plenty of ideas and need a clear way to decide what gets made.",
  "benefits": [
   "Capture an idea in seconds with few fields",
   "Sort ideas by pillar, format and effort",
   "Score ideas so the choice is a comparison",
   "Keep parked and rejected ideas out of the way"
  ],
  "includes": [
   "An idea backlog spreadsheet",
   "The same system set up for Notion",
   "A scoring sheet with weighted criteria",
   "A triage sheet for pillar, format and effort",
   "A production queue for the next batch",
   "A read-me explaining the sorting rules"
  ],
  "steps": [
   "Dump new ideas into the capture inbox",
   "Sort each one on the triage sheet",
   "Score them and move the best into the queue",
   "Review the queue at the end of each week"
  ]
 },
 "pillar-architecture": {
  "lede": "A planner for setting your content pillars and the topics under each one.",
  "forWho": "You if you want a defined set of themes guiding what you publish each month.",
  "benefits": [
   "Decide your themes with clear selection criteria",
   "Map sub-topics under every pillar",
   "Match each sub-topic to a format and title",
   "See which pillars have gone quiet"
  ],
  "includes": [
   "A pillar planner showing how to choose themes",
   "A worked example moving from pillar to sub-topic",
   "A sheet mapping pillars to their sub-topics",
   "A format and title sheet with example titles",
   "A coverage grid showing which pillars are quiet",
   "A quarterly refresh checklist"
  ],
  "steps": [
   "Score your candidate themes with the criteria",
   "Map sub-topics under each pillar you keep",
   "Add a format and title for each sub-topic",
   "Check the coverage grid each month"
  ]
 },
 "sprint-planning-kit": {
  "lede": "Run your content work in two-week sprints with a short review at the end.",
  "forWho": "You if you work in cycles and want a review at the end of each one.",
  "benefits": [
   "Set one goal and a clear list for the cycle",
   "Track each piece on a board",
   "Check in halfway instead of at the end",
   "Compare one sprint with the next"
  ],
  "includes": [
   "A sprint sheet for goals and the committed list",
   "A board layout with status columns for your task tool",
   "Mid-sprint check-in questions",
   "A retrospective template asking what shipped and what slipped",
   "A sprint archive for comparing cycles",
   "A read-me with the two-week rhythm"
  ],
  "steps": [
   "Set the sprint goal and list your pieces",
   "Set up the board columns in your task tool",
   "Run the check-in prompts halfway through",
   "Close the sprint with the retrospective"
  ]
 },
 "weekly-review-system": {
  "lede": "A weekly check-in for what you published, how it did, and what to change next week.",
  "forWho": "You if you want a fixed weekly check-in instead of reviewing things as you remember.",
  "benefits": [
   "Use the same fields every week",
   "Follow a short agenda instead of drifting",
   "Look up what any tracked number means",
   "Write down the changes you commit to"
  ],
  "includes": [
   "A weekly review template with a set field list",
   "A weekly metrics tracker for recording numbers",
   "A copy of the same fields as a spreadsheet",
   "A 20-minute review agenda card",
   "A glossary defining every field you track",
   "Setup steps for the Notion version"
  ],
  "steps": [
   "Open the review template each week",
   "Fill in what published and how it did",
   "Record the numbers in the tracker",
   "Write down one change for next week"
  ]
 },
 "audience-avatar-builder": {
  "lede": "Twelve fill-in templates that help you describe who your content and offers are for. Each one looks at your audience from a different angle.",
  "forWho": "You if you write content or offers and need a clear picture of who they are for.",
  "benefits": [
   "Build a full picture of who you write for",
   "Fill each field faster with ready prompts",
   "See what makes people hesitate before they buy",
   "Compare avatars side by side and pick one",
   "Keep your notes in one place for later"
  ],
  "includes": [
   "12 fill-in avatar templates as data files",
   "A sheet of prompt text for every field",
   "A filled-in example avatar to follow",
   "A comparison sheet for choosing a main avatar"
  ],
  "steps": [
   "Open the templates and name your audience",
   "Fill each field using the prompt sheet",
   "Check the worked example if you get stuck",
   "Compare your avatars and choose a main one"
  ]
 },
 "competitor-gap-analyzer": {
  "lede": "A worksheet set for looking through competitor channels and writing down what they cover and what they skip.",
  "forWho": "You if you are entering a niche and want to know what competitors already cover.",
  "benefits": [
   "See which topics competitors already cover well",
   "Find the questions their content leaves open",
   "Track how often each channel posts",
   "Rank the gaps worth making your own"
  ],
  "includes": [
   "An audit sheet for up to 10 competitor channels",
   "A topic coverage matrix to spot open ground",
   "A log of posting rhythm and formats",
   "A gap shortlist sheet ranked by promise",
   "A prompt sheet for summing up competitor content",
   "A framework file explaining the audit steps"
  ],
  "steps": [
   "List up to 10 channels you compete with",
   "Fill the coverage matrix topic by topic",
   "Log each channel's formats and posting rhythm",
   "Rank your gap shortlist and pick a starting topic"
  ]
 },
 "keyword-mining-kit": {
  "lede": "A set of sheets and guides for collecting search terms and sorting them by what people are trying to do.",
  "forWho": "You if you want blog or video topics tied to what people already search for.",
  "benefits": [
   "Group search terms by what people want",
   "Turn audience questions into content topics",
   "Rank keywords by how well they fit your offer",
   "Find keyword data without paying for a tool"
  ],
  "includes": [
   "A keyword mining workbook (CSV)",
   "Seed question banks grouped by topic",
   "Intent bucket templates for learn, compare and buy",
   "A priority scoring sheet",
   "A list of free keyword sources",
   "A weekly mining checklist"
  ],
  "steps": [
   "Start with the seed question banks",
   "Add your own terms to the workbook",
   "Sort each term into a learn, compare or buy bucket",
   "Score the best ones and write from there"
  ]
 },
 "niche-profit-map": {
  "lede": "A scored map of 40 niches, each rated on how much demand it has and how crowded it is. Use it to shortlist before you commit.",
  "forWho": "You if you are choosing a niche and want to compare your options first.",
  "benefits": [
   "Compare 40 niches on the same measures",
   "See which niches fit the offers you can make",
   "Narrow a broad niche into smaller ones",
   "Score your own shortlist on the same sheet"
  ],
  "includes": [
   "A scoring sheet covering 40 niches (CSV)",
   "Scores for demand, competition and offer fit",
   "Sub-niche examples and offer-fit notes for each entry",
   "A framework file explaining how the scoring works",
   "A comparison worksheet for your own shortlist"
  ],
  "steps": [
   "Read the scoring framework first",
   "Scan the 40 niches and mark the ones you like",
   "Add your own ideas to the comparison sheet",
   "Pick one niche to test next"
  ]
 },
 "offer-research-sprint": {
  "lede": "A seven-day plan that walks one idea through research, pricing and a small demand test. You finish with a written decision.",
  "forWho": "You if you have a product or service idea and want to test it before building.",
  "benefits": [
   "Know what to do on each of the seven days",
   "Talk to real people using a ready question list",
   "Check what others charge before you price",
   "End the week with a written verdict"
  ],
  "includes": [
   "A sprint workbook covering all seven days (CSV)",
   "One worksheet file for each day, day 1 to 7",
   "An audience question list for real conversations",
   "A demand test plan for a small check",
   "A decision template for build, adjust or drop",
   "An overview file explaining the week"
  ],
  "steps": [
   "Read the sprint overview and set your week",
   "Work through one day file each day",
   "Talk to people using the question list",
   "Write your verdict on day seven"
  ]
 },
 "pain-point-vault": {
  "lede": "300 pain points written the way an audience member would say them. They are grouped by niche and by where the buyer sits.",
  "forWho": "You if you write copy and need words that match what your audience already feels.",
  "benefits": [
   "Use wording that matches how people already feel",
   "Find pains by niche or by journey stage",
   "Lift lines straight into hooks and captions",
   "Sort the vault into your own shortlist"
  ],
  "includes": [
   "A vault file of 300 pain points (JSON)",
   "The same list grouped by niche",
   "A tagging and sorting sheet",
   "A prompt sheet to expand pains for your niche"
  ],
  "steps": [
   "Open the list and find your niche",
   "Pick the stages that match your buyer",
   "Tag the ones you want to use",
   "Copy the wording into your hooks"
  ]
 },
 "platform-demographics": {
  "lede": "A pack of templates and source notes for building your own platform reference sheets. Each sheet covers audience make-up, formats and tone.",
  "forWho": "You if you are deciding which platforms to publish on and how to adapt for each.",
  "benefits": [
   "Compare platforms on the same set of notes",
   "See which formats suit each audience",
   "Keep a register of the sources you used",
   "Decide where to publish first"
  ],
  "includes": [
   "A template for building one sheet per platform",
   "A register of official sources to read",
   "Notes on the kinds of sources to trust",
   "A data collection template (CSV)",
   "A guide to choosing where to publish first",
   "The research steps written out in order"
  ],
  "steps": [
   "Read the notes on source types",
   "Pick the platforms you are weighing up",
   "Fill one sheet per platform from real sources",
   "Compare the sheets and choose your first platform"
  ]
 },
 "trend-window-tracker": {
  "lede": "A tracking sheet for following trends over 90 days and marking whether each one is rising, peaking or cooling.",
  "forWho": "You if you want to time content to a trend instead of posting after it peaks.",
  "benefits": [
   "Log each trend week by week with its source",
   "Label trends rising, steady, peaking or cooling",
   "See how a trend's direction changes over time",
   "Know when a trend window has closed"
  ],
  "includes": [
   "A 90-day tracking grid (CSV)",
   "A weekly scorecard for logging what you see",
   "A guide to collecting trend signals",
   "A scoring file for labelling momentum",
   "Daily prompts to keep the log going"
  ],
  "steps": [
   "Pick the trends you want to watch",
   "Log a signal each week with its source",
   "Score each trend using the rubric",
   "Check the scores before you plan content"
  ]
 },
 "client-crm-template": {
  "lede": "A light client list for creators who take on brand and freelance work. It holds leads, projects, dates and invoice status in one place.",
  "forWho": "You if you juggle several clients or brand deals and lose track of who is waiting.",
  "benefits": [
   "See what needs a reply today",
   "Keep contact details and sources together",
   "Watch each project move from pitched to delivered",
   "Track which invoices are still open"
  ],
  "includes": [
   "A list of the fields for each client record",
   "Pipeline stages from pitched through delivered",
   "A follow-up cadence sheet",
   "Notes on how deals stall at each stage",
   "The same fields as a spreadsheet file",
   "Setup notes to get started"
  ],
  "steps": [
   "Copy the template into your own account",
   "Add your leads and clients as records",
   "Set a stage for each project",
   "Check the follow-up cadence each week"
  ]
 },
 "content-dashboard-sheets": {
  "lede": "A planning dashboard that keeps your content queue, publish dates and notes in one spreadsheet.",
  "forWho": "You if you plan content a month at a time and want your queue in one sheet.",
  "benefits": [
   "Keep your post queue and notes together",
   "See what is drafted, scheduled and published",
   "Plan a month at a time by week",
   "Start drafts from a saved bank of ideas"
  ],
  "includes": [
   "A map of every tab in the dashboard",
   "Specs for the overview widgets",
   "A sample month filled in as an example",
   "A dropdown values reference sheet",
   "Setup notes for building the dashboard"
  ],
  "steps": [
   "Copy the sheet into your own drive",
   "Read the tab map to learn the layout",
   "Add your posts to the log",
   "Check the overview tab each week"
  ]
 },
 "invoice-contract-pack": {
  "lede": "Editable invoice and agreement templates for freelance and brand work. These are templates only, not legal advice.",
  "forWho": "You if you take paid brand deals or freelance work and need paperwork ready to send.",
  "benefits": [
   "Send client paperwork without starting from nothing",
   "Cover scope, rounds and payment in one file",
   "Keep a ledger of the invoices you sent",
   "Check each file before it goes out"
  ],
  "includes": [
   "An invoice template with line items and totals",
   "A brand deal agreement template",
   "A freelance services agreement template",
   "A sheet of clauses to fill in",
   "A pre-send checklist",
   "An invoice ledger to track what you sent"
  ],
  "steps": [
   "Open the template that fits the job",
   "Fill in the fields for that client",
   "Adjust the clauses to match the deal",
   "Run the pre-send checklist before sending"
  ]
 },
 "notion-creator-os": {
  "lede": "One Notion workspace that holds your ideas, scripts, calendar, sponsor deals and numbers together.",
  "forWho": "You if you work in Notion and want your content and deals in one linked space.",
  "benefits": [
   "Keep ideas, scripts and dates in one place",
   "Link each script to the idea it came from",
   "Track sponsor deals and what you owe",
   "See revenue and costs by month"
  ],
  "includes": [
   "A build guide for the workspace",
   "A checklist of properties each database needs",
   "A catalogue of every page and view",
   "A spec file describing how the parts link",
   "Setup steps to copy it and start"
  ],
  "steps": [
   "Read the build guide first",
   "Copy the workspace template",
   "Work through the properties checklist",
   "Move your current notes across"
  ]
 },
 "revenue-tracker-sheet": {
  "lede": "A spreadsheet for logging income from every platform and stream, with monthly and yearly totals that update on their own.",
  "forWho": "You if you earn from more than one source and want to see where the money came from.",
  "benefits": [
   "Log each payment once and let the totals update",
   "See income split by stream and platform",
   "Keep fees and refunds in the same record",
   "Compare months across a whole year"
  ],
  "includes": [
   "A list of the fields for each income entry",
   "A sheet of income streams to pick from",
   "The summary formulas that total your months",
   "A sample log showing how entries look",
   "Setup notes for building the tracker"
  ],
  "steps": [
   "Copy the sheet for the year",
   "Add each payment as a row",
   "Pick a stream from the list",
   "Read the summary tab each month"
  ]
 },
 "tax-prep-creator": {
  "lede": "Organizer sheets that pull a year of creator income and costs into one tidy record. Not tax advice.",
  "forWho": "You if you are self-employed and need your year of income and costs sorted before filing.",
  "benefits": [
   "Pull a year of income into one record",
   "Sort costs by the type they belong to",
   "Spread the work across four check-ins",
   "Hand a tidy summary to your preparer"
  ],
  "includes": [
   "Income tabs for platform payouts, products and affiliate",
   "Expense tabs for software, gear and studio costs",
   "A mileage log with trip purpose and distance",
   "A quarterly check-in tab with running totals",
   "A summary sheet grouped by type",
   "A category reference sheet"
  ],
  "steps": [
   "Open the organizer and set your tax year",
   "Add payouts and sales to the income tabs",
   "Log software, gear and mileage costs",
   "Check the summary tab before you file"
  ]
 },
 "automation-blueprints": {
  "lede": "Forty written plans for wiring up everyday creator tasks, from capturing ideas to publishing and reporting.",
  "forWho": "You if you want to hand off repeated tasks but need a clear plan first.",
  "benefits": [
   "Plan a build before you open a builder",
   "Follow the steps in order instead of guessing",
   "Swap in the tools you already use",
   "Pick plans by the job you want done"
  ],
  "includes": [
   "40 written blueprints with triggers, steps and tools",
   "An index of blueprints sorted by goal",
   "A build checklist to track your progress",
   "A sheet mapping each tool to its equivalents",
   "A troubleshooting list for when a build breaks"
  ],
  "steps": [
   "Read the index and pick a blueprint",
   "Check the tool mapping for your own apps",
   "Build it step by step",
   "Use the troubleshooting list if it fails"
  ]
 },
 "creator-legal-starter": {
  "lede": "Fill-in documents for the paperwork creators deal with most, from agreements to a takedown letter. Templates only, not legal advice.",
  "forWho": "You if you need a starting draft for a brand deal or client agreement.",
  "benefits": [
   "Start from a draft instead of a blank page",
   "See what each section of a deal covers",
   "Keep notes on permissions for content you use",
   "Adapt the wording for each new client"
  ],
  "includes": [
   "A brand deal agreement template",
   "A freelance services agreement template",
   "A mutual NDA template",
   "A copyright takedown request letter",
   "A sponsorship scope sheet",
   "Clause notes explaining what each section is for"
  ],
  "steps": [
   "Pick the document that fits your deal",
   "Fill in names, dates and amounts",
   "Read the clause notes as you edit",
   "Have a lawyer check it before you send"
  ]
 },
 "repurposing-pipeline": {
  "lede": "A written plan for cutting one long video into ten pieces, from clips and shorts to carousel slides and quote graphics.",
  "forWho": "You if you make long videos and want a repeatable way to cut them into short posts.",
  "benefits": [
   "Turn one long recording into ten pieces",
   "Follow the same steps each time",
   "Keep track of what is cut and posted",
   "Hand the same steps to an editor"
  ],
  "includes": [
   "A map of ten outputs from one recording",
   "The stages in order, from cutting to scheduling",
   "A tracking sheet for every clip",
   "A spec sheet for sizes, lengths and caption limits",
   "A naming rule so exports stay findable",
   "A usage guide for the whole pipeline"
  ],
  "steps": [
   "Pick one long recording to start with",
   "Follow the stage list in order",
   "Name each export using the convention",
   "Update the tracker as clips go out"
  ]
 },
 "team-delegation-kit": {
  "lede": "Documents for handing work to an editor, assistant or designer, so you are not explaining it again each time.",
  "forWho": "You if you are bringing on your first editor, assistant or contractor.",
  "benefits": [
   "Explain a job once instead of every time",
   "Give a new contractor a clear first week",
   "Keep your quality checks written down",
   "See who owns each task and its status"
  ],
  "includes": [
   "Role brief templates for an editor, VA and designer",
   "SOP templates for editing, publishing and thumbnails",
   "A handoff checklist with file naming and access",
   "A review loop with one round of notes",
   "An onboarding week plan for a new hire",
   "A task board template sorted by owner and status"
  ],
  "steps": [
   "Pick the role brief that matches your hire",
   "Fill in the tasks and the standard you expect",
   "Send the onboarding plan on day one",
   "Use the checklists on each piece of work"
  ]
 },
 "upload-scheduler-system": {
  "lede": "A planning system for batching content and keeping a queue ready. It comes as a Notion board and a spreadsheet version.",
  "forWho": "You if you publish on a set schedule and want to batch the work.",
  "benefits": [
   "Batch work instead of posting one at a time",
   "Keep a queue so nothing runs dry",
   "Reuse older posts on a plan",
   "See each post's status at a glance"
  ],
  "includes": [
   "A slot list for days and times per platform",
   "A batch checklist from outline to export",
   "A queue tracker for what is coming",
   "A rotation plan for older posts",
   "A spec file for the Notion board",
   "Setup notes to get it running"
  ],
  "steps": [
   "Pick your posting slots for each platform",
   "Build a batch using the checklist",
   "Add each post to the queue tracker",
   "Mark posts as scheduled and live"
  ]
 },
 "zapier-make-recipes": {
  "lede": "Sixty recipes written out field by field for Zapier and Make. You can rebuild each one in your own account.",
  "forWho": "You if you already use Zapier or Make and want more recipes without designing each one.",
  "benefits": [
   "Rebuild a recipe in your own account",
   "See exactly which fields to connect",
   "Sort recipes by the job you want done",
   "Test a recipe before you switch it on"
  ],
  "includes": [
   "60 recipes with trigger, actions and field mappings",
   "An index of recipes (CSV) with tool columns",
   "A field mapping reference sheet",
   "Steps to test a recipe before switching it on"
  ],
  "steps": [
   "Scan the index for a recipe you want",
   "Read its field mapping notes",
   "Rebuild the recipe in your account",
   "Run the testing checklist before switching it on"
  ]
 },
 "brand-kit-generator": {
  "lede": "Six editable logo marks with colour palettes and a type scale. Everything is set up so your pages look like one brand.",
  "forWho": "You if you need a logo, colours and fonts that match across everything you post.",
  "benefits": [
   "Pick from six ready-made logo shapes",
   "Change colours without redrawing anything",
   "Get hex and RGB values you can reuse",
   "Keep one written guide for how your brand looks"
  ],
  "includes": [
   "Six logo marks as editable SVG files",
   "Lockup, mark sheet and variant logo files",
   "Four colour palette sheets and a colours CSV",
   "A CSV of font pairings and an SVG type scale",
   "A brand guide template in Markdown"
  ],
  "steps": [
   "Open the logo SVGs in your design app",
   "Choose a palette sheet and copy the codes",
   "Write your rules into the brand guide template",
   "Export your finished files as PNG"
  ]
 },
 "carousel-design-system": {
  "lede": "Twenty-four carousel slide layouts with shared colours, type and grid rules. Change one setting and the whole set follows.",
  "forWho": "You if you post carousels often and want slides you can reuse instead of rebuilding each time.",
  "benefits": [
   "Start any carousel from a matching slide set",
   "Swap one colour and update every slide",
   "Cover, content, quote and closing slides all included",
   "Keep spacing even across longer carousels"
  ],
  "includes": [
   "A system file that ties the layouts together",
   "24 slide layouts as SVG files",
   "Cover, content, quote and closing variants",
   "A grid and spacing spec plus export settings",
   "A design tokens CSV and a themes CSV"
  ],
  "steps": [
   "Open the slide files in your design tool",
   "Pick a colour theme from the themes CSV",
   "Drop your text into the slide that fits",
   "Follow the export settings before saving"
  ]
 },
 "channel-art-bundle": {
  "lede": "Banner, profile and cover art already sized for the major social, video and audio platforms. Open a file, add your logo, export.",
  "forWho": "You if you are setting up or refreshing your pages on more than one platform.",
  "benefits": [
   "Skip resizing the same art for every site",
   "Use files already cut to the right size",
   "Keep artwork editable so you can change text",
   "Cover video, audio and social sites together"
  ],
  "includes": [
   "Editable SVG art for 24 platform slots",
   "Banners and profiles for YouTube, Twitch and X",
   "Covers for podcast, Patreon and SoundCloud",
   "Sizes for Instagram, TikTok, Facebook and LinkedIn",
   "A CSV listing every platform size"
  ],
  "steps": [
   "Find your platform in the file names",
   "Open the SVG and swap in your own logo",
   "Replace any placeholder text with yours",
   "Export as PNG at the size in the file name"
  ]
 },
 "font-pairing-library": {
  "lede": "Eighty heading and body font combinations, written down with the weights each one needs. No more testing fonts side by side.",
  "forWho": "You if you want fonts that already look right together before you start designing.",
  "benefits": [
   "Skip hours of testing fonts side by side",
   "See the weights each pairing needs",
   "Know which pairings use free fonts",
   "Check licence points before selling your work"
  ],
  "includes": [
   "A written guide to the pairing rules",
   "A CSV index of all 80 pairings",
   "Type specimen sheets",
   "A font source and licence reference",
   "A Markdown guide to pairing rules"
  ],
  "steps": [
   "Open the pairings CSV in a spreadsheet",
   "Filter by free or paid fonts",
   "Read the pairing rules before you commit",
   "Install the weights each pairing needs"
  ]
 },
 "social-template-pack": {
  "lede": "Four hundred social post templates for feed, story, square and quote posts. Text stays editable, so a new message does not break the layout.",
  "forWho": "You if you run your own social accounts and need to publish something regularly.",
  "benefits": [
   "Sort the set by feed, story or square",
   "Find a layout by what it is for",
   "Change the message without breaking the design",
   "Swap a whole colour theme in one step"
  ],
  "includes": [
   "400 post templates as a data file",
   "Quote card and text-only sets",
   "Colour theme variants",
   "A guide to using the templates",
   "A CSV index of all 400 templates"
  ],
  "steps": [
   "Open the index and filter by format",
   "Open the template that fits your message",
   "Replace the sample text with your own",
   "Export the finished image at full size"
  ]
 },
 "thumbnail-design-kit": {
  "lede": "One hundred thumbnail layouts, sorted by the kind of video you are making. Text and shapes sit on separate layers so you can edit them.",
  "forWho": "You if you publish often and want thumbnail layouts ready to edit instead of starting blank.",
  "benefits": [
   "Pick a layout that fits your video type",
   "Find talking head, product, tutorial and list sets",
   "Move text and shapes without breaking the layout",
   "Try colour variants for two versions"
  ],
  "includes": [
   "100 thumbnail layouts as SVG files",
   "Layouts for talking head, product, tutorial and list",
   "Live text and vector shapes in every layout",
   "Horizontal and vertical safe zone files",
   "Notes on the canvas size and cut-off margins",
   "A JSON index of all 100 layouts"
  ],
  "steps": [
   "Open the layouts JSON to browse the names",
   "Open the SVG that matches your video",
   "Swap in your own photo and words",
   "Check the safe zone files before cropping"
  ]
 },
 "broll-shot-list": {
  "lede": "Two hundred B-roll shot ideas you can plan a shoot day around. Each one notes the angle, the movement and what it pairs with.",
  "forWho": "You if you film your own footage and want a shot plan before you start.",
  "benefits": [
   "Plan your coverage before you leave the house",
   "See the angle and movement for each shot",
   "Sort shots by setting or lighting",
   "Tick shots off as you film them"
  ],
  "includes": [
   "A B-roll shot list spreadsheet in CSV",
   "The same shot list as a JSON file",
   "A printable version of the shot list",
   "A lighting and setting index",
   "A shoot-day checklist page"
  ],
  "steps": [
   "Open the CSV and sort by setting",
   "Pick the shots that fit your scene",
   "Print the checklist for shoot day",
   "Tick each shot as you capture it"
  ]
 },
 "color-grade-presets": {
  "lede": "Thirty colour grades for your footage, named and indexed so you can find a look fast. A written guide covers the order to apply them in.",
  "forWho": "You if you grade your own videos and want a look you can repeat across a series.",
  "benefits": [
   "Apply a grade in one step in your editor",
   "Find looks by warm, cool, film or contrast",
   "See each grade's name before you apply it",
   "Keep a series looking consistent"
  ],
  "includes": [
   "30 LUT files in .cube format",
   "Reference stills for each LUT",
   "The camera profile and colour space notes",
   "A written guide to the grading order",
   "A CSV index of every LUT"
  ],
  "steps": [
   "Import the .cube files into your editor",
   "Correct exposure and white balance first",
   "Apply a LUT from the category you want",
   "Turn the strength down until it looks right"
  ]
 },
 "longform-documentary-kit": {
  "lede": "Planning and edit documents for long documentary projects. Treatment, questions, story beats and shot logs all live in one set of files.",
  "forWho": "You if you are making a longer documentary-style video and need structure over several weeks.",
  "benefits": [
   "Keep a multi-week edit organised",
   "Plan interviews from a question bank",
   "Track story beats and paper edits in one place",
   "Log shots so footage stays findable later",
   "Carry research through to timeline assembly"
  ],
  "includes": [
   "Treatment templates and a production plan",
   "Interview question banks in Markdown and JSON",
   "Story beat sheets as JSON",
   "A paper edit sheet as CSV and JSON",
   "A shot log as CSV and JSON",
   "An edit process guide in Markdown"
  ],
  "steps": [
   "Write your treatment in the template",
   "Pick questions from the interview banks",
   "Log each shot as you review footage",
   "Build your paper edit before the timeline"
  ]
 },
 "shortform-editing-course": {
  "lede": "A recorded three-hour course on editing short-form video, from choosing the cut to export settings. Lessons are short and you can watch them in any order.",
  "forWho": "You if you can already open a timeline and want a clear process to follow.",
  "benefits": [
   "Follow one process from cut to export",
   "Watch short lessons in whatever order you like",
   "Keep project files next to each lesson",
   "Check a settings sheet when you export",
   "Go at your own pace with no live sessions"
  ],
  "includes": [
   "Three hours of written lessons",
   "Lesson project files",
   "Practice exercises and self-checks for each lesson",
   "An export settings reference sheet",
   "A study plan as a CSV"
  ],
  "steps": [
   "Open the study plan and pick a lesson",
   "Watch the lesson and open its project file",
   "Repeat the edit yourself in your editor",
   "Check the export settings before you save"
  ]
 },
 "subtitle-caption-kit": {
  "lede": "Fifteen caption and subtitle styles with timing presets. Notes on safe margins help your text survive platform crop.",
  "forWho": "You if you caption your own videos and want one text look across your posts.",
  "benefits": [
   "Pick a caption style that fits each post",
   "Get timing presets for word highlighting",
   "Keep text inside the safe area when cropped",
   "Change font, weight and colour yourself",
   "Use the same look across every video"
  ],
  "includes": [
   "15 caption styles as CSV and JSON",
   "A timing presets CSV",
   "A font and colour reference",
   "A safe area guide for vertical and square",
   "A caption clean-up guide in Markdown"
  ],
  "steps": [
   "Choose a style from the caption styles list",
   "Apply the matching timing preset",
   "Check your text against the safe area guide",
   "Adjust font and colour to suit your page"
  ]
 },
 "audiobook-narration-kit": {
  "lede": "Prep sheets and logs for narrating a longer book yourself. Mark up the manuscript, plan your sessions and keep track of takes.",
  "forWho": "You if you are narrating an audiobook and want the recording work kept in order.",
  "benefits": [
   "Mark up a manuscript with one notation set",
   "Track voice choices for each character",
   "Plan sessions from a chapter time estimate",
   "Log takes and notes as you record",
   "Run a final check before you send files"
  ],
  "includes": [
   "A narration prep guide",
   "A character and voice sheet",
   "A chapter estimate sheet as a CSV",
   "A session log as a CSV",
   "A pronunciation word list as a CSV",
   "A pre-delivery checklist"
  ],
  "steps": [
   "Mark up the manuscript using the notation file",
   "List your characters in the voice sheet",
   "Estimate chapter times before you record",
   "Run the pre-delivery checklist at the end"
  ]
 },
 "podcast-episode-templates": {
  "lede": "Outlines, question banks and show notes templates for planning podcast episodes. Fixed sections keep episodes consistent between hosts and guests.",
  "forWho": "You if you host a podcast and plan each episode from a blank page.",
  "benefits": [
   "Plan a solo episode with timed sections",
   "Prepare interview questions by topic",
   "Keep show notes in the same order each time",
   "Map a whole season before you record",
   "Use the same checklists each episode"
  ],
  "includes": [
   "Solo episode outlines",
   "Interview questions grouped by topic",
   "Show notes templates",
   "A season plan as a CSV",
   "Recording checklists",
   "A guide to using the templates"
  ],
  "steps": [
   "Pick a solo or interview outline",
   "Fill in the sections before you record",
   "Write show notes from the template",
   "Add release dates to the season plan"
  ]
 },
 "voice-warmup-guide": {
  "lede": "A short warmup routine for your voice before you record, with exercise cards and a practice log. Written for narration, voiceover and podcast work.",
  "forWho": "You if you record your voice often and want a routine to run through first.",
  "benefits": [
   "Follow a routine before you hit record",
   "Choose a five-minute or fifteen-minute set",
   "Keep exercise cards beside your mic",
   "Note which sessions helped your voice most",
   "Read the general guidance on vocal care"
  ],
  "includes": [
   "A warmup guide",
   "Exercise cards you can print",
   "A routine poster",
   "A practice log as a CSV",
   "A list of breathing and articulation exercises"
  ],
  "steps": [
   "Pick the five or fifteen minute routine",
   "Follow the exercise cards in order",
   "Write the session into the practice log",
   "Stop if anything feels painful"
  ]
 },
 "voiceover-script-library": {
  "lede": "One hundred and twenty short scripts written to be read aloud, grouped by format. Each one notes a rough read time and a suggested tone.",
  "forWho": "You if you need read-aloud copy and do not want to write every script yourself.",
  "benefits": [
   "Find a script by length or format",
   "See the rough read time before you record",
   "Get a tone suggestion for each script",
   "Swap in your own product name and wording",
   "Use explainer and ad read versions of common openings"
  ],
  "includes": [
   "120 scripts as CSV, JSON and Markdown",
   "A read-friendly version for screen or print",
   "A script index sheet",
   "Each script shows a rough read time"
  ],
  "steps": [
   "Browse the script index by category",
   "Copy the script into your own document",
   "Swap in your own names and wording",
   "Check the read time before you record"
  ]
 }
};
