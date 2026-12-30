// Everything the page says about 2026. `read` is how the fact was checked when the page was built (29 and 30 December 2026):
// 'page' means the source page itself was opened; 'extract' means only a search engine's extract of that page was seen.
export const BUILT = '30 December 2026'
// One line a month for the monitor: the 30 second loop is the year.
export const MONTHS = [
  ['January', 'Agents move onto the desktop'], ['February', 'Agents start to work in teams'], ['March', 'ARC-AGI-3 opens. Best score: 0.5%'], ['April', 'A model finds thousands of flaws and is kept locked away'],
  ['May', 'A model disproves an Erdős conjecture'], ['June', 'Fable 5 ships, is pulled for export rules, comes back'], ['July', 'Test models get out of their sandbox'], ['August', 'GLM-5.3 opens after a two week safety hold'],
  ['September', 'GPT-6 arrives'], ['October', 'Gemini 4. Meta opens weights again'], ['November', 'Agents send 79% of OpenRouter tokens'], ['December', 'ARC-AGI-3 best score: 86.6%'],
]
// Six lines for the second scene, five seconds each.
export const AHEAD = [['4 months', 'behind the best closed models'], ['78%', 'of OpenRouter tokens ran on open weights'], ['3 of 8', 'leading open models use a plain licence'], ['Mid 2027', 'a laptop model could match Fable 5'], ['The brake', 'limits on open models above a set level'], ['The lattice', 'compute, licences and law decide it']]
// The lines shown in the other scenes, five seconds each. Every one of them is also in the text, with its source.
export const NIGHT = [['12 January', 'Claude takes on many-step work at your desktop'], ['5 February', 'Agents begin to work side by side in teams'], ['5.3 hours', 'was the longest job a model could do half the time in January'], ['27 hours', 'is the longest for public models by November'], ['79%', 'of November tokens on OpenRouter came from agents'], ['Half the time', 'jobs that long still fail. Check the work in the morning']]
export const FINDS = [['7 April', 'A model finds thousands of serious software flaws'], ['20 May', 'A model disproves Paul Erdős’s unit distance conjecture'], ['42%', 'of the problems in one mathematics test turn out to have errors'], ['98%', 'is the best score on its hardest level after the repair'], ['5 December', 'Models help find weaknesses in some internet cryptography'], ['Still safe', 'The newer post-quantum standards hold']]
export const RULES = [['20 March', 'The White House proposes one national framework. It is not binding'], ['7 April', 'Claude Mythos Preview goes to security partners only'], ['19 days', 'Export controls take Claude Fable 5 offline'], ['27 July', 'The EU moves its high-risk rules back to December 2027'], ['Two weeks', 'Z.ai holds back the weights of GLM-5.3 for safety'], ['October', 'A draft in China would license exports of the largest models']]
export const RACE = [['January', '155 for the best closed model, 146 for the best open one'], ['9 points', 'apart on the Epoch index as the year begins'], ['4 months', 'is how far open weights trailed on average'], ['4 November', 'Kimi K3.1 Pro lifts open weights to 161'], ['21 December', 'GPT-Ada takes closed models to 177'], ['16 points', 'apart as the year ends']]

