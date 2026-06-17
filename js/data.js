/* ============================================================
   data.js — 三十二身分核心数据 + 修习方法内容
   依据《清净道论》《念处经》及 docs/三十二身分修习方法.md 整理
   挂载到 window.K32 全局命名空间
   ============================================================ */
(function (global) {
  "use strict";

  /* ---------- 七组元数据 ---------- */
  var GROUPS = [
    { id: 1, name: "皮肤及附属物", pali: "",color: "var(--g1)" },
    { id: 2, name: "肌肉与结缔组织", pali: "", color: "var(--g2)" },
    { id: 3, name: "内部器官", pali: "", color: "var(--g3)" },
    { id: 4, name: "消化系统与排泄物", pali: "", color: "var(--g4)" },
    { id: 5, name: "体液（一）", pali: "", color: "var(--g5)" },
    { id: 6, name: "体液（二）", pali: "", color: "var(--g6)" },
    { id: 7, name: "关节与排泄物", pali: "", color: "var(--g7)" }
  ];

  /* ---------- 经文原文 ---------- */
  var SUTTA_TEXT =
    "诸比丘！比丘应观察此身，自足跖以上，发之顶端以下，以皮肤为周围，" +
    "充满种种之不净。即：『于此身中有：发、毛、爪、齿、皮、肉、腱、骨、" +
    "骨髓、肾脏、心脏、肝脏、肋膜、脾脏、肺脏、肠、肠间膜、胃中物、粪、" +
    "脑、胆汁、痰、脓、血、汗、脂肪、泪、膏、唾、涕、关节滑液、尿。』";

  /* ---------- 三十二身分 ----------
   * regionId 与 body-diagram.js 中的部位 path 对应
   * color/shape/location/direction/boundary 对应「七把持善巧」
   */
  var PARTS = [
    // 第一组：皮肤及附属物
    { id: 1, name: "发", pali: "Kesā", group: 1, regionId: "hair",
      color: "黑色", shape: "细长丝状", location: "头顶头皮之上", direction: "上方（脐以上）",
      boundary: "发非毛；发根止于头皮之内", contemplation: "观其黑、臭、不净，如枯草覆于头上。" },
    { id: 2, name: "毛", pali: "Lomā", group: 1, regionId: "body-hair",
      color: "褐色", shape: "短细针状", location: "遍布全身皮肤（除掌、跖等无毛处）", direction: "上下皆有",
      boundary: "毛非发；毛短而稀，分布全身", contemplation: "观其稀疏杂生，如野草生于荒地。" },
    { id: 3, name: "爪", pali: "Nakhā", group: 1, regionId: "nails",
      color: "淡白", shape: "薄片弯弧", location: "手足指端", direction: "上下皆有",
      boundary: "爪非齿；附于指端之角质", contemplation: "观其刮剥污垢之器，本不洁净。" },
    { id: 4, name: "齿", pali: "Dantā", group: 1, regionId: "teeth",
      color: "白", shape: "短柱状", location: "口腔上下颌骨之齿槽", direction: "上方（头颈）",
      boundary: "齿非骨；齿根嵌于颌骨", contemplation: "观其咀嚼残食，常有臭秽黏附。" },
    { id: 5, name: "皮", pali: "Taco", group: 1, regionId: "skin",
      color: "黄白", shape: "薄膜包裹全身", location: "包覆身体表面", direction: "周身",
      boundary: "皮为内身之围栅，身分之外围", contemplation: "观皮之下皆为不净，皮唯遮蔽而已。" },

    // 第二组：肌肉与结缔组织
    { id: 6, name: "肉", pali: "Maṃsaṃ", group: 2, regionId: "muscle",
      color: "红色", shape: "束块状", location: "附于全身骨骼之上", direction: "周身",
      boundary: "肉非筋；肉为柔软之赤色组织", contemplation: "观其如肉块、如屠肉，本无可贪。" },
    { id: 7, name: "筋", pali: "Nahārū", group: 2, regionId: "tendons",
      color: "白", shape: "长条索状", location: "连结骨与骨、骨与肉", direction: "周身",
      boundary: "筋非骨；筋为坚韧之白色结缔", contemplation: "观其牵动身体，如绳索系于木偶。" },
    { id: 8, name: "骨", pali: "Aṭṭhīni", group: 2, regionId: "bones",
      color: "白", shape: "长短圆扁不一", location: "全身骨架，头至足", direction: "周身",
      boundary: "骨非筋；骨为坚硬之白色支架", contemplation: "观其如冢间枯骨，堆叠成架。" },
    { id: 9, name: "骨髓", pali: "Aṭṭhimiñjaṃ", group: 2, regionId: "marrow",
      color: "乳白带红", shape: "软膏状", location: "充填于骨之髓腔内", direction: "周身",
      boundary: "骨髓在骨之内，非骨本身", contemplation: "观其藏于骨中，如脂膏填于竹筒。" },
    { id: 10, name: "肾脏", pali: "Vakkāni", group: 2, regionId: "kidneys",
      color: "暗紫红", shape: "扁豆形，成对", location: "腰部脊柱两侧，腹后壁", direction: "下方（脐以下偏上）",
      boundary: "肾非他脏；左右各一，位深", contemplation: "观其过滤秽浊，本为不净之器。" },

    // 第三组：内部器官
    { id: 11, name: "心脏", pali: "Hadayaṃ", group: 3, regionId: "heart",
      color: "深红", shape: "上宽下尖，似倒莲苞", location: "胸腔中部偏左", direction: "上方（脐以上）",
      boundary: "心非肝；居胸腔中央偏左", contemplation: "观其开合，如莲华之开合，不停搏动。" },
    { id: 12, name: "肝脏", pali: "Yakañaṃ", group: 3, regionId: "liver",
      color: "暗红褐", shape: "不规则楔形，右大左小", location: "腹腔右上部，膈之下", direction: "上方（脐以上）",
      boundary: "肝非心；位居右上腹", contemplation: "观其色暗质密，藏血解毒之器。" },
    { id: 13, name: "肋膜", pali: "Kilomakaṃ", group: 3, regionId: "pleura",
      color: "薄膜灰白", shape: "双层薄膜", location: "覆于肺与胸腔内壁", direction: "上方（脐以上）",
      boundary: "肋膜非肺；薄膜包裹肺脏", contemplation: "观其薄如蝉翼，包裹胸腔。" },
    { id: 14, name: "脾脏", pali: "Pihakaṃ", group: 3, regionId: "spleen",
      color: "暗紫", shape: "长椭圆形", location: "腹腔左上部，膈之下", direction: "上方（脐以上）",
      boundary: "脾非肝；位居左上腹", contemplation: "观其质软色暗，藏血滤血之器。" },
    { id: 15, name: "肺脏", pali: "Papphāsā", group: 3, regionId: "lungs",
      color: "淡红灰", shape: "分叶海绵状，左右各一", location: "胸腔两侧，心脏两旁", direction: "上方（脐以上）",
      boundary: "肺非肋膜；两叶包于胸腔", contemplation: "观其如海绵，纳气纳尘，本不洁净。" },

    // 第四组：消化系统与排泄物
    { id: 16, name: "脏腑", pali: "Antaṃ", group: 4, regionId: "intestine",
      color: "粉红", shape: "盘曲长管", location: "腹腔下部，迂回盘绕", direction: "下方（脐以下）",
      boundary: "肠非胃；为消化管之下段", contemplation: "观其盘曲如蛇，内藏屎秽。" },
    { id: 17, name: "肠间膜", pali: "Antaguṇaṃ", group: 4, regionId: "mesentery",
      color: "薄膜灰白", shape: "扇形薄膜", location: "附于肠管，固定肠之位置", direction: "下方（脐以下）",
      boundary: "肠间膜非肠；为系连肠管之膜", contemplation: "观其如网，维系肠管，本为不净。" },
    { id: 18, name: "胃中物", pali: "Udariyaṃ", group: 4, regionId: "stomach-content",
      color: "黄褐", shape: "糜粥状", location: "胃腔之内", direction: "上方（脐以上）",
      boundary: "胃中物在胃之内，非胃本身", contemplation: "观所食之物入胃后化为糜粥，臭秽难闻。" },
    { id: 19, name: "屎", pali: "Karīsaṃ", group: 4, regionId: "feces",
      color: "黄褐", shape: "软块状", location: "大肠与直肠之内", direction: "下方（脐以下）",
      boundary: "屎为消化之残余，在肠末段", contemplation: "观其臭秽，为身所弃，无可贪着。" },
    { id: 20, name: "脑", pali: "Matthaluṅgaṃ", group: 4, regionId: "brain",
      color: "灰白带红", shape: "软皱团块", location: "颅腔之内", direction: "上方（脐以上）",
      boundary: "脑在头骨腔内，非骨髓", contemplation: "观其软如豆腐，藏于颅骨之中。" },

    // 第五组：体液（一）
    { id: 21, name: "胆汁", pali: "Pittaṃ", group: 5, regionId: "bile",
      color: "黄绿", shape: "液体", location: "胆囊与肝胆之内，散布全身", direction: "周身",
      boundary: "胆汁非痰；黄绿色之分泌液", contemplation: "观其苦黄，本为不净之汁。" },
    { id: 22, name: "痰", pali: "Semhaṃ", group: 5, regionId: "phlegm",
      color: "灰白", shape: "黏稠液体", location: "气管、肺、胃之内", direction: "上方为主",
      boundary: "痰非脓；灰白黏稠之分泌", contemplation: "观其黏稠污浊，由身所生之秽液。" },
    { id: 23, name: "脓", pali: "Pubbo", group: 5, regionId: "pus",
      color: "黄白", shape: "脓液", location: "随疮、伤口、炎症处而生", direction: "不定",
      boundary: "脓非血；为炎症溃烂之产物", contemplation: "观其腥臭黄浊，身病之时则见。" },
    { id: 24, name: "血", pali: "Lohitaṃ", group: 5, regionId: "blood",
      color: "红", shape: "液体", location: "周行于血脉之中，遍布全身", direction: "周身",
      boundary: "血非汗；为赤色之循环液", contemplation: "观其腥红，流布全身，本不洁净。" },
    { id: 25, name: "汗", pali: "Sedo", group: 5, regionId: "sweat",
      color: "透明微黄", shape: "液体", location: "由全身皮肤毛孔渗出", direction: "周身",
      boundary: "汗非血；由皮毛孔渗出之液", contemplation: "观其咸臭，由身所分泌，本不净。" },

    // 第六组：体液（二）
    { id: 26, name: "脂肪", pali: "Medo", group: 6, regionId: "fat",
      color: "淡黄", shape: "凝脂块状", location: "皮下、腹腔、脏器周围", direction: "周身",
      boundary: "脂肪非肉；为黄色凝脂组织", contemplation: "观其油腻，裹于皮肉之间。" },
    { id: 27, name: "泪", pali: "Assu", group: 6, regionId: "tears",
      color: "透明", shape: "液体", location: "由眼眶泪腺分泌，行于目中", direction: "上方（头颈）",
      boundary: "泪非汗；由目中分泌", contemplation: "观其咸涩，由目所出，本非清净。" },
    { id: 28, name: "血浆", pali: "Vasā", group: 6, regionId: "lymph",
      color: "乳白带黄", shape: "脂膏状液体", location: "遍布皮下与组织之间", direction: "周身",
      boundary: "血浆非脂肪；为组织间之脂膏液", contemplation: "观其黏滑脂腻，遍布身中。" },
    { id: 29, name: "唾", pali: "Kheḷo", group: 6, regionId: "saliva",
      color: "透明", shape: "黏稠液体", location: "口腔之内，由唾腺分泌", direction: "上方（头颈）",
      boundary: "唾非痰；为口腔之分泌", contemplation: "观其黏滑，润泽口中，本为不净。" },
    { id: 30, name: "鼻液", pali: "Siṅghāṇikā", group: 6, regionId: "mucus",
      color: "透明微黄", shape: "黏稠液体", location: "鼻腔之内", direction: "上方（头颈）",
      boundary: "鼻液非唾；由鼻腔分泌", contemplation: "观其黏浊，由鼻中所出，臭而不净。" },

    // 第七组：关节与排泄物
    { id: 31, name: "关节滑液", pali: "Lasikā", group: 7, regionId: "synovia",
      color: "透明淡黄", shape: "黏滑液体", location: "各关节腔之内", direction: "周身关节",
      boundary: "滑液在关节腔内，非他液", contemplation: "观其滑腻，润于骨节之间。" },
    { id: 32, name: "尿", pali: "Muttaṃ", group: 7, regionId: "urine",
      color: "黄", shape: "液体", location: "膀胱之内", direction: "下方（脐以下）",
      boundary: "尿非屎；为肾脏滤过、膀胱所藏之液", contemplation: "观其黄臭，为身所弃之秽液。" }
  ];

  /* ---------- 修习方法内容（结构化） ---------- */
  var METHOD = {
    overview:
      "「身至念」（Kāyagatāsati）属奢摩他（止）的修习，通过系统观想身体三十二个部分的不净，" +
      "培育禅定，镇伏五盖。以下依《清净道论》整理其修习次第。",

    steps: [
      {
        title: "第一步 · 准备",
        items: [
          { k: "亲近善友", v: "亲近教授业处的阿阇梨（老师），学习业处。" },
          { k: "获取业处", v: "学习七种「把持善巧」与十种「作意善巧」。" },
          { k: "选择静处", v: "去阿练若，或树下，或空闲处，远离干扰。" }
        ]
      },
      {
        title: "第二步 · 七种把持善巧",
        subtitle: "Sattavidha-saṇgrahakovida",
        desc: "初学者掌握、记忆与理解三十二身分的方法，以便在禅修时清晰呈现所缘。",
        items: [
          { k: "以语 Vācasā", v: "百回、千回顺逆背诵名称，如「发、毛、爪、齿、皮……皮、齿、爪、毛、发」，亦可分组顺逆读诵。" },
          { k: "以意 Manasā", v: "熟读之后，以意念默诵。" },
          { k: "以色 Vaṇṇato", v: "确定各部分的颜色，如发黑、骨白、胆汁黄。" },
          { k: "以形 Saṇṭhānato", v: "确定各部分的外形，如发长条、心莲华状。" },
          { k: "以方位 Disato", v: "脐以上为上方，脐以下为下方。" },
          { k: "以处所 Okāsato", v: "确定每个部分具体安放的位置。" },
          { k: "以界限 Paricchedato", v: "确定每部分自身界限及与他部分的分别界限。" }
        ]
      },
      {
        title: "第三步 · 十种作意善巧",
        subtitle: "Dasavidha Manasikārakosalla",
        desc: "正确引导心念，生起禅定的技巧。",
        items: [
          { k: "以次第 Anupubbato", v: "按顺序（发→毛→爪……→尿）依次作意，不可跳跃，如登阶梯。" },
          { k: "不过急 Nātisīghato", v: "不宜过急，否则业处不明了，如急行者不识路。" },
          { k: "不过缓 Nātisaṇikato", v: "不宜过缓，否则耽搁，不能证得殊胜。" },
          { k: "除去散乱 Vikkhepapaṭibāhanato", v: "舍弃散乱于外境的所缘，如行于崖边不可左顾右盼。" },
          { k: "假名超越 Paññattisamatikkamanato", v: "厌恶感明了时，超越「发、毛」等假名，直达其厌恶本质。" },
          { k: "次第撤去 Anupubba-muñcanato", v: "不明显显现的部分可暂时舍去，专注明显者。" },
          { k: "以安止 Appanāto", v: "专注于能令生起安止定（禅那）的部分。" },
          { k: "以三经 Tīhi Suttantehi", v: "依《增上心经》《清凉经》及觉支善巧，平衡精进与定力。" }
        ]
      }
    ],

    nimitta: {
      title: "第四步 · 取相与似相",
      uggaha: {
        name: "取相 Uggaha-nimitta",
        desc: "通过七把持善巧，闭目即能清晰忆念某身分的颜色、形状、方位、处所、界限，此时取相生起。"
      },
      patibhaga: {
        name: "似相 Paṭibhāga-nimitta",
        desc: "取相稳固后继续专注，生起「似相」，如「出云翳之满月」，极其清净、无色无形（仅为心的影像）。依此方能证得近行定与安止定。"
      }
    },

    stages: [
      { name: "遍作修习 Parikamma-bhāvanā", desc: "最初的学习、读诵、取相阶段，令心与业处（不净）连接。" },
      { name: "近行修习 Upacāra-bhāvanā", desc: "似相显现，五盖被镇伏，心以近行定安住于似相，尚未证入禅那。" },
      { name: "安止修习 Appanā-bhāvanā", desc: "继续修习，心证入初禅之安止定。此业处只能证得初禅，因需用「寻」「伺」。" }
    ],

    goals: [
      { k: "止禅目标", v: "观想三十二部分之不净，镇伏五盖（贪欲、瞋恚、昏沉睡眠、掉举后悔、疑），证得初禅。" },
      { k: "观禅基础", v: "以禅定力为基础，修习观禅，观照名色法的无常、苦、无我，导向觉悟。" },
      { k: "具体功德", v: "战胜不乐与乐、怖畏恐惧；忍辱寒热乃至夺命之苦；得证四禅、达六通。" }
    ],

    cautions: [
      { k: "克服怖畏", v: "此为最怖畏之业处。若取相时见恐怖影像，应提念：「此由己想所生，莫恐怖！」安住于业处。" },
      { k: "避免贪欲", v: "不应专对异性身体修习，以免生起贪欲；绝对不应对死者之身修习不净。" },
      { k: "守护似相", v: "似相生起后，须如保护转轮王母胎般精心守护，避免不适当之住所、谈话、食物、威仪等。" },
      { k: "七种适不适", v: "应仔细选择适合自己的修法环境与条件。" },
      { k: "平衡心力", v: "生起强烈厌离心时，修止不应执取此观慧，应继续专注似相；观慧用于破执属观禅。" },
      { k: "病者修习", v: "重病者修习非为厌恶自身，乃为看清不净真相、减轻执著，助康复或平静接受。" }
    ]
  };

  /* ---------- 导出 ---------- */
  global.K32 = {
    PARTS: PARTS,
    GROUPS: GROUPS,
    SUTTA_TEXT: SUTTA_TEXT,
    METHOD: METHOD,
    // 工具方法
    partById: function (id) {
      for (var i = 0; i < PARTS.length; i++) if (PARTS[i].id === id) return PARTS[i];
      return null;
    },
    partsByGroup: function (gid) {
      return PARTS.filter(function (p) { return p.group === gid; });
    },
    groupById: function (gid) {
      for (var i = 0; i < GROUPS.length; i++) if (GROUPS[i].id === gid) return GROUPS[i];
      return null;
    },
    cssVar: function (gid) {
      return "var(--g" + gid + ")";
    }
  };
})(window);
