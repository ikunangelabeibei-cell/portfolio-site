// Educational content informed by research/parenting-development-review.md.
// These are authored examples, not MAPS questionnaire items or validated outcome scores.
import { say, follow } from './pronoun.js';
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
  infant:{label:'婴儿期 · 0–1 岁',lens:'trust',note:'这个阶段学的是“信任”。孩子一哭一闹，大人都稳稳地接住，她就知道：这个世界靠得住。'},
  toddler:{label:'幼儿期 · 1–3 岁',lens:'autonomy',note:'这个阶段学的是“自主”。让孩子自己做点小选择、自己动手试，出了错也不羞辱她。'},
  preschool:{label:'学龄前 · 3–6 岁',lens:'initiative',note:'这个阶段学的是“主动”。孩子冒出新点子时，给她空间去玩、去试，定个够得着的小目标。'},
  school:{label:'学龄期 · 7–11 岁',lens:'industry',note:'这个阶段学的是“勤奋”。多看她的努力，陪她学方法，让她知道错了可以再来。'},
  teen:{label:'青春期 · 12–18 岁',lens:'identity',note:'这个阶段学的是“认识自己”。多听她的兴趣和想法，给她越来越多做主的机会。'},
};
const factor=(id,name,domain,focus)=>({id,name,domain,focus});
export const LENSES = {
 trust:{title:'信任 vs. 不信任',virtue:'希望',source:2,factors:[
  factor('safety','安全感','信任','孩子觉得安全，难受时愿意来找你'),
  factor('cues','信号被看见','敏感照护','孩子哭闹、伸手时，大人注意到了'),
  factor('comfort','得到安抚','陪她平静','大人帮她平静下来，不是让她自己扛'),
  factor('predictability','照顾有规律','稳定可靠','大人的反应平和，孩子摸得清'),
  factor('connection','亲近感','温暖','难受的时候，大人还在身边'),
  factor('exploration','放心探索','安全基地','大人在旁边，她就敢去摸摸看看'),
  factor('trust','信任大人','希望','孩子觉得，需要时大人一定在') ]},
 autonomy:{title:'自主 vs. 羞怯/怀疑',virtue:'意志',source:3,factors:[
  factor('choice','小小选择权','自主','自己做一个简单的小选择'),
  factor('independence','自己动手','意志','在大人帮助下，自己做安全的那一步'),
  factor('confidence','犯错不自卑','羞怯与怀疑','知道闯了祸不等于“我是坏孩子”'),
  factor('emotion','情绪有人接','陪她平静','发脾气、大哭时有人帮她'),
  factor('boundaries','规矩清楚','规则','知道哪条规矩还算数'),
  factor('help','敢开口求助','亲子联结','求助时不会被笑话'),
  factor('trust','信任大人','亲子关系','相信大人会尊重她、帮她') ]},
 initiative:{title:'主动 vs. 内疚',virtue:'目的',source:3,factors:[
  factor('initiative','敢提想法','主动','说出自己的点子，大人让她试'),
  factor('curiosity','保持好奇','目的','受挫以后，还愿意继续探索'),
  factor('goals','小目标','计划','找到一个够得着的下一步'),
  factor('confidence','犯错不自卑','内疚','自己的事自己担，但不被羞辱'),
  factor('cooperation','一起玩','社交','也会顾及别人的需要'),
  factor('emotion','情绪有人接','情绪调节','说出心里的委屈，慢慢消化'),
  factor('help','敢开口求助','亲子关系','请人帮忙，事情还是自己的') ]},
 industry:{title:'勤奋 vs. 自卑',virtue:'能力',source:4,factors:[
  factor('competence','我能学会','勤奋','觉得这件事能学会，不是“我不行”'),
  factor('effort','坚持努力','练习','有人支持，愿意再试一次'),
  factor('strategy','找方法','解决问题','试一个具体的改进办法'),
  factor('mistakes','从错里学','自卑','把错误当成有用的线索'),
  factor('cooperation','合作','共同责任','为公平的分工出一份力'),
  factor('help','敢开口求助','学习支持','知道求助本来就是学习的一部分'),
  factor('belonging','被接纳','接纳','觉得自己被爱，不只因为表现好') ]},
 identity:{title:'自我同一性 vs. 角色混乱',virtue:'忠诚',source:6,factors:[
  factor('interests','探索兴趣','认识自己','自己琢磨一个兴趣，不被逼也不被否定'),
  factor('values','说出看重的','自我定义','讲清楚自己在乎什么'),
  factor('decisions','自己做主','自主','参与适合她年龄的决定'),
  factor('voice','被认真听','支持','她的看法被认真、尊重地对待'),
  factor('belonging','求同存异','接纳','意见不同，关系照样亲'),
  factor('boundaries','商量规矩','责任','一起定安全和家里的约定'),
  factor('trust','信任大人','亲子关系','遇到难事敢说，不怕被吓唬') ]},
};
export const STYLES = [
 {id:'level1',level:1,name:'高支持型',fullName:'高支持型养育（温暖又有规矩）',zh:'高支持型',color:'#58a982',features:['温暖','支持','提前计划','多鼓励'],why:'你先接住了孩子的情绪，规矩也没松，还告诉了她下一步做什么。这就是手册里“温暖又有规矩”的高支持型。',repair:'规矩不变，再给她一个小选择。比如：“今天不买零食。你来挑，买苹果还是梨？”'},
 {id:'level2',level:2,name:'基本稳定型',fullName:'基本稳定型养育',zh:'基本稳定型',color:'#88a58a',features:['温暖','支持','引导不够具体'],why:'这样说很温和，也行得通。只是少了点解释，孩子不太清楚接下来做什么。这是手册里的基本稳定型。',repair:'说清楚为什么，再告诉她下一步做什么，然后温和地坚持。比如：“因为太晚了，所以现在先刷牙。刷完我陪你选一本书。”'},
 {id:'level3',level:3,name:'摇摆型',fullName:'摇摆型养育（规矩说变就变）',zh:'摇摆型',color:'#c79a49',features:['管得松','说好的规矩又改了'],why:'孩子一闹，说好的规矩就改了。眼前是不吵了，可下一次她就摸不清规矩了。这只是说明这一句话，不代表你平时就是这样。',repair:'坦白说刚才改了主意，再定一条你真能做到的规矩。比如：“刚才妈妈心软了。以后说好的事，我们都按说好的来。”'},
 {id:'level4',level:4,name:'高冲突型',fullName:'高冲突型养育（指责或施压）',zh:'高冲突型',color:'#d5748a',features:['指责','吼叫或施压'],why:'这里靠指责和施压让孩子听话。她安静下来，可能是因为害怕，不是因为明白了。这是手册里的高冲突型。',repair:'先停一下，深呼吸，把声音放低。把指责换成一句具体的要求，比如：“我们一起把这里收拾好。”'},
 {id:'level5',level:5,name:'高风险伤害型',fullName:'高风险伤害型养育',zh:'高风险伤害型',color:'#b45972',features:['威胁要打孩子','严重恐吓'],why:'威胁要打孩子，安全就成了头等大事。这是手册里的伤害性例子，不是可以用的管教方法。',repair:'马上停止威胁，先保证大家的安全。如果快控制不住，就先离开一会儿。等平静了再回来，好好说规矩，比如：“我刚才太生气了。我们重新说。”'},
];
const turn=(speech,choices,focus)=>({speech,choices,focus});
const variant=(name,setting,intro,turns)=>({name,setting,intro,turns});
export const SCENARIOS=[
 {id:'tower',icon:'🧱',variants:{
 early:variant('积木塔倒了','游戏室','一块积木滑下来，整座塔哗啦散在地毯上。朵朵抬头看着你。',[
 turn('哎呀……我的塔倒了。你帮帮我好不好？', ['“哎呀，倒啦！我们一起再搭一次吧。第一块你来选。”','“没事没事，再来一次，妈妈在这儿呢。”','“说好先把这个搭完的……算了算了，给你拿个新玩具吧。”','“又弄得乱七八糟！你从来都不听话。”','“再弄乱一次，看我不打你。”'],['confidence','initiative','curiosity','help','choice','independence','emotion']),
 turn('要是又倒了怎么办？你陪着我好吗？', ['“妈妈陪着你。你放一块，我帮你扶着底下。”','“好呀，慢慢来。”','“说好让你自己搭的……算了，我全帮你搭好吧，省得你又哭。”','“别哼哼唧唧的，好好搭！”','“再哭我就揍你。”'],['goals','help','independence','emotion','trust']),
 turn('这块没倒！我能换个办法试试吗？', ['“你找到一个稳的地方啦。说说你的办法，我们试试看。”','“可以呀，搭得不错。”','“说好放这儿的……算了，你高兴放哪儿就放哪儿吧。”','“不行，听我的。你的主意只会搞得一团糟。”','“不听我的，我就打你手。”'],['initiative','curiosity','confidence','choice','boundaries'])]),
 school:variant('手工作品散架了','餐桌旁','明天要交的手工模型，装最后一块时散架了。',[
 turn('我的模型坏了。我做了一下午呢。', ['“忙了一下午，肯定特别失望。我们先看看哪儿出了问题？”','“真气人。没事，能修好的。”','“说好你自己做的……算了，我全帮你做了吧。”','“早让你认真做！看看你弄的这一摊。”','“今天做不完，我就打你。”'],['competence','effort','mistakes','help']),
 turn('我觉得是底座太窄了。万一我想错了呢？', ['“这个猜得有道理。我们怎么试试宽一点的底座？”','“试试呗，说不定就行了。”','“说好试试你的办法……算了，我直接用最省事的办法吧。”','“别瞎猜了，照我说的做就行。”','“再顶嘴，我就扇你。”'],['strategy','competence','effort','help']),
 turn('现在立住了！我能跟老师说你帮了我吗？', ['“当然可以。是你自己试出来的，求助本来就是学习的一部分。”','“可以，你很努力了。”','“说好要实话实说的……算了，你就说全是自己做的吧。”','“不行。说要人帮忙，显得你很没用。”','“敢跟别人说我帮了你，我就打你。”'],['help','mistakes','belonging','competence'])]),
 teen:variant('项目又失败了','书房','申请要用的项目，测试又没通过。朵朵啪地合上了电脑。',[
 turn('又失败了。也许我根本就不是这块料。', ['“看得出这件事对你很重要。你想让我先听你说说，还是一起想想下次怎么测？”','“真不容易。需要我的话，我就在这儿。”','“说好要按时交的……算了，你这么难受，干脆别申请了。”','“你就是在浪费时间。就报我给你选的专业。”','“再为这事跟我吵，我就打你。”'],['interests','decisions','voice','trust']),
 turn('我还是想试，但不想你全包了。', ['“这是你的项目。你希望我怎么帮，又不抢你的主导？”','“好，需要帮忙就说。”','“说好你来主导的……算了，在你不焦虑之前，都由我来定。”','“你没资格说了算，我比你懂。”','“敢不听我的安排，我就扇你。”'],['decisions','voice','values','trust']),
 turn('如果这个真不行，我们能聊聊换个方向吗？', ['“可以。我们一起看看什么适合你的兴趣，每条路又需要准备什么。”','“当然可以，我们聊聊。”','“说好一起比较的……算了，你随便挑一个吧，别再讨论了。”','“没什么好聊的。你的将来我说了算。”','“敢选我不同意的，我就打你。”'],['interests','values','decisions','belonging'])])}},
 {id:'milk',icon:'🥛',variants:{
 infant:variant('杯子打翻了','吃早饭','杯子翻倒在餐盘上。朵朵吓了一跳，开始哼哼唧唧。',[
 turn('朵朵身子一僵，哼哼着朝你伸出手。', ['“妈妈在。”先把杯子拿开，再轻轻摸摸朵朵。','“哎呀，没事没事。”待在旁边，擦干净餐盘。','你刚开始哄朵朵，又突然走开。她哭声一变，你又回来，忽冷忽热。','“别吵了！”因为洒了东西骂朵朵。','“再吵我就揍你。”威胁要打她。'],['safety','cues','comfort','connection']),
 turn('朵朵盯着你的手，又哼哼起来。', ['放慢动作。看到她伸手，就先停下擦桌子，抱抱她。','待在她身边，一边擦一边轻声说话。','哄一会儿就停，她哭声一变，又重新哄。','“说了别哭！”提高嗓门。','威胁说再闹就打朵朵。'],['cues','comfort','predictability','trust']),
 turn('朵朵的小手松开了，看向杯子。', ['帮她稳稳扶住杯子，等着看她是伸手要，还是扭头不要。','轻轻把杯子递给她，待在旁边。','递过杯子又突然收回，等她哭了再递过去。','“你惹的麻烦还不够多吗？”不理她伸出的手。','威胁说再伸手就打朵朵的手。'],['exploration','cues','trust','safety'])]),
 early:variant('牛奶洒了','吃早饭','杯子一歪，牛奶流了一桌子。朵朵一下子愣住了。',[
 turn('我把牛奶弄洒了……你生气了吗？', ['“不小心洒的，没关系。我们去拿块抹布，这一小块你来擦。”','“没事，我们擦干净就好。”','“说好一起收拾的……算了，你不开心就别擦了。”','“看看你干的好事！怎么这么不小心！”','“再洒一次，我就打你。”'],['confidence','help','goals','emotion','independence']),
 turn('抹布全湿了，我擦不干净。', ['“用这个干的角。我先擦一下给你看，然后你来。”','“给你一块干抹布，再试试。”','“说好让你试的……算了，我全擦了吧。”','“连个桌子都擦不好！”','“再抱怨，我就揍你。”'],['goals','confidence','help','independence']),
 turn('我能再倒一点吗？', ['“可以。用小壶倒。你扶着杯子，我们一起慢慢倒。”','“可以，我在旁边看着。”','“说好只倒一点的……算了，想倒多少倒多少吧，别哭就行。”','“不行，你只会再弄砸。”','“敢碰那个杯子，我就打你手。”'],['initiative','curiosity','choice','boundaries','confidence'])]),
 school:variant('厨房里的小意外','厨房','朵朵帮忙做午饭，水壶一滑，水洒了一地。',[
 turn('我弄洒了。我只是想帮忙。', ['“谢谢你来帮忙。谁都会有失手的时候。收拾的时候，怎么才能不让人滑倒？”','“没关系，我们擦干净就好。”','“说好大家一起收拾的……算了，你嫌烦就不用你了。”','“你在厨房里就是帮倒忙。出去。”','“再弄乱，我就打你。”'],['competence','mistakes','cooperation','belonging']),
 turn('我是先拿毛巾，还是先把杯子挪开？', ['“问得好。先把杯子挪开，再把地擦干。”','“先拿毛巾吧。”','“说好先挪杯子的……随便吧，别再问了。”','“什么都要我替你想？”','“再问，我就扇你。”'],['strategy','help','cooperation']),
 turn('我能用小一点的壶再倒一次吗？', ['“这个办法好。先倒一点点试试，手握稳。”','“当然可以，慢慢来。”','“说好用小壶的……算了，你非要就用大的吧。”','“不行。你已经证明了你做不到。”','“敢再试，我就打你。”'],['effort','strategy','competence','mistakes'])]),
 teen:variant('当着朋友出了糗','厨房','朵朵给朋友们准备吃的，不小心把饮料打翻了。',[
 turn('我自己收拾。别当着大家的面说我，好吗？', ['“好。先把地擦了，别让人滑倒。我走开之前，你还需要什么吗？”','“好，毛巾在这儿。”','“说好洒了要收拾的……算了，你烦就先放着吧。”','“正好让你朋友看看你有多靠不住。”','“再敢这么跟我说话，我就打你。”'],['voice','decisions','belonging','boundaries']),
 turn('我想自己弄，不过还要一条毛巾。', ['“给你。谢谢你告诉我你需要什么。”','“好，给你。”','“说好你自己处理的……算了，我来吧，快点弄完。”','“你要是有本事，就不用找人帮忙了。”','“再要东西，我就扇你。”'],['decisions','voice','trust']),
 turn('以后出了这种事，我们能商量个办法吗？别再说我粗心。', ['“可以。东西要收拾干净，但我不会给你贴标签。你觉得什么样的约定算公平？”','“可以，我以后说话注意点。”','“说好要定个约定的……算了，你不高兴的话，什么规矩都不要了。”','“轮不到你教我怎么说话。”','“再挑战我的规矩，我就打你。”'],['values','voice','boundaries','trust'])])}},
 {id:'bed',icon:'🌙',variants:{
 infant:variant('哄睡','卧室','灯光调暗了。你刚走到门口，朵朵就开始哼哼唧唧。',[
 turn('朵朵哭了，转头找你的声音。', ['“妈妈在。”看看她哪里不舒服，用平常熟悉的方式哄她。','待在她身边，轻声说话，安慰她。','开始哄她，可她每哭一声，你就换一种哄法。','“别哭了，你怎么这么难带。”','威胁说再哭就打朵朵。'],['safety','comfort','cues','connection']),
 turn('你一挪开，朵朵就伸手找你。', ['停下来，看到她伸出的小手。平静地抱抱她，回应她。','回到她身边，用温柔的声音和她说话。','走开，又冲回来，每次做法都不一样。','“又来了！”站在门口大喊。','威胁说再闹就揍朵朵。'],['predictability','cues','trust','comfort']),
 turn('朵朵的小手松开了，过一会儿又动了起来。', ['继续用平静、熟悉的方式哄她，留意她的小动作。','待在身边，继续轻轻地哄。','她一闹你就哄，一停你就突然走开，反反复复。','“我陪你陪得够多了。”生气地不理她。','威胁说再醒就要打她。'],['trust','predictability','connection','safety'])]),
 early:variant('再讲一个故事','卧室','故事讲完了。朵朵把书紧紧抱在怀里。',[
 turn('我不困！你陪着我好不好？', ['“你还想再玩一会儿。我们抱一抱，然后关灯。今晚陪你的是小熊还是小兔子？”','“妈妈陪你抱一下，然后就要睡觉啦。”','“说好现在睡觉的……算了，你非要的话就晚点睡吧。”','“别闹了，赶紧睡觉！”','“敢下床，我就打你。”'],['emotion','goals','choice','boundaries','help']),
 turn('你走了，我一个人好孤单。', ['“妈妈知道了。我们挑一个玩具陪你，等一下我会轻轻进来看看你。”','“妈妈就在外面。抱着你的小熊吧。”','“说好会来看你的……不过你哭得够大声我才来。”','“真是的，别像个小宝宝一样。”','“再哭，我就揍你。”'],['emotion','confidence','trust','help']),
 turn('明天还能这样吗？', ['“可以呀。讲故事、抱一抱，再来看看你。明天想听哪个故事？”','“可以，明天再给你讲一个。”','“说好每天都一样的……算了，明天睡不睡你自己定吧。”','“只要你别这么烦人就行。”','“再问，我就扇你。”'],['goals','initiative','choice','boundaries','emotion'])]),
 school:variant('明天要上台','卧室','朵朵慢吞吞地收拾书包，时不时瞄一眼钟。',[
 turn('我睡不着。我好担心明天的发言。', ['“我们先说说，最担心的是哪部分？练一句就好，然后准备睡觉。”','“听起来压力好大。妈妈在呢。”','“说好按时睡觉的……算了，你这么担心，通宵准备吧。”','“早干嘛去了？这都怪你自己。”','“再抱怨，我就打你。”'],['competence','effort','help','belonging']),
 turn('要是我在全班面前全忘了怎么办？', ['“我们做张提示卡，练练怎么看着它讲。忘一句话，不等于你白准备了。”','“你可以看看稿子。”','“说好你要去讲的……算了，我跟老师说你不用上了。”','“那大家就知道你没好好准备了。”','“明天敢给我丢脸，我就扇你。”'],['strategy','mistakes','competence','help']),
 turn('你能再听一遍开头吗？', ['“好，再听一遍。我说说哪里讲得好，然后我们按时睡觉。”','“好呀，讲给我听听。”','“说好只听一遍的……算了，你想练多久就练多久，咱俩都别睡了。”','“不行，别浪费我时间。”','“再问，我就打你。”'],['effort','help','belonging','strategy'])]),
 teen:variant('深夜还在玩手机','卧室','已经过了说好放下手机的时间，朵朵的手机又亮了。',[
 turn('朋友们还在聊呢。凭什么我非得把手机收起来？', ['“跟朋友聊天很重要，睡觉也很重要。有什么办法两头都顾上？”','“我理解。聊完这几句就准备睡吧。”','“说好要收手机的……算了，你要吵就玩一晚上吧。”','“因为我说了算。你的意见不重要。”','“交出来，不然我打你。”'],['voice','values','decisions','boundaries']),
 turn('感觉你根本不信我能管好自己。', ['“我希望你学着自己管。我们定个计划，过一阵再一起看看效果。”','“我是信你的。明天再聊吧。”','“说好要定计划的……算了，你不高兴的话，以后都不管你了。”','“你还没资格让我信你。”','“再质疑我，我就扇你。”'],['decisions','trust','voice','boundaries']),
 turn('周末放下手机的时间，我能提个不同的方案吗？', ['“可以。说说你的想法，还有怎么保证睡够觉。我们一起商量。”','“可以，我们商量商量。”','“说好要商量的……算了，你想几点就几点吧，别再说了。”','“不行。规矩我定，你照做。”','“敢改我的规矩，我就打你。”'],['values','decisions','boundaries','belonging'])])}},
 {id:'share',icon:'🧸',variants:{
 early:variant('心爱的玩具','和小伙伴玩','一个小伙伴伸手来拿朵朵手里的玩具。',[
 turn('那是我的！我还在玩呢！', ['“你还在玩呢。跟乐乐说：等我玩完这一下，就给你玩。”','“玩完这一会儿，就给乐乐玩一下吧。”','“说好要轮流的……算了，你不想给就一直拿着吧。”','“别这么小气，现在就给他！”','“敢攥着不放，我就打你手。”'],['cooperation','initiative','emotion','boundaries','choice']),
 turn('乐乐抢走了！我要拿回来！', ['“不可以抢东西。我们一起去要回来，再说好怎么轮流。”','“好好跟他说，妈妈在旁边陪你。”','“说好不许抢的……算了，这次你抢回来吧，别哭了。”','“别哭了，再哭没人跟你玩。”','“再哭，我就揍你。”'],['cooperation','emotion','help','confidence','boundaries']),
 turn('等的时候我干什么呀？', ['“你可以挑个别的玩具，或者帮忙定个闹钟。很快就轮到你啦。”','“等的时候先玩这个吧。”','“说好等着轮到你的……算了，你一直要就现在拿去吧。”','“坐好，别烦大家。”','“再问，我就打你。”'],['curiosity','goals','choice','boundaries','cooperation'])]),
 school:variant('小组作业','餐桌旁','朵朵和同学一起做模型，两个人都想做自己喜欢的那部分。',[
 turn('乐乐把好玩的部分挑走了，剩下的全让我干。', ['“听起来是不太公平。怎么分，你们俩都觉得公平？”','“我们去跟乐乐聊聊，重新分一分。”','“说好要公平分工的……算了，你不高兴就别做了。”','“别抱怨了，谁都不喜欢难缠的队友。”','“再为这事吵，我就打你。”'],['cooperation','competence','belonging','help']),
 turn('我不知道怎么说，才不会显得很凶。', ['“只说事情，不怪乐乐。比如：‘我们能换一部分做吗？’”','“好好问他，我听你说说。”','“说好好好商量的……算了，直接把乐乐那部分拿过来吧，省事。”','“这么大了还不会跟人说话。”','“说错了，我就扇你。”'],['strategy','help','cooperation','mistakes']),
 turn('我们定了个新计划。你帮我看看还漏了什么吗？', ['“好。这是你们俩一起定的计划。我们对着任务清单看一遍。”','“好啊，给我看看。”','“说好按清单来的……算了，不想做的就跳过吧。”','“总算弄好了。本来就不该找我帮忙。”','“再找我帮忙，我就打你。”'],['cooperation','strategy','competence','help'])]),
 teen:variant('我的东西我做主','客厅','弟弟妹妹没打招呼，就想拿朵朵的外套穿。',[
 turn('我不想他们不问一声就拿我的东西。', ['“这个要求很合理。怎么让大家都记得先问一声？”','“好，我会提醒他们先问你。”','“说好大家都要先问的……算了，他们一闹就让他们拿吧。”','“你太自私了。你的东西也不全是你的。”','“敢不给，我就打你。”'],['voice','boundaries','decisions','belonging']),
 turn('有时候借给他们也行，我只是想自己做决定。', ['“那就让‘可以’和‘不行’都算数。你想定一个什么样的借东西规矩？”','“有道理。让他们先问过你。”','“说好你自己决定的……算了，今天你必须借，省得他们闹。”','“在这个家里，你没得选。”','“再说不，我就扇你。”'],['values','decisions','boundaries','trust']),
 turn('能不能再加一条：按时还，还要干干净净的？', ['“可以。把这些写进约定里，也听听他们怎么说。”','“可以，这样挺公平的。”','“说好要按时还的……算了，一吵架就别管了。”','“别什么事都搞得这么复杂。”','“再提你那些规矩，我就打你。”'],['values','voice','boundaries','trust'])])}},
 {id:'store',icon:'🛒',variants:{
 infant:variant('超市太吵了','超市','一辆购物车哐啷哐啷地经过。朵朵把头从亮晃晃的货架旁扭开。',[
 turn('朵朵吓了一跳，哭了起来。', ['“妈妈在。”看看她怎么了，找个安静点的地方停一停。','停下来待在她身边，轻声说话。','停一下，又推回吵闹的地方。她一哭，你又退回来，反反复复。','“别在这儿闹！”骂朵朵。','威胁说再哭就打朵朵。'],['safety','cues','comfort','connection']),
 turn('朵朵又把头扭开，小手攥得紧紧的。', ['看到她在扭头，就带她离开吵闹的地方，温柔地哄她。','停下购物车，用平静的声音跟她说话。','哄了一下，又突然接着购物，来来回回没个准。','“够了！安静！”提高嗓门。','威胁说再哭就揍朵朵。'],['cues','comfort','predictability','trust']),
 turn('朵朵慢慢放松了一点，看向你。', ['继续抱着她、陪着她，留意她的反应，早点结束购物。','待在她身边，剩下的东西快点买完。','又推回吵闹的货架，她一哼哼你就改主意。','“总算不闹了，别再来了。”语气很冲。','威胁说再哭就要罚她。'],['trust','connection','safety','predictability'])]),
 early:variant('想要零食','超市','朵朵看见货架上一包花花绿绿的零食，伸手就要拿。',[
 turn('我现在就要！求求你了！', ['“你真的好想要。可它不在我们的购物单上。来帮我挑，买苹果还是梨？”','“今天不买哦。来帮我找水果吧。”','“说好不买零食的……算了，别哭就拿着吧。”','“别给我丢人了！大家都在看。”','“再哭，我就打你。”'],['emotion','goals','choice','boundaries','confidence']),
 turn('可是我就想要那个！', ['“妈妈知道你想要。不过答案还是不买。我们找个安静的地方歇一会儿。”','“我知道。我们先歇一会儿吧。”','“说好只拿一包的……算了，你还哭的话，再拿一包吧。”','“我才不管你想要什么。闭嘴。”','“再要，我就揍你。”'],['emotion','help','boundaries','trust']),
 turn('我能帮忙把苹果装进袋子里吗？', ['“可以呀。你撑着袋子，我一个一个递给你。我们一起装。”','“可以，谢谢你帮忙。”','“说好只买苹果的……算了，你想要什么零食都放进来吧，省得再闹。”','“只要你别再捣乱就行。”','“敢挡我的路，我就打你。”'],['initiative','goals','cooperation','independence','confidence'])]),
 school:variant('算算钱够不够','超市','朵朵拿着一包零食，对比着价格和购物单上剩下的钱。',[
 turn('这个也能买吗？我觉得钱够。', ['“我们一起算算总共多少钱。要买它的话，得少买点什么？”','“也许够，我们看看价格。”','“说好不超预算的……算了，你一直要就买吧。”','“你对钱一点概念都没有，别问了。”','“再为钱跟我吵，我就打你。”'],['strategy','competence','cooperation','help']),
 turn('我忘了算面包，总数算错了。', ['“你自己发现了，这很好。把面包加上，再算一遍。”','“没关系，重新算一下。”','“说好要核对的……算了，预算不管了，省得你失望。”','“连加法都不会。”','“再算错，我就扇你。”'],['mistakes','strategy','effort','competence']),
 turn('我们可以买小包装的，这样就不超了。', ['“你想到了一个取舍的办法。我们看看剩下的钱，够不够买别的。”','“好主意，就这么办。”','“说好买小包的……算了，你不高兴就两包都拿吧。”','“我让你买什么就买什么，你的主意没用。”','“敢挑别的，我就打你。”'],['competence','strategy','cooperation','belonging'])]),
 teen:variant('花钱有分歧','超市','朵朵拿着一样东西，是为朋友聚会挑的。',[
 turn('这个贵一点，但对我很重要。我们能聊聊吗？', ['“跟我说说它为什么重要。然后我们在预算里想想办法。”','“当然，你说说看。”','“说好有预算的……算了，你不高兴就随便拿吧。”','“你这想法太蠢了，放回去。”','“敢跟我争，我就打你。”'],['values','voice','decisions','boundaries']),
 turn('差价我可以用自己的零花钱付。', ['“我们看看价格，还有你要少买什么。在我们说好的范围里，这事你可以自己定。”','“可以呀。看看你有多少钱。”','“说好差价你自己出的……算了，你要抱怨我就全出了。”','“你根本不会花钱。”','“再跟我唱反调，我就扇你。”'],['decisions','values','boundaries','trust']),
 turn('你可以不同意我的选择，但别笑话它，好吗？', ['“好。花多少钱可以商量，但我不该笑话你在乎的东西。我们重新聊。”','“好，我以后注意。”','“说好要好好谈的……算了，为了不吵架，你说什么我都同意。”','“不爱听就别有这么可笑的品味。”','“再挑战我，我就打你。”'],['voice','values','belonging','trust'])])}},
];
const toddlerSpeech = {
    tower:['哎呀……倒了！帮帮我？','你陪我？我来搭？','你看！我试这个？'],
    milk:['哎呀……牛奶！妈妈生气了？','湿了！帮我？','我来倒？'],
    bed:['再讲一个！陪我？','不要走……','明天还讲？'],
    share:['我的！该我玩！','还给我！帮我！','我玩什么呀？'],
    store:['要那个！要嘛！','可是我想要……','我来帮忙？'],
  };