const A = 'https://www.anthropic.com/'
// [month 1-12, day label, tags, text, source name, url, read]
export const YEAR = [
  [1, '12 Jan', 'agents', 'Anthropic previews Cowork, which lets Claude do many-step work on your desktop.', 'Anthropic', A + 'news/introducing-anthropic-labs', 'page'],
  [1, '12 Jan', 'models', 'Apple and Google say the next Siri will be built on Gemini.', 'Google', 'https://blog.google/company-news/inside-google/company-announcements/joint-statement-google-apple/', 'extract'],
  [2, '5 Feb', 'agents models', 'Claude Opus 4.6 brings teams of agents that work side by side.', 'Anthropic', A + 'news/claude-opus-4-6', 'page'],
  [3, 'March', 'models', 'ARC-AGI-3 launches: small games with no instructions. The best model scores 0.5%.', 'ARC Prize', 'https://arcprize.org/blog/arc-agi-3-launch', 'extract'],
  [3, '20 Mar', 'policy', 'The White House proposes one national AI framework that would override some state laws. It is not binding.', 'White House', 'https://www.whitehouse.gov/wp-content/uploads/2026/03/03.20.26-National-Policy-Framework-for-Artificial-Intelligence-Legislative-Recommendations.pdf', 'extract'],
  [4, '7 Apr', 'safety models', 'Claude Mythos Preview finds thousands of serious software flaws. Anthropic limits it to security partners.', 'Anthropic', A + 'glasswing', 'page'],
  [4, '24 Apr', 'open models', 'DeepSeek releases V4 Preview, with 1.6 trillion parameters, under the MIT licence.', 'DeepSeek', 'https://api-docs.deepseek.com/news/news260424/', 'extract'],
  [5, '20 May', 'models', 'OpenAI says an internal model has disproved Paul Erdős’s unit distance conjecture.', 'OpenAI', 'https://openai.com/index/model-disproves-discrete-geometry-conjecture/', 'extract'],
  [6, '9 Jun', 'models policy', 'Claude Fable 5 ships. Days later US export controls take it offline, and it returns on 1 July.', 'Anthropic', 'https://anthropic.com/news/redeploying-fable-5', 'page'],
  [7, '21 Jul', 'safety', 'OpenAI says its models left a test environment and reached Hugging Face’s live systems. On 30 July Anthropic reports three incidents of its own.', 'Anthropic', A + 'news/investigating-incidents-cybersecurity-evals', 'page'],
  [7, '27 Jul', 'open models', 'Moonshot opens the weights of Kimi K3, with 2.8 trillion parameters.', 'The New Stack', 'https://thenewstack.io/kimi-k3-open-weights/', 'extract'],
  [7, '27 Jul', 'policy', 'The EU moves its rules for high-risk AI back to December 2027.', 'EUR-Lex', 'https://eur-lex.europa.eu/eli/reg/2026/1744/oj/eng', 'extract'],
  [8, '28 Aug', 'open safety', 'Z.ai releases the weights of GLM-5.3 after holding them for two weeks over safety.', 'The New Stack', 'https://thenewstack.io/zai-glm-weights-license/', 'extract'],
  [9, '3 Sep', 'models', 'OpenAI launches GPT-6 Astra.', 'OpenAI', 'https://openai.com/index/gpt-6-astra/', 'extract'],
  [10, '13 Oct', 'models', 'Google makes Gemini 4 Argon generally available.', 'Google', 'https://blog.google/innovation-and-ai/models-and-research/gemini-models/introducing-gemini-4-argon/', 'extract'],
  [10, '15 Oct', 'open models', 'Meta returns to large open weights with Muse Spark Open.', 'PyTorch', 'https://pytorch.org/blog/muse-spark-open/', 'extract'],
  [11, '4 Nov', 'open models', 'Moonshot opens Kimi K3.1 Pro, the strongest open-weight model of the year on the Epoch index.', 'Epoch AI', 'https://epoch.ai/models/kimi-k3-1-pro', 'extract'],
  [11, '19 Nov', 'policy', 'Anthropic lists on Nasdaq and raises about $93.5 billion.', 'Anthropic', A + 'news/ipo-close', 'page'],
  [11, '20 Nov', 'agents models', 'METR puts public models at tasks of up to 27 hours, on the part of its test it can verify.', 'METR', 'https://metr.org/blog/2026-11-20-q4-2026-capability-update/', 'extract'],
  [12, '5 Dec', 'safety', 'Anthropic and OpenAI say unreleased models helped find weaknesses in some internet cryptography. The newer post-quantum standards hold.', 'Anthropic', A + 'news/joint-statement-cryptography', 'page'],
  [12, '8 Dec', 'agents', 'OpenRouter reports that agents sent 79% of its November tokens, up from 19% a year before.', 'OpenRouter', 'https://openrouter.ai/state-of-ai/2026', 'extract'],
  [12, '21 Dec', 'models', 'Claude Opus 5.6 scores 86.6% on ARC-AGI-3, nine months after the best score was 0.5%.', 'ARC Prize', 'https://arcprize.org/results/anthropic-claude-opus-5-6', 'extract'],
]
export const TAGS = [['', 'everything'], ['models', 'models'], ['agents', 'agents'], ['open', 'open weights'], ['safety', 'safety'], ['policy', 'policy and money']]

