// Every game on the site, in both languages: title, colour, status, one line, facts, links and media.
// This is the one place to change them. It holds no layout, so any homepage design can read it.
//   title: the name, split where a big heading may break
//   titleZh: the name in Chinese, only where it has one
//   tint: the game's own colour        at: the part of the picture to keep in view when it is cropped
//   video: a clip in Images/web        picture: Images/stage/<id>.webp, small version <id>-t.webp
//   wip: true while the game is in progress
window.GAMES = (function () {
    var ON_STEAM = { en: 'On Steam', zh: '已上线 Steam' };
    var PLAYABLE = { en: 'Playable now', zh: '现在可玩' };
    var WIP = { en: 'In progress', zh: '开发中' };
    var OPEN = { en: 'See the design', zh: '查看设计' };
    var STEAM = { en: 'Steam page', zh: 'Steam 页面' };
    var PLAY = { en: 'Play in browser', zh: '在浏览器中玩' };

    return {
        obf: {
            title: ['Only Boss', 'Fights'], tint: '#c79bff', at: '74% 50%', status: PLAYABLE,
            line: { en: 'One villain, three forms, three fights. Each form tests what the last one taught you.', zh: '一个反派，三种形态，三场战斗。每一场都在检验你上一场学到的东西。' },
            meta: { en: 'Unity 6, DreamLayer Game Jam 2026', zh: 'Unity 6，DreamLayer Game Jam 2026' },
            links: [[OPEN, 'projects/only-boss-fights.html'], [PLAY, 'https://shawn-zhang1.itch.io/only-boss-fights-the-fallen-knight']]
        },
        cg: {
            title: ['Combat', 'Gym'], tint: '#ff7a45', at: '50% 50%', status: WIP, wip: true,
            line: { en: 'Sword in one hand, five magics in the other, and four bosses waiting in their own arenas.', zh: '一手持剑，一手五种魔法，四个 Boss 各自守在自己的场地里。' },
            meta: { en: 'Unreal Engine 5. Arena render with a stand-in boss', zh: 'Unreal Engine 5。场景渲染图，Boss 为临时替身' },
            links: [[OPEN, 'projects/combat-gym.html']]
        },
        bd: {
            title: ['Beamdown'], tint: '#5fdc9a', at: '20% 50%', video: 'bd-overview', status: ON_STEAM,
            line: { en: 'A three-phase first boss that teaches players to attack, dodge and keep their distance.', zh: '三阶段的首个 Boss，教会玩家攻击、闪避和控制距离。' },
            meta: { en: 'Unity, team of 30. Boss combat and UI', zh: 'Unity，30人团队。负责 Boss 战斗与 UI' },
            links: [[OPEN, 'projects/beamdown.html'], [STEAM, 'https://store.steampowered.com/app/3466230/Beamdown/']]
        },
        gs: {
            title: ['Greatsword', 'Combat System'], titleZh: ['大剑', '战斗系统'], tint: '#ff6464', at: '50% 50%', video: 'gs-showcase', status: { en: 'Finished demo', zh: '已完成 Demo' },
            line: { en: 'Six attacks on one stamina bar, so every swing is a risk you chose to take.', zh: '六种攻击共用一条体力，每一刀都是你自己选择的风险。' },
            meta: { en: 'Unreal Engine 5 C++ and GAS, solo, 7 days', zh: 'Unreal Engine 5 C++ 与 GAS，独立完成，7天' },
            links: [[OPEN, 'projects/greatsword.html']]
        },
        ib: {
            title: ['Incremental', 'Blacksmith'], tint: '#ffb04a', at: '50% 60%', status: WIP, wip: true,
            line: { en: 'One smith, one anvil, 1,000,000 swords to forge. About one in a million comes out Mythic.', zh: '一个铁匠，一座铁砧，一百万把剑。大约一百万把里才会出一把神话品质。' },
            meta: { en: 'Unreal Engine 5. Render of an earlier forge', zh: 'Unreal Engine 5。早期版本的锻造间渲染图' },
            links: [[OPEN, 'projects/incremental-blacksmith.html']]
        },
        pm: {
            title: ['Project', 'Mayhem'], tint: '#a58cff', at: '60% 30%', status: WIP, wip: true,
            line: { en: 'A top-down arena roguelite that controls like a MOBA. Click to move, read the fight, react fast.', zh: '俯视角竞技场 Roguelite，操作手感像 MOBA：点击移动，看清局势，快速反应。' },
            meta: { en: 'Unreal Engine 5. Concept render, not gameplay', zh: 'Unreal Engine 5。概念渲染图，非实机画面' },
            links: [[OPEN, 'projects/project-mayhem.html']]
        },
        bob: {
            title: ['Bricks Over', 'Blocks'], tint: '#ffd04a', at: '50% 60%', video: 'bob-gameplay2', status: ON_STEAM,
            line: { en: 'Brick breaker crossed with a platformer. The ball that clears the bricks also breaks your floor.', zh: '弹球与平台跳跃的结合。击碎砖块的球，也会击碎你脚下的地板。' },
            meta: { en: 'Unreal Engine 5, team of 8. IGDA SLC Game of the Year 2025', zh: 'Unreal Engine 5，8人团队。IGDA SLC 2025 年度最佳游戏' },
            links: [[OPEN, 'projects/bricks-over-blocks.html'], [STEAM, 'https://store.steampowered.com/app/3300510/Bricks_Over_Blocks/']]
        },
        hb: {
            title: ['Hampter', 'Ball'], tint: '#5bb4ff', at: '50% 50%', video: 'hb-gameplay', status: PLAYABLE,
            line: { en: 'Eat seeds, gain mass, and knock your rival off the platform before you slim down again.', zh: '吃瓜子增重，在体重掉下去之前把对手撞下平台。' },
            meta: { en: 'Unity, 3-day game jam', zh: 'Unity，3天 Game Jam' },
            links: [[OPEN, 'projects/hampter-ball.html'], [PLAY, 'play.html?game=hampter-ball']]
        },
        dnd: {
            title: ['Dungeons', '& Drinks'], tint: '#ff6fae', at: '80% 40%', status: { en: 'Course project', zh: '课程项目' },
            line: { en: 'A roguelite and a tavern tycoon that feed each other, with an economy balanced tier by tier.', zh: 'Roguelite 与酒馆经营互相喂养，经济系统逐层平衡。' },
            meta: { en: 'Unity mobile, team of 3. Tycoon and event design', zh: 'Unity 手游，3人团队。负责经营与活动系统设计' },
            links: [[OPEN, 'projects/dungeons-and-drinks.html']]
        }
    };
})();
