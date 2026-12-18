// Educational content informed by research/parenting-development-review.md.
// These are authored examples, not MAPS questionnaire items or validated outcome scores.
export const SOURCES = [
  {title:'MAPS 养育框架：Parent & Forehand (2017)',url:'https://pmc.ncbi.nlm.nih.gov/articles/PMC5646703/'},
  {title:'埃里克森发展阶段：APA Dictionary',url:'https://dictionary.apa.org/eriksons-eight-stages-of-psychosocial-development'},
  {title:'婴儿回应性：Klein Velderman et al. (2006)',url:'https://pubmed.ncbi.nlm.nih.gov/16756402/'},
  {title:'自主支持：Bindman et al. (2015)',url:'https://pmc.ncbi.nlm.nih.gov/articles/PMC4562792/'},
  {title:'努力与坚持：Gunderson et al. (2013)',url:'https://pmc.ncbi.nlm.nih.gov/articles/PMC3655123/'},
  {title:'青少年自主：Teuber et al. (2022)',url:'https://pmc.ncbi.nlm.nih.gov/articles/PMC9135772/'},
  {title:'自我同一性：Beyers & Goossens (2008)',url:'https://pubmed.ncbi.nlm.nih.gov/17629552/'},
];
export const STAGES = {
  infant:{label:'婴儿期 · 0–1 岁',lens:'trust',note:'信任 vs. 不信任 · 希望。留意孩子发出的信号，给予稳定可靠的安抚。'},
  toddler:{label:'幼儿期 · 1–3 岁',lens:'autonomy',note:'自主 vs. 羞怯/怀疑 · 意志。支持孩子做小选择、自己动手尝试。'},
  preschool:{label:'学龄前 · 3–6 岁',lens:'initiative',note:'主动 vs. 内疚 · 目的。给孩子的想法、游戏和力所能及的小目标留出空间。'},
  school:{label:'学龄期 · 7–11 岁',lens:'industry',note:'勤奋 vs. 自卑 · 能力。给努力、学习和合作留出空间。'},
  teen:{label:'青春期 · 12–18 岁',lens:'identity',note:'自我同一性 vs. 角色混乱 · 忠诚。倾听孩子的兴趣、价值观，以及越来越独立的声音。'},
};
const factor=(id,name,domain,focus)=>({id,name,domain,focus});
export const LENSES = {
 trust:{title:'信任 vs. 不信任',virtue:'希望',source:2,factors:[
  factor('safety','安全感','信任','感到足够安全，愿意来寻求安慰'),
  factor('cues','信号被回应','敏感照护','难受时发出的信号被大人注意到'),
  factor('comfort','获得安抚','共同调节','得到大人的安抚，而不是被要求自己消化情绪'),
  factor('predictability','可预期的照顾','可靠性','体验到平静、能理解的回应'),
  factor('connection','亲密联结','温暖','难受时仍和大人保持联结'),
  factor('exploration','安心探索','安全基地','大人在身边时放心去探索'),
  factor('trust','关系信任','希望','感到大人随时可以依靠') ]},
 autonomy:{title:'自主 vs. 羞怯/怀疑',virtue:'意志',source:3,factors:[
  factor('choice','有支持的选择','自主','做一个小小的、力所能及的选择'),
  factor('independence','自己尝试','意志','在大人支持下，自己完成任务中安全的那一部分'),
  factor('confidence','犯错后的自信','羞怯与怀疑','明白“出了意外”不等于“我是坏孩子”'),
  factor('emotion','情绪支持','共同调节','强烈情绪来袭时得到帮助'),
  factor('boundaries','清楚的界限','规则结构','知道哪条规则依然有效'),
  factor('help','敢于求助','联结','求助时不会被羞辱'),
  factor('trust','关系信任','亲子关系','相信自己会得到尊重和支持') ]},
 initiative:{title:'主动 vs. 内疚',virtue:'目的',source:3,factors:[
  factor('initiative','提出想法','主动','提出一个想法，并被允许去试'),
  factor('curiosity','好奇与探索','目的','受挫之后依然保持好奇'),
  factor('goals','可行的小目标','计划','找到一个足够小、可以去尝试的下一步'),
  factor('confidence','犯错后的自信','内疚','承担责任，但不被羞辱'),
  factor('cooperation','合作游戏','社交参与','也给别人的需要留出空间'),
  factor('emotion','情绪支持','情绪调节','说出并慢慢消化沮丧的感受'),
  factor('help','敢于求助','亲子关系','求助的同时，任务依然是自己的') ]},
 industry:{title:'勤奋 vs. 自卑',virtue:'能力',source:4,factors:[
  factor('competence','胜任感','勤奋','把任务看作可以学会的事，而不是对能力的判决'),
  factor('effort','努力与坚持','练习','在支持下重新面对挑战'),
  factor('strategy','运用策略','解决问题','尝试一个具体的改进方法'),
  factor('mistakes','从错误中学习','自卑','把错误当作有用的信息'),
  factor('cooperation','合作','共同责任','为公平的共同计划出一份力'),
  factor('help','敢于求助','学习支持','知道求助本来就是学习的一部分'),
  factor('belonging','归属感','接纳','感到自己的价值不只在于表现') ]},
 identity:{title:'自我同一性 vs. 角色混乱',virtue:'忠诚',source:6,factors:[
  factor('interests','探索兴趣','同一性探索','考虑一个兴趣，不被强加也不被否定'),
  factor('values','表达价值观','自我定义','说出对自己来说什么最重要'),
  factor('decisions','自主决定','能动性','参与适合年龄的决定'),
  factor('voice','被倾听','支持性','自己的观点被认真、尊重地考虑'),
  factor('belonging','求同存异','接纳','意见不同时依然保持联结'),
  factor('boundaries','协商的界限','责任','理解并参与制定安全或家庭约定'),
  factor('trust','关系信任','亲子关系','遇到困难时敢说出来，不怕被吓唬') ]},
};
export const STYLES = [
 {id:'level1',level:1,name:'高支持型',fullName:'高支持型养育（温暖且有规则）',zh:'高支持型',color:'#58a982',features:['温暖','支持','提前规划','积极强化'],why:'你接纳了孩子的感受，守住了清楚的界限，还给出了下一步。这体现了手册中“温暖且有规则”的高支持型模式。',repair:'界限保持不变，同时给孩子留一个小小的选择。'},
 {id:'level2',level:2,name:'基本稳定型',fullName:'基本稳定型养育',zh:'基本稳定型',color:'#88a58a',features:['温暖','支持','规划不够明确'],why:'这个回应总体友善、可行，但解释和引导少了一些。这体现了手册中的基本稳定型模式。',repair:'补充一个理由和一个具体的下一步，然后平静地坚持执行。'},
 {id:'level3',level:3,name:'摇摆型',fullName:'不一致（摇摆型）养育',zh:'摇摆型',color:'#c79a49',features:['管束松散','说好的界限又改了'],why:'说好的界限在压力下改变了。眼前的冲突也许缓和了，但下一次的规则会变得更难预期。这只是在说明“不一致”这种模式，并不代表对你平时养育方式的判定。',repair:'坦白承认计划变了，然后说明一条你真正能坚持的、合理的界限。'},
 {id:'level4',level:4,name:'高冲突/高控制型',fullName:'敌意或强迫型养育',zh:'高冲突/高控制型',color:'#d5748a',features:['敌意','指责或强迫施压'],why:'指责或施压成了让孩子听话的主要方式。孩子安静下来，可能是因为紧张，而不是理解了。这体现了敌意或强迫型模式。',repair:'先停一停，放低声音，用清楚、非暴力的请求代替指责。'},
 {id:'level5',level:5,name:'高风险伤害型',fullName:'高风险伤害型养育',zh:'高风险伤害型',color:'#b45972',features:['以体罚相威胁','严重恐吓'],why:'用体罚来威胁，会让安全立刻成为首要问题。这是手册中的伤害性示例，不是可以接受的管教方式。',repair:'立刻停止威胁。确保每个人的身体安全，需要的话先离开一下，冷静后再回来，用平和、非暴力的方式立规矩。'},
];
const turn=(speech,choices,focus)=>({speech,choices,focus});
const variant=(name,setting,intro,turns)=>({name,setting,intro,turns});
export const SCENARIOS=[
 {id:'tower',icon:'🧱',variants:{
 early:variant('积木塔倒了','游戏室','一块积木滑了下来，整座塔散落在地毯上。朵朵抬头看着你。',[
 turn('哎呀……我的塔倒了。你能帮帮我吗？', ['“哎呀！我们一起再搭一次吧。第一块你来选。”','“没关系，再试一次，我在这儿呢。”','“我说过要先把这个搭完的，算了，给你拿个新玩具吧。”','“别再弄得乱七八糟了！你从来都不听话。”','“再弄乱一次我就打你。”'],['confidence','initiative','curiosity','help','choice','independence','emotion']),
 turn('要是又倒了怎么办？你能陪着我吗？', ['“我陪着你。你放一块，我帮你扶稳底下。”','“好呀，慢慢来。”','“我说过让你自己试的，不过我还是全帮你搭好吧，免得你又难过。”','“别哼哼唧唧的，好好搭。”','“再哭我就揍你。”'],['goals','help','independence','emotion','trust']),
 turn('这块没倒！我能换个方法试试吗？', ['“你找到了一个稳的位置。说说你的想法，我们来试试。”','“可以，搭得不错。”','“我说过就放这儿的，不过你开心就好，随便放吧。”','“不行，按我说的做。你的主意只会弄得一团糟。”','“不按我说的做，我就打你的手。”'],['initiative','curiosity','confidence','choice','boundaries'])]),
 school:variant('作品散架了','餐桌旁','学校要交的模型，就在装最后一块的时候散架了。',[
 turn('我的模型坏了。我做了一整个下午。', ['“花了那么多工夫，真让人失望。我们先检查哪个部分？”','“真让人沮丧。我们能修好的。”','“我说过要你自己完成的，不过整个作品我现在帮你做了吧。”','“你一开始就该好好做。看看这一团糟。”','“现在不做完，我就打你。”'],['competence','effort','mistakes','help']),
 turn('我觉得是底座太窄了。要是我想错了呢？', ['“这个猜测很有用。我们怎么测试一下更宽的底座？”','“试试看，说不定行。”','“我说过要试试你的想法，算了，我直接挑最简单的办法吧。”','“别瞎猜了，照我说的做就行。”','“再跟我顶嘴，我就扇你。”'],['strategy','competence','effort','help']),
 turn('现在立住了。我能告诉老师我得到了帮助吗？', ['“可以。测试是你做的，求助本来就是学习的一部分。”','“可以，你很努力了。”','“我说过你应该如实说的，不过你就说全是自己做的吧。”','“不行。需要帮忙会显得你没本事。”','“敢跟别人说我帮了你，我就打你。”'],['help','mistakes','belonging','competence'])]),
 teen:variant('项目受挫','书房','一个申请项目在测试时失败了。朵朵合上了电脑。',[
 turn('又失败了。也许我根本不适合做这个。', ['“这件事对你很重要。你希望我只是听你说，还是一起想想下一次怎么测试？”','“真不容易。需要的话我在这儿。”','“我说过要按时完成的，不过你难过的话，申请就别弄了。”','“你在浪费时间。就选我让你选的那个专业。”','“再为这事跟我争，我就打你。”'],['interests','decisions','voice','trust']),
 turn('我还是想试，但我不想你全接手。', ['“这是你的项目。什么样的支持能让你自己做主？”','“好，需要帮忙就告诉我。”','“我说过你来主导的，不过在你不再担心之前，每个决定都由我来做。”','“你没有发言权，我比你懂。”','“敢不听我的安排，我就扇你。”'],['decisions','voice','values','trust']),
 turn('如果这个不行，我们能聊聊换个方向吗？', ['“可以。我们一起看看什么适合你的兴趣，每个选择又需要什么。”','“当然，可以聊。”','“我说过要一起比较的，不过你现在随便选一个吧，这样就不用再讨论了。”','“没什么好讨论的。你的未来我说了算。”','“敢选我不同意的，我就打你。”'],['interests','values','decisions','belonging'])])}},
 {id:'milk',icon:'🥛',variants:{
 infant:variant('杯子打翻了','早餐时','杯子打翻在餐盘上。朵朵吓了一跳，开始哼哼唧唧。',[
 turn('朵朵身体一僵，哼哼着把手伸向你。', ['“我在这儿。”把杯子拿开，平静、轻柔地抚摸朵朵。','“哎呀，没事的。”待在旁边擦干净餐盘。','你开始安抚朵朵，又突然走开，随着哭闹的变化忽冷忽热地回来。','“别吵了！”因为洒了东西责骂朵朵。','“再吵我就揍你。”用体罚来威胁。'],['safety','cues','comfort','connection']),
 turn('朵朵盯着你的手，又哼哼起来。', ['放慢动作，注意到朵朵伸出的手，先停下擦拭去安抚TA。','待在旁边，一边擦完一边轻声说话。','开始安抚，又突然停下，哭声一变就重新开始。','“我说了别哭！”提高嗓门。','威胁说如果再闹就打朵朵。'],['cues','comfort','predictability','trust']),
 turn('朵朵的小手放松下来，看向杯子。', ['安全地扶住杯子，等着看朵朵是伸手要还是转头不要。','轻轻把杯子递过去，待在旁边。','递过杯子，又突然收回，等朵朵哭了再递过去。','“你惹的麻烦够多了。”不理会TA伸出的手。','威胁说再伸手就打朵朵的手。'],['exploration','cues','trust','safety'])]),
 early:variant('牛奶洒了','早餐时','杯子翻了，牛奶在桌上流开。朵朵愣住了。',[
 turn('我把它弄洒了……你生气了吗？', ['“这是个意外。我们去拿块抹布，这一小块你来擦。”','“没关系，我们收拾干净就好。”','“我说过我们一起收拾的，不过你难过的话就不用了。”','“看看你干的好事！你太粗心了。”','“再洒一次我就打你。”'],['confidence','help','goals','emotion','independence']),
 turn('抹布全湿了，我擦不了。', ['“用这个干的角。我先擦一下给你看，然后你来试。”','“给你一块干抹布，再试一次。”','“我说过让你试的，算了，我全擦了吧，不管刚才说的了。”','“连桌子都擦不好！”','“再抱怨我就揍你。”'],['goals','confidence','help','independence']),
 turn('我能再倒一点吗？', ['“可以。我们用小壶。你扶着杯子，跟我一起慢慢倒。”','“可以，我在旁边看着。”','“我说过只倒一点的，不过你想倒多少就倒多少吧，别哭就行。”','“不行，你只会又把事情搞砸。”','“敢碰那个杯子，我就打你的手。”'],['initiative','curiosity','choice','boundaries','confidence'])]),
 school:variant('厨房里的小意外','厨房','朵朵帮忙准备午饭时，水壶滑了一下。',[
 turn('我弄洒了。我只是想帮忙。', ['“谢谢你帮忙。意外总会发生的。我们收拾的时候，怎么让地面保持安全？”','“没关系，我们擦干净就好。”','“我说过大家都要帮忙收拾的，不过你要是抱怨，就不用你了。”','“你在厨房里一点用都没有。出去。”','“再弄乱我就打你。”'],['competence','mistakes','cooperation','belonging']),
 turn('我是先拿毛巾，还是先把杯子挪开？', ['“好问题。我们先把杯子挪开，再把地擦干。”','“先拿毛巾。”','“我说过先挪杯子的，不过随便吧，只要别再讨论了。”','“凭什么要我替你动脑子？”','“再问我就扇你。”'],['strategy','help','cooperation']),
 turn('我能用小一点的壶再倒一次吗？', ['“这个调整听起来很有用。先倒一点点试试，注意握稳。”','“当然，慢慢来。”','“我说过用小壶的，不过你非要的话就用大壶吧。”','“不行。你已经证明你做不到了。”','“敢再试我就打你。”'],['effort','strategy','competence','mistakes'])]),
 teen:variant('在家犯了个错','厨房','朵朵给朋友们准备吃的时候，把饮料洒了。',[
 turn('我会收拾的。别当着大家的面小题大做，好吗？', ['“好。我们先保证地面安全。我走开之前，你还需要什么吗？”','“好，毛巾在这儿。”','“我说过洒了要收拾的，不过你烦的话就先放着吧。”','“就该让你朋友看看你有多不靠谱。”','“再敢这样跟我说话，我就打你。”'],['voice','decisions','belonging','boundaries']),
 turn('我想自己处理，但我还需要一条毛巾。', ['“给你。谢谢你告诉我你需要什么。”','“好，给你。”','“我说过让你自己处理的，不过现在我来接手，这样快点结束。”','“你要是有本事，就不会需要帮忙了。”','“再要别的东西，我就扇你。”'],['decisions','voice','trust']),
 turn('我们能约定一下怎么处理意外，但不要说我粗心吗？', ['“可以。我们可以要求收拾干净，但不给你贴标签。你觉得公平的约定是什么样的？”','“可以，我会更注意自己的用词。”','“我说过要定个约定的，不过你难过的话，所有规矩都不要了吧。”','“轮不到你来教我怎么说话。”','“再挑战我的规矩，我就打你。”'],['values','voice','boundaries','trust'])])}},
 {id:'bed',icon:'🌙',variants:{
 infant:variant('安静的房间','卧室','灯光调暗了。你走向门口时，朵朵开始哼哼唧唧。',[
 turn('朵朵哭了，转向你声音的方向。', ['“我在这儿。”看看TA是否哪里不舒服，用安静、熟悉的方式安抚。','待在旁边，轻声说话，给予安慰。','开始安抚，然后每哭一声就换一种做法。','“别哭了，你真难搞。”','威胁说如果再哭就打朵朵。'],['safety','comfort','cues','connection']),
 turn('你一挪开，朵朵就伸手找你。', ['停下来，注意到TA伸出的手，平静地抱抱TA，回应这个信号。','回到旁边，用温柔的声音说话。','走开，又冲回来，接下来做什么完全没有固定的规律。','“别又开始了！”站在门口大喊。','威胁说再闹就揍朵朵。'],['predictability','cues','trust','comfort']),
 turn('朵朵的小手放松了，过一会儿又动了起来。', ['保持平静、熟悉的安抚方式，留意TA信号的变化。','待在旁边，继续轻柔地安抚。','随着哭闹时起时落，一会儿安抚、一会儿突然走开。','“你得到的关注够多了。”生气地拒绝TA的信号。','威胁说再醒就要体罚。'],['trust','predictability','connection','safety'])]),
 early:variant('再讲一个故事','卧室','故事讲完了。朵朵把书紧紧抱在胸前。',[
 turn('我不困！你能陪着我吗？', ['“你还想多待一会儿。抱一下，然后关灯。选小熊还是小兔子？”','“我陪你抱一下，然后就该睡觉了。”','“我说过现在睡觉的，不过你一直要的话，就晚点睡吧。”','“别再争了，快睡觉！”','“敢下床我就打你。”'],['emotion','goals','choice','boundaries','help']),
 turn('你走了我会觉得孤单。', ['“我听到了。我们选一个陪你的玩具，我等一下会回来轻轻看看你。”','“我就在附近。抱着你的小熊。”','“我说过会回来看你的，不过可能只有你哭得很大声我才来。”','“真荒唐，别像个小宝宝一样。”','“再哭我就揍你。”'],['emotion','confidence','trust','help']),
 turn('明天我们还能这样吗？', ['“可以。讲故事、抱一抱、再来看看你。明天留哪个故事？”','“可以，明天我们再讲一个故事。”','“我说过每天都一样的，不过明天要不要睡觉由你决定。”','“只要你别再这么烦人就行。”','“再问我就扇你。”'],['goals','initiative','choice','boundaries','emotion'])]),
 school:variant('明天好难','卧室','朵朵慢吞吞地收拾书包，时不时瞄一眼时钟。',[
 turn('我睡不着。我担心明天的展示。', ['“我们说说最难的是哪部分。先练一句，然后放松下来准备睡觉。”','“听起来压力很大。我在这儿。”','“我说过要按睡前安排来的，不过你担心的话就熬个通宵吧。”','“你早该准备好的。这都是你自己的错。”','“再抱怨我就打你。”'],['competence','effort','help','belonging']),
 turn('要是我在全班面前全忘了怎么办？', ['“我们做张提示卡，练习怎么用它。忘了一句话，不会抹掉你做的准备。”','“你可以看看笔记。”','“我说过你应该去展示的，不过我会跟学校说你永远不用试了。”','“那大家就都知道你不够努力了。”','“明天敢给我丢脸，我就扇你。”'],['strategy','mistakes','competence','help']),
 turn('你能再听一遍开头吗？', ['“好，再听一遍。我会说说哪里讲得好，然后我们按计划休息。”','“好呀，讲给我听。”','“我说过再听一遍的，不过你想练多久都行，哪怕我们俩都不睡。”','“不行，你在浪费我的时间。”','“再问我就打你。”'],['effort','help','belonging','strategy'])]),
 teen:variant('深夜的分歧','卧室','过了约好的放松时间，朵朵的手机又亮起了一条消息。',[
 turn('我朋友们还在聊。我为什么一定要把手机收起来？', ['“和朋友保持联系很重要，休息也很重要。什么计划能两样都兼顾？”','“我理解。请聊完这段就准备休息吧。”','“我说过手机要收起来的，不过你要是跟我吵，就玩一整晚吧。”','“因为我说了算。你的意见不重要。”','“交出来，不然我打你。”'],['voice','values','decisions','boundaries']),
 turn('感觉你根本不相信我能管好任何事。', ['“我希望你练习自己管理。我们定个计划，再约个时间回顾一下。”','“我是信任你的。我们明天再聊。”','“我说过要定个计划的，不过你难过的话，现在就没有任何限制了。”','“你还没资格让我信任。”','“再质疑我，我就扇你。”'],['decisions','trust','voice','boundaries']),
 turn('周末的截止时间我能提个不同的建议吗？', ['“可以。说说你的想法，以及它怎么保证睡眠。我们一起考虑。”','“可以，我们可以讨论。”','“我说过要讨论的，不过你想什么时候改就什么时候改吧，只要别再说了。”','“不行。规矩我定，你服从。”','“敢改我的规矩，我就打你。”'],['values','decisions','boundaries','belonging'])])}},
 {id:'share',icon:'🧸',variants:{
 early:variant('最心爱的玩具','和小伙伴玩','一个小伙伴伸手去拿朵朵手里的玩具。',[
 turn('那是我的！我还在玩！', ['“你还在玩呢。告诉乐乐，等你玩完这一段就让给他。”','“玩完这一会儿，就让乐乐玩一下。”','“我说过要轮流的，不过分享让你难过的话，你就一直拿着吧。”','“别这么自私，现在就给我。”','“敢攥着不放，我就打你的手。”'],['cooperation','initiative','emotion','boundaries','choice']),
 turn('乐乐抢走了！我要拿回来！', ['“我不会让任何人抢东西。我们去把它要回来，再定个轮流的办法。”','“用嘴说，我在这儿陪你。”','“我说过不许抢的，不过这次你就抢回来吧，别哭了。”','“别哭了，没人想跟你玩。”','“再哭我就揍你。”'],['cooperation','emotion','help','confidence','boundaries']),
 turn('等的时候我能做什么？', ['“选个别的玩具，或者帮忙定个计时器。很快就轮到你了。”','“等的时候先玩这个吧。”','“我说过要等轮到你的，不过你一直要的话，现在就拿去吧。”','“坐下，别烦大家了。”','“再问我就打你。”'],['curiosity','goals','choice','boundaries','cooperation'])]),
 school:variant('团队合作','餐桌旁','两个同学都想做共同模型里的不同部分。',[
 turn('乐乐挑走了好玩的部分，剩下的全让我干。', ['“听起来不太公平。怎么分工你们俩都觉得公平？”','“我们去跟乐乐聊聊，把活儿分一分。”','“我说过要公平分工的，不过你难过的话就别做了。”','“别抱怨了，没人喜欢难相处的队友。”','“再为这事争，我就打你。”'],['cooperation','competence','belonging','help']),
 turn('我不知道怎么说才不会显得刻薄。', ['“试着说事情，不怪乐乐：‘我们能换一部分做吗？’”','“平静地问，我听着。”','“我说过要好好说的，不过干脆直接拿乐乐的那部分吧，更省事。”','“这么大了还不会跟人说话。”','“说错了我就扇你。”'],['strategy','help','cooperation','mistakes']),
 turn('我们定了个新计划。你能帮我看看有没有漏掉什么吗？', ['“好。这个计划是你们一起定的。我们对照任务清单看看。”','“好啊，给我看看计划。”','“我说过要按清单来的，不过不喜欢的就跳过吧。”','“总算弄好了。本来就不该让我帮忙。”','“再要帮忙，我就打你。”'],['cooperation','strategy','competence','help'])]),
 teen:variant('隐私的界限','客厅','朵朵的弟弟妹妹没打招呼就想借TA的外套。',[
 turn('我不想他们不问一声就拿我的东西。', ['“这个界限很合理。怎么让大家都清楚要先问一声？”','“好，我会提醒他们先问。”','“我说过大家都要先问的，不过他们一抱怨就让他们拿吧。”','“你太自私了。你的东西也不全是你的。”','“敢不分享，我就打你。”'],['voice','boundaries','decisions','belonging']),
 turn('有时候借给他们我没意见，我只是想有选择。', ['“那就让“可以”和“不行”都有空间。你会提一个什么样的借用约定？”','“有道理。让他们先问你。”','“我说过你有选择的，不过今天你必须答应，免得他们再闹。”','“在这个家里你没有选择。”','“再说不，我就扇你。”'],['values','decisions','boundaries','trust']),
 turn('能不能把“按时归还、保持干净”也加进去？', ['“可以。把这些要求写进约定里，也听听他们怎么说。”','“可以，这样挺公平。”','“我说过要按时还的，不过一吵起来就别管了。”','“别把什么事都搞得这么复杂。”','“再提你那些规矩，我就打你。”'],['values','voice','boundaries','trust'])])}},
 {id:'store',icon:'🛒',variants:{
 infant:variant('太吵了','超市','一辆购物车哐啷哐啷地经过。朵朵把头从明亮的货架旁转开。',[
 turn('朵朵吓了一跳，哭了起来。', ['“我在这儿。”留意TA的信号，找个安静点的地方停一停。','轻声说话，停下来待在TA身边。','停了一下，然后反复回到嘈杂的地方，朵朵一哭又退回来。','“别在这儿闹！”责骂朵朵。','威胁说再哭就打朵朵。'],['safety','cues','comfort','connection']),
 turn('朵朵又把头转开，小手攥得紧紧的。', ['注意到TA转头的信号，减少周围的刺激，温柔地安抚。','停下购物车，用平静的声音说话。','开始安抚，又突然继续购物，反反复复，没有稳定的回应。','“够了！安静！”提高嗓门。','威胁说再哭就揍朵朵。'],['cues','comfort','predictability','trust']),
 turn('朵朵稍微放松了一点，看向你。', ['保持平静的接触，用能持续回应TA信号的方式结束这次外出。','待在旁边，剩下的路程尽量短一些。','又回到吵闹的货架，每次TA一哼哼就改变计划。','“总算好了，别再闹了。”生气地回应。','威胁说再哭就要惩罚。'],['trust','connection','safety','predictability'])]),
 early:variant('不在清单上','超市','朵朵看到货架上一包颜色鲜艳的零食，伸手就要拿。',[
 turn('我现在就要！求你了！', ['“你真的很想要。它不在我们的清单上。帮我选苹果还是梨？”','“今天不买。来帮我找水果吧。”','“我说过不买零食的，不过你别哭就拿去吧。”','“别给我丢人了！大家都在看。”','“再哭我就打你。”'],['emotion','goals','choice','boundaries','confidence']),
 turn('可是我就想要那个！', ['“我听到了。答案还是不行。我们可以一起找个安静的地方歇一会儿。”','“我知道。我们休息一下吧。”','“我说过只买一包的，不过你还难过的话，再拿一包吧。”','“我才不管你想要什么。安静。”','“再要我就揍你。”'],['emotion','help','boundaries','trust']),
 turn('我能帮忙把苹果装进袋子里吗？', ['“可以。你撑着袋子，我递一个苹果给你。我们一起完成。”','“可以，谢谢你帮忙。”','“我说过只买苹果的，不过你想要什么零食都放进去吧，省得再吵。”','“只要你别再捣乱就行。”','“敢挡我的路，我就打你。”'],['initiative','goals','cooperation','independence','confidence'])]),
 school:variant('购物预算','超市','朵朵拿一包零食的价格和清单上剩下的钱做比较。',[
 turn('这个也能买吗？我觉得钱够。', ['“我们一起算算总数。要买它的话，得放弃什么？”','“也许吧，我们看看价格。”','“我说过要守住预算的，不过你一直要的话，想买什么就买吧。”','“你对钱一点概念都没有，别问了。”','“再为钱跟我争，我就打你。”'],['strategy','competence','cooperation','help']),
 turn('我忘了面包的价格，总数算错了。', ['“能发现这一点很有用。把面包加上，再算一遍。”','“没关系，重新算一下。”','“我说过要核对总数的，不过算了，预算不管了，免得你失望。”','“你连加法都不会。”','“再算错我就扇你。”'],['mistakes','strategy','effort','competence']),
 turn('我们可以选小包装的，这样就不超预算了。', ['“你找到了一个取舍的办法。我们看看剩下的钱够不够买其他东西。”','“好主意，就这么办。”','“我说过选小的，不过你不开心的话，两包都拿吧。”','“我让你买什么就买什么，你的主意没用。”','“敢选别的，我就打你。”'],['competence','strategy','cooperation','belonging'])]),
 teen:variant('花钱上的分歧','超市','朵朵拿着一件为朋友聚会挑的东西。',[
 turn('这个贵一点，但对我很重要。我们能聊聊吗？', ['“跟我说说它为什么重要。然后我们在能花的范围内想办法。”','“当然，你说说看。”','“我说过我们有预算的，不过你难过的话，想拿什么就拿吧。”','“你的想法太蠢了，放回去。”','“敢跟我争，我就打你。”'],['values','voice','decisions','boundaries']),
 turn('差价我可以用自己的钱付。', ['“我们看看价格，还有你要放弃什么。在我们的约定范围内，这可以由你决定。”','“这样可以。看看你有多少钱。”','“我说过差价你自己付的，不过你要是抱怨，我就全包了。”','“你根本没能力决定怎么花钱。”','“再跟我唱反调，我就扇你。”'],['decisions','values','boundaries','trust']),
 turn('你能不同意我的选择，但不要嘲笑它吗？', ['“可以。我可以讨论花费，但不嘲笑对你重要的东西。我们重新来。”','“可以，我会更注意的。”','“我说过要互相尊重地谈，不过为了不吵架，你说什么我都同意。”','“不喜欢我说的话，就别有这么可笑的品味。”','“再挑战我，我就打你。”'],['voice','values','belonging','trust'])])}},
];
const toddlerSpeech = {
    tower:['哎呀……倒了！帮帮我？','你陪我？我来试？','你看！我试这个？'],
    milk:['哎呀……牛奶！你生气了？','湿了！帮我？','我来倒？'],
    bed:['再讲一个！陪我？','不要走……','明天还讲？'],
    share:['我的！该我了！','还给我！帮我！','我能干什么？'],
    store:['要那个！求你了！','可是我想要……','我来帮？'],
  };