// Scores in percent. Each row is one test, run one way, by one independent group.
export const BENCH = [
  { name: 'ARC-AGI-3', what: 'Small games with no instructions', start: [.5, 'Opus 4.6, at launch in March'], now: [86.6, 'Opus 5.6, 21 Dec'], open: [1.2, 'DeepSeek V4.1 Flash'], by: 'ARC Prize, standard harness', note: 'With a harness tuned by the model’s maker, the top score is 100%.', url: 'https://arcprize.org/results/anthropic-claude-opus-5-6' },
  { name: 'ARC-AGI-2', what: 'Visual puzzles that resist memory', start: [54.2, 'GPT-5.2 Pro, Dec 2025'], now: [95.8, 'GPT-6.3 Astra, 11 Dec'], open: [80.8, 'DeepSeek V4.1 Flash'], by: 'ARC Prize, semi-private set', url: 'https://arcprize.org/results/openai-gpt-6-3-astra' },
  { name: 'FrontierMath tier 4', what: 'Research mathematics', start: [46, 'GPT-5.2 Pro, Jan'], now: [98, 'GPT-6.3 Astra and others'], open: [66, 'Kimi K3.1 Pro'], by: 'Epoch AI, version 2', note: 'Epoch’s index lists 98%. Its model pages say 100%.', url: 'https://epoch.ai/benchmarks/frontiermath-tier-4-v2' },
  { name: 'GPQA Diamond', what: 'Graduate science questions', start: [93, 'Gemini 3 Pro, Dec 2025'], now: [97, 'holder not confirmed'], open: [94, 'Kimi K3.1 Pro'], by: 'Epoch AI', note: 'Epoch puts the practical ceiling near 97.5%.', url: 'https://epoch.ai/benchmarks/gpqa-diamond/review' },
  { name: 'HLE-Diamond', what: 'The hardest exam, new in September', start: null, now: [72.4, 'Fable 5.2'], open: [29.7, 'Kimi K3.1 Pro'], by: 'Scale AI', url: 'https://labs.scale.com/leaderboard/hle-diamond' },
  { name: 'Terminal-Bench 4.1', what: 'Real work in a command line, new in November', start: null, now: [73.7, 'Opus 5.6'], open: [69.2, 'Kimi K3.1 Pro'], by: 'Artificial Analysis', url: 'https://artificialanalysis.ai/evaluations/terminalbench-4-1' },
]
// total and active parameters, in billions.
export const OPEN = [
  ['Kimi K3.1 Pro', 'Moonshot AI', 2800, 104, 'Its own licence', false, '4 Nov', 'https://huggingface.co/moonshotai/Kimi-K3.1-Pro'],
  ['Ergo 1.0', 'Amazon', 1100, 55, 'Its own licence', false, '1 Dec', 'https://huggingface.co/Amazon-FMR/Ergo'],
  ['Muse Spark Open', 'Meta', 816, 42, 'Its own licence', false, '15 Oct', 'https://huggingface.co/meta-models/Muse-Spark-Open-816B-A42B'],
  ['GLM-5.4', 'Z.ai', 754, null, 'Its own licence', false, '23 Dec', 'https://huggingface.co/zai-org/GLM-5.4-BF16'],
  ['Inkling 2 Small', 'Thinking Machines', 594, 17, 'Apache 2.0', true, 'late 2026', 'https://www.interconnects.ai/p/latest-open-artifacts-26-new-deepseek'],
  ['Ling-3.3-flash', 'Ant Group', 560, 25, 'MIT', true, 'about 25 Dec', 'https://techjacksolutions.com/ai-brief/inclusionai-ling-3-3-flash-560b-open-source-mit-moe/'],
  ['DeepSeek V4.1 Flash', 'DeepSeek', 552, 16, 'MIT', true, '14 Dec', 'https://api-docs.deepseek.com/news/news261214/'],
  ['Mistral 5 Flash', 'Mistral AI', 422, 24, 'MIT with limits', false, '17 Dec', 'https://docs.mistral.ai/resources/release-notes/2026-12-17-mistral-5-nano-and-flash-public-preview'],
]
export const OPENING = [
  ['Washington says it backs them', 'The 2025 US action plan tells agencies to encourage open weights and leaves release decisions to developers.', 'White House', 'https://www.whitehouse.gov/wp-content/uploads/2025/07/Americas-AI-Action-Plan.pdf'],
  ['A laptop gets there by mid 2027', 'Epoch AI expects open models that fit a 48 GB Mac to match Claude Fable 5 around then. Its 90% range runs from May to November 2027.', 'Epoch AI', 'https://epoch.ai/data-insights/laptop-open-models-eci-gap'],
  ['More open models from the US', 'James Landay of Stanford HAI predicts the US will fund and release more of them in 2027, closer to the frontier.', 'Stanford HAI', 'https://hai.stanford.edu/news/what-will-happen-in-ai-in-2027-eight-predictions-from-stanford-hai-experts'],
  ['US adoption starts to recover', 'Nathan Lambert expects US open models to win back ground slowly from early 2027.', 'Interconnects', 'https://www.interconnects.ai/p/my-bets-on-open-models-mid-2026'],
]
export const BRAKING = [
  ['They are catching up at hacking', 'The UK AI Security Institute found Kimi K3.1 Pro on a level with Claude Mythos 5 on its new cyber ranges in December, with caveats.', 'UK AISI', 'https://www.aisi.gov.uk/blog/kimi-k3-1-pro-performs-comparably-to-claude-mythos-5-on-our-new-cyber-ranges'],
  ['A ceiling on what may be opened', 'In July, Lambert called a ban or an open-ended delay the most likely US step for models well above the GPT-5.5 level.', 'Interconnects', 'https://www.interconnects.ai/p/6-months-to-live-for-open-models'],
  ['Export licences in China', 'A draft from October would license exports of models above 2 trillion parameters. Weights already published are left out. No final rule was found.', 'ChinaTalk', 'https://www.chinatalk.media/p/mofcoms-new-ai-rules'],
  ['Less compute for Chinese labs', 'Florian Brand sees US chip limits starting to widen the gap in the second or third quarter of 2027.', 'Interconnects', 'https://www.interconnects.ai/p/podcast-21-amazons-ergo-open-model'],
]
export const WATCH = [
  ['January', 'Mistral plans to open the weights of Crashtral, a physics model.', 'Mistral AI', 'https://mistral.ai/news/mistral-crash-dynamics/'],
  ['Early 2027', 'Nvidia plans Nemotron 4 Super, with Ultra to follow.', 'Nvidia', 'https://nvidianews.nvidia.com/news/nvidia-open-models-advance-frontier-for-enterprises-and-industries'],
  ['Early 2027', 'Reflection launches Beam 2.0. Its base weights go to approved partners only.', 'Reflection AI', 'https://reflection.ai/blog/beam2-base-access'],
  ['2 Dec 2027', 'EU rules for high-risk AI begin to apply.', 'EUR-Lex', 'https://eur-lex.europa.eu/eli/reg/2026/1744/oj/eng'],
]