const toddlerSupport = {
    tower:['“哎呀，倒啦。再搭一次。你挑一块。”','“妈妈陪着你。这块放这儿。”','“你搭好啦！下一块放哪块？”'],
    milk:['“哎呀。抹布在这儿，我们一起擦。”','“这个角是干的。跟妈妈擦一下。”','“可以。用小壶，我们一起慢慢倒。”'],
    bed:['“抱一抱，然后睡觉。小熊还是小兔子？”','“妈妈就在外面。抱着小熊，我会来看你。”','“好。讲故事、抱一抱，然后睡觉。”'],
    share:['“你先玩，等会儿轮到乐乐。”','“不可以抢。我们去要回来。”','“先玩这个等一等，马上轮到你。”'],
    store:['“你想要它。今天不买。苹果还是梨？”','“你难过了，妈妈在。零食还是不买。”','“可以。你撑袋子，我递苹果。”'],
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
 if(styleId==='level2')return {kind:['safety','connection','belonging','trust','emotion','confidence','voice'].includes(factorId)?'supported':'mixed',label:['safety','connection','belonging','trust','emotion','confidence','voice'].includes(factorId)?'有帮助':'一般',position:['safety','connection','belonging','trust','emotion','confidence','voice'].includes(factorId)?72:52};
 if(styleId==='level3')return {kind:['predictability','boundaries'].includes(factorId)?'strained':'mixed',label:['predictability','boundaries'].includes(factorId)?'受影响':'一般',position:['predictability','boundaries'].includes(factorId)?25:48};
 if(styleId==='level4')return {kind:'strained',label:'受影响',position:24};
 if(styleId==='level5')return {kind:'safety',label:'有安全风险',position:10};
 return {kind:'unshown',label:'未涉及',position:null};
}
export const imaginedPerspective=(styleId,lens)=>say(imaginedPerspectiveText(styleId,lens));
function imaginedPerspectiveText(styleId,lens) {
 const texts={
 trust:['（想象）我一难受，妈妈就来了。我不怕了。','（想象）妈妈就在旁边，我慢慢安静下来了。','（想象）我哭了，妈妈会来吗？我不知道。','（想象）好大的声音，我好害怕。','（想象）我好害怕，谁来保护我？'],
 autonomy:['我自己来！妈妈在旁边帮我。','妈妈让我自己试，挺好的。可是接下来怎么做呀？','刚才说不行，现在又行了？到底听哪个呀？','我一动手，是不是就要挨骂？','我好怕，我会不会被打？'],
 initiative:['妈妈喜欢我的点子！我还想再试一次。','我可以试试。可是下一步做什么呢？','我一哭，规矩就变了。','是不是我一出主意，就会闯祸？','我不敢动，也不敢问。'],
 industry:['原来有办法。做错了也没关系，我能学会。','妈妈愿意帮我。要是能告诉我先做哪步就好了。','我到底要做到什么程度才行？','做错了，是不是说明我很笨？','我好害怕，根本没法想别的。'],
 identity:['我可以有自己的想法，妈妈也没有生气。','妈妈愿意听，可我还有好多话没说完。','今天说好的事，明天还算数吗？','好像我一不同意，就不被接受了。','我不敢说实话，也不敢说不同意。'],
 };
 const idx=STYLES.findIndex(s=>s.id===styleId);
 return idx<0?'孩子听到这句话，可能会有好几种感受。这个练习还没法替她猜。':texts[lens][idx];
}
export const responseExplanation=(styleId,lens)=>say(responseExplanationText(styleId,lens));
function responseExplanationText(styleId,lens) {
 const style=STYLES.find(s=>s.id===styleId);
 if(!style)return '这个回应还没有归类。可以想一想：这句话接住孩子的情绪了吗？给她需要的帮助了吗？';
 if(lens==='trust')return ({
  level1:'你注意到了孩子难受的信号，用平静、熟悉的方式安抚她。婴儿期最重要的是：及时回应，照顾稳定。这是参考高支持型改编的例子，原始问卷没有在婴儿身上验证过。',
  level2:'你很温柔，也在身边安慰她。只是没太留意她信号的变化。婴儿期最重要的是：看懂她的信号，照顾保持稳定。',
  level3:'一会儿哄，一会儿走开，孩子摸不清。这就是回应不一致。婴儿要靠大人才能平静下来。哭是在求助，不是不听话。',
  level4:'孩子在难受，换来的却是生气和责骂。这就是敌意。婴儿期最需要的是安全和细心照顾，而不是让她自己憋着。',
  level5:'威胁要打孩子，安全就成了头等大事。婴儿需要保护和及时的照顾。这是伤害性的例子，不能用来哄孩子或管孩子。',
 })[styleId];
 if(styleId==='level1')return ({
  autonomy:'你把一小步安全的事交给朵朵自己做，同时在旁边帮她。这个年龄最重要的是：敢尝试、能选择，犯错也不被羞辱。这就是温暖又有规矩的高支持型。',
  initiative:'你接住了孩子的点子，还把下一步变得够得着。这个年龄最重要的是：有目标、敢参与，犯错也不内疚。这就是温暖又有规矩的高支持型。',
  industry:'你看到了孩子的努力，还给了一个能做到的下一步。这个年龄最重要的是：慢慢变能干，犯错不等于“我不如别人”。这就是温暖又有规矩的高支持型。',
  identity:'你认真听了孩子的看法，约定也说得清清楚楚。这个年龄最重要的是：尊重她的兴趣、想法和决定，不替她决定“你该成为谁”。这就是温暖又有规矩的高支持型。',
 })[lens];
 return style.why;
}
export const repairSuggestion=(styleId,lens)=>say(repairSuggestionText(styleId,lens));
function repairSuggestionText(styleId,lens) {
 if(lens==='trust')return ({
  level1:'继续这样做：留意她的信号，用平静、熟悉的方式哄她。',
  level2:'停下来看一看：她是在伸手、扭头，还是越哭越凶？再稳稳地抱住她，轻声说：“妈妈在。”',
  level3:'放慢节奏，只用一种平静的哄法，坚持下去。比如一直轻拍她，小声说：“妈妈在，妈妈在。”',
  level4:'先把声音放低，看看她哪里不舒服。再温柔地抱抱她：“吓到了吧？妈妈在这儿。”',
  level5:'马上停止威胁，先保证宝宝安全。如果你快控制不住了，就把宝宝放进婴儿床，离开房间几分钟，或者找家人帮忙。平静了再回来。',
 })[styleId] || '留意她难受的信号，平静、及时地哄她。';
 if(styleId==='level1' && lens==='identity')return '约定继续说清楚，再请她提自己的方案。比如：“这条规矩你觉得哪里可以改？说说你的办法。”';
 if(styleId==='level1' && lens==='industry')return '先夸她的努力，再陪她练一个能做到的下一步。比如：“你刚才一直没放弃。我们先试试这一步。”';
 return STYLES.find(s=>s.id===styleId)?.repair || '先听她说，再讲一条合理的规矩，然后给一个能做到的下一步。';
}
follow(STAGES,LENSES,STYLES,SCENARIOS);