const toddlerSupport = {
    tower:['“哎呀。我们再试一次。你挑一块。”','“我陪着你。你把这块放这儿。”','“你做到了。下一块放哪块？”'],
    milk:['“哎呀。抹布在这儿。我们一起擦。”','“这个角是干的。跟我一起擦一下。”','“可以。用小壶，我们一起慢慢倒。”'],
    bed:['“抱一下，然后休息。小熊还是小兔子？”','“我就在附近。抱着小熊，我会来看你。”','“好。讲故事、抱一抱，然后休息。”'],
    share:['“现在你玩，等会儿轮到乐乐。”','“不可以抢。我们去要回来。”','“先玩这个等一等，马上就轮到你了。”'],
    store:['“你想要它。今天不买。苹果还是梨？”','“你难过了，我在这儿。零食还是不买。”','“可以。你撑着袋子，我递苹果。”'],
  };
// Shared settings become separate stage variants with their own prompts and factors.
for (const scenario of SCENARIOS) {
 const base = scenario.variants.early;
 if (!base) continue;
 for (const [stage,lens] of [['toddler','autonomy'],['preschool','initiative']]) {
  const ids = new Set(LENSES[lens].factors.map(f=>f.id));
  scenario.variants[stage] = {...base,turns:base.turns.map((t,i)=>({...t,
   speech:stage==='toddler'?toddlerSpeech[scenario.id][i]:t.speech,
   choices:t.choices.map((choice,j)=>stage==='toddler'&&j===0?toddlerSupport[scenario.id][i]:choice),
   focus:t.focus.filter(id=>ids.has(id))}))};
 }
 delete scenario.variants.early;
}
export function getLens(stage){return STAGES[stage].lens;}
export function getVariant(scenario,stage,name='朵朵') {
 const v=scenario.variants[stage];if(!v)return null;
 return {...v,intro:v.intro.replaceAll('朵朵',name),turns:v.turns.map(t=>({...t,speech:t.speech.replaceAll('朵朵',name),choices:t.choices.map(c=>c.replaceAll('朵朵',name))}))};
}
export function checkpointDirection(styleId,factorId,relevant=true) {
 if(!relevant||!styleId)return {kind:'unshown',label:'未涉及',position:null};
 if(styleId==='level1')return {kind:'supported',label:'有帮助',position:82};
 if(styleId==='level2')return {kind:['safety','connection','belonging','trust','emotion','confidence','voice'].includes(factorId)?'supported':'mixed',label:['safety','connection','belonging','trust','emotion','confidence','voice'].includes(factorId)?'有帮助':'好坏参半',position:['safety','connection','belonging','trust','emotion','confidence','voice'].includes(factorId)?72:52};
 if(styleId==='level3')return {kind:['predictability','boundaries'].includes(factorId)?'strained':'mixed',label:['predictability','boundaries'].includes(factorId)?'受影响':'好坏参半',position:['predictability','boundaries'].includes(factorId)?25:48};
 if(styleId==='level4')return {kind:'strained',label:'受影响',position:24};
 if(styleId==='level5')return {kind:'safety',label:'安全隐患',position:10};
 return {kind:'unshown',label:'未涉及',position:null};
}
export function imaginedPerspective(styleId,lens) {
 const texts={
 trust:['我需要安慰的时候，你就在这儿。','你就在旁边，我还在慢慢平静下来。','我不知道发出信号后会发生什么。','大嗓门让我好害怕。','我需要有人保护我的安全。'],
 autonomy:['我可以试一小部分，而且有人帮我。','试一试感觉还好，不过我还需要一些引导。','我不知道现在该守哪条规矩。','也许一尝试就会挨骂。','我担心自己会受伤。'],
 initiative:['我的想法是受欢迎的，我可以再试一次。','我可以试，但我还在想下一步怎么做。','我一难过，计划就变了。','也许我的想法只会惹麻烦。','我不敢做，也不敢问。'],
 industry:['我可以学会一个方法。犯错不代表我不行。','有人支持我，但我需要一个更清楚的计划。','我不确定大人希望我付出多少努力。','也许犯错就说明我不够好。','我得先感到安全，才能专心学习。'],
 identity:['我可以有自己的看法，同时和你保持亲近。','我感到一些支持，但希望有更多机会解释。','我不确定这个约定能不能一直算数。','好像意见不同就会让我不被接受。','我不敢表达不同意见，也不敢说实话。'],
 };
 const idx=STYLES.findIndex(s=>s.id===styleId);
 return idx<0?'这些话可能会被理解成很多种感受。这个原型还没有对它做出解读。':texts[lens][idx];
}
export function responseExplanation(styleId,lens) {
 const style=STYLES.find(s=>s.id===styleId);
 if(!style)return '这个回应还没有被归类。可以想一想，这些话或做法是否接纳了孩子的感受，并给予了恰当的支持。';
 if(lens==='trust')return ({
  level1:'这个做法注意到了孩子难受的信号，并给予平静、熟悉的支持。“信任”这个视角关注的是及时回应、稳定可靠的照顾。这是对高支持型模式的教育性改编，超出了 MAPS 原本针对婴儿的验证范围。',
  level2:'这个做法给了温暖和就近的安慰，只是对孩子信号的变化关注得少一些。“信任”这个视角关注的是留意孩子的信号，并让支持保持稳定可靠。',
  level3:'安抚和走开随着孩子的哭闹忽来忽去，难以预料。这体现了对信号回应的不一致。婴儿要靠照顾者来获得安慰；哭是一种信号，不是在违反规矩。',
  level4:'愤怒或指责冲着孩子难受的信号而去。这体现了敌意。“信任”这个视角优先考虑安全和敏感的照护，而不是要求婴儿独自消化难受的情绪。',
  level5:'用体罚来威胁，会让安全立刻成为首要问题。婴儿需要保护和及时回应的照顾。这个伤害性示例不是可以接受的安抚或管教方式。',
 })[styleId];
 if(styleId==='level1')return ({
  autonomy:'这个回应把一小部分安全的事情留给朵朵自己做，同时给予支持。“自主”这个视角关注的是孩子能在不被羞辱的情况下尝试和选择。这体现了温暖且有规则的高支持型养育。',
  initiative:'这个回应欢迎孩子的想法，并把下一步变得力所能及。“主动”这个视角关注的是目标感和参与感，而不是把犯错变成内疚。这体现了温暖且有规则的高支持型养育。',
  industry:'这个回应肯定了孩子的努力，并为可行的下一步留出空间。“勤奋”这个视角关注的是培养能力，而不是把犯错等同于不如别人。这体现了温暖且有规则的高支持型养育。',
  identity:'这个回应倾听了孩子的观点，同时保留了一个清楚易懂的约定。“自我同一性”这个视角关注的是孩子的兴趣、价值观和决定，而不是把某种身份强加给孩子。这体现了温暖且有规则的高支持型养育。',
 })[lens];
 return style.why;
}
export function repairSuggestion(styleId,lens) {
 if(lens==='trust')return ({
  level1:'继续回应孩子的信号，让安抚的方式保持平静、熟悉。',
  level2:'停下来看看孩子的信号有没有变化，然后给予稳定的安慰。',
  level3:'放慢节奏，选一种平静、可靠的安抚方式，并继续留意孩子的信号。',
  level4:'放低声音，看看孩子是否哪里不舒服，给予温柔、及时的照顾。',
  level5:'立刻停止威胁，保护孩子的身体安全。如果你感到快要失控，先把婴儿安全地放好，向信任的大人求助，再回来继续照顾。',
 })[styleId] || '留意孩子难受的信号，给予平静、及时的照顾。';
 if(styleId==='level1' && lens==='identity')return '让共同的约定保持清楚，同时邀请孩子提出建议，给独立的看法留出空间。';
 if(styleId==='level1' && lens==='industry')return '肯定孩子的努力，和孩子一起练习一个可行的下一步。';
 return STYLES.find(s=>s.id===styleId)?.repair || '倾听孩子，说明一条合理的界限，再给出一个力所能及的下一步。';
}