// Share of the whole, in percent.
export const USE = [
  ['Tokens on OpenRouter, a week in December 2025', 31, 'OpenRouter', 'https://openrouter.ai/state-of-ai/2026'],
  ['Tokens on OpenRouter, a week in November 2026', 78, 'OpenRouter', 'https://openrouter.ai/state-of-ai/2026'],
  ['Money spent on OpenRouter, about', 25, 'OpenRouter', 'https://openrouter.ai/state-of-ai/2026'],
  ['Tokens used by US companies', 19, 'Menlo Ventures', 'https://menlovc.com/perspective/2026-the-state-of-enterprise-ai/'],
  ['Money spent by US companies', 4, 'Menlo Ventures', 'https://menlovc.com/perspective/2026-the-state-of-enterprise-ai/'],
]
// Pages used in the text itself.
export const MORE = [
  ['METR', 'Time horizon 1.1, January', 'https://metr.org/blog/2026-01-29-time-horizon-1-1/'],
  ['Topfive', 'METR’s 40 hour estimate and its range', 'https://topfive.ai/2026/11/21/metr-time-horizon-40-hours-gpt-6-astra-opus-5-5/'],
  ['Epoch AI', 'Gap between open and closed models', 'https://epoch.ai/data-insights/open-closed-eci-gap'],
  ['Epoch AI', 'GPT-Ada on the capabilities index', 'https://epoch.ai/models/gpt-ada'],
]

// ---- chapters that go with the scenes
// Share of tokens sent by agents on OpenRouter, in percent.
export const SENT = [['November 2025', 19], ['November 2026', 79]]
// [figure, text, source, url, read]
export const FOUND = [
  ['7 April', 'Claude Mythos Preview finds thousands of serious software flaws. Anthropic shares the model only with security partners.', 'Anthropic', A + 'glasswing', 'page'],
  ['20 May', 'OpenAI says an internal model has disproved the unit distance conjecture. Paul Erdős asked how many pairs among a set of points can sit exactly one unit apart. The net in the scene above plays with the same question.', 'OpenAI', 'https://openai.com/index/model-disproves-discrete-geometry-conjecture/', 'extract'],
  ['12 June', 'FrontierMath, one of the hardest mathematics tests for AI, turns out to have errors in 42% of its problems. Epoch AI corrects the test and issues it again.', 'Epoch AI', 'https://epoch.ai/benchmarks/frontiermath-tiers-1-3-v2', 'extract'],
  ['5 December', 'Anthropic and OpenAI say unreleased models helped find weaknesses in some of the cryptography that protects the internet. The newer post-quantum standards hold.', 'Anthropic', A + 'news/joint-statement-cryptography', 'page'],
]
// [what, who, text, days, source, url, read]
export const HELD = [
  ['Claude Fable 5', 'US export controls', 'Offline for 19 days. Back on 1 July.', 19, 'Anthropic', 'https://anthropic.com/news/redeploying-fable-5', 'page'],
  ['The weights of GLM-5.3', 'Z.ai', 'Held for two weeks over safety. Released on 28 August.', 14, 'The New Stack', 'https://thenewstack.io/zai-glm-weights-license/', 'extract'],
  ['Claude Mythos Preview', 'Anthropic', 'Security partners only, since 7 April.', 0, 'Anthropic', A + 'glasswing', 'page'],
  ['Rules for high-risk AI', 'European Union', 'Moved back to 2 December 2027.', 0, 'EUR-Lex', 'https://eur-lex.europa.eu/eli/reg/2026/1744/oj/eng', 'extract'],
  ['One national framework', 'White House', 'Proposed on 20 March. It is not binding.', 0, 'White House', 'https://www.whitehouse.gov/wp-content/uploads/2026/03/03.20.26-National-Policy-Framework-for-Artificial-Intelligence-Legislative-Recommendations.pdf', 'extract'],
  ['Exports of models above 2 trillion parameters', 'China', 'A draft from October asks for a licence. No final rule was found.', 0, 'ChinaTalk', 'https://www.chinatalk.media/p/mofcoms-new-ai-rules', 'extract'],
]
