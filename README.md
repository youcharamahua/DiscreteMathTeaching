# 离散手记 · 离散数学交互教程

[在线学习](https://youcharamahua.github.io/DiscreteMathTeaching/) · [进入题库](https://youcharamahua.github.io/DiscreteMathTeaching/#work) · [做一个实验](https://youcharamahua.github.io/DiscreteMathTeaching/#lab/14.1) · [公式速览](https://youcharamahua.github.io/DiscreteMathTeaching/#formula)

配合陈莉、刘晓霞编著的《离散数学》第 2 版独立编写。全站按书中的章节、印刷页码和章末题号组织，包含 **15 章、67 个学习单元、67 道入门题、67 个互动实验、67 道随堂自测、193 条分节术语和 484 个章末题号**。每节都有例子、适用条件和容易出错的地方。

## 第一次来，先试一题

1. 打开 [1.1 命题及联结词](https://youcharamahua.github.io/DiscreteMathTeaching/#learn/1.1)，判断「如果下雨，就带伞」在哪一天没有兑现。选一个答案后就能看到原因。
2. 点「用这组条件做实验」，真值表会选中题里的情形。先看左边两列的天气和行动，再看第六列的承诺。点最下面一行，试着解释为什么结果变了。
3. 点「回看概念」查符号的读法，再看借书登记的例子。做完 [本节自测](https://youcharamahua.github.io/DiscreteMathTeaching/#learn/1.1/quiz)，可以标记学完进入 1.2，或到 [1-4](https://youcharamahua.github.io/DiscreteMathTeaching/#task/1-4) 练习辨认命题。只有手动标记才会增加学习进度。

后面每节也可以这样学。遇到陌生概念，点入门题旁的「补基础」回看先修小节。入门题和自测分别记录最近一次作答，答错后可从首页或 [收藏与笔记](https://youcharamahua.github.io/DiscreteMathTeaching/#saved) 回到原题，答对后自动移出待复习列表。

![桌面首页，右侧的布尔格展示集合由空集逐步变成全集](docs/home.png)

## 从一个问题开始

- [真值表与范式](https://youcharamahua.github.io/DiscreteMathTeaching/#lab/1.7) 中点选输出格，把真行和假行分别变成主析取、主合取范式。
- [集合运算](https://youcharamahua.github.io/DiscreteMathTeaching/#lab/4.3) 用图显示交、并和差。[关系及其性质](https://youcharamahua.github.io/DiscreteMathTeaching/#learn/5.2) 可以与关系矩阵对照学习。
- [环与理想](https://youcharamahua.github.io/DiscreteMathTeaching/#lab/10.2) 中选择一个模 6 余数，观察它生成的集合对任意环元乘法是否封闭。
- [最小生成树](https://youcharamahua.github.io/DiscreteMathTeaching/#lab/14.1) 中将滑块从 2 移到 3，先猜新边能否选入，再看它是否与前两条边围成圈。
- [Petri 网](https://youcharamahua.github.io/DiscreteMathTeaching/#lab/15.1) 中点击申请、释放，亲手改变标识。接着做 [第 15 章第 4 题](https://youcharamahua.github.io/DiscreteMathTeaching/#task/15-4)，试着解释为什么有些网不会死锁，却仍然不活。

![Kruskal 选边实验，依次显示被拒绝的边与已选权和](docs/lab.png)

## 阅读与练习

用 **Ctrl + K**、**⌘ + K** 或 **/** 搜索术语、公式和题号。用小数点查小节（如 `5.2`），用短横线查题号（如 `12-38` 网格最短路）。先点“给我提示”，再展开知识依据和每个推导步骤。结尾提供答案、核对方式和相关讲义。题库支持按章、标签及掌握状态筛选，也能从筛选结果中随机抽题。

图表可以点开缩放。在 [关系矩阵](https://youcharamahua.github.io/DiscreteMathTeaching/#lab/5.2) 等支持点选的实验里，放大后仍能操作，关掉放大窗也会保留这次更改。较长公式可以横向滚动，带放大提示的公式可以点开单看。页顶可切换组合数的括号与 C 写法。分数采用上下排列，商集和商群等代数记号保留斜线。

<p align="center">
  <img src="docs/exercise.png" alt="二十五点网格最短路习题" width="69%">
  <img src="docs/mobile.png" alt="手机上的第一课与答题反馈" width="25%">
</p>

## 内容索引

| 篇 | 章节 | 学习单元 | 各章题数 | 合计 |
| --- | --- | ---: | --- | ---: |
| [数理逻辑](https://youcharamahua.github.io/DiscreteMathTeaching/#learn/1.1) | 命题、谓词与非经典逻辑 | 18 | 47、22、4 | 73 |
| [集合论](https://youcharamahua.github.io/DiscreteMathTeaching/#learn/4.1) | 集合、关系、函数、粗糙集 | 20 | 47、80、23、6 | 156 |
| [近世代数](https://youcharamahua.github.io/DiscreteMathTeaching/#learn/8.1) | 代数系统、半群与群、环与域、格与布尔代数 | 19 | 23、59、19、50 | 151 |
| [图论](https://youcharamahua.github.io/DiscreteMathTeaching/#learn/12.1) | 图的基本概念、欧拉图与哈密顿图、树与平面图、Petri 网 | 10 | 44、11、35、14 | 104 |

第十五章按一个学习单元编排。484 是章末一级题号的数量。部分同类小问合并讲解或选取代表性推导，算法题以构造、伪代码或可复算方法讲解。内容是独立的题意重述与解法，图按数学关系重新绘制，顶点编号和布局可能与书中不同。未附教材、扫描图或官方答案。

### 读题时请留意

- **3-4** 的第三套三值逻辑按第 84 页表 3.3.3 计算。前页文字对未知值的概括与该表的条件、双条件有出入。
- **5-71** 的 c、d 按所见印刷图得到同一条链。**7-4、7-6** 缺少十一元素论域的划分，题解区分确定结论和依赖划分的结论，并用两种划分验证。**7-5** 依第 178 页定义 7.4.2 比较上下近似集本身。
- **9-27、9-28、9-46、9-52** 依第 213 页算例先施行左边置换。**9-30** 的题面含否定词且未列候选，解答列出全部子群并给出反例。
- **11-43** 说明了原子覆盖的条件。**11-46** 按印刷补表计算，另说明改变表项的影响。
- **13-4** 的 b 图有一处箭头较淡，题解写明采用的方向及反读的后果。**14-3、14-4** 的“某棵”在题面重复，另比较“每棵”的答案。**14-5** 区分全部基本循环与独立循环。
- **15-3、15-10** 所指正文例图在第 342 页。它与习题图 15.1 的 b 图初始令牌不同。**15-9** 明示了奇数分支的两种后继读法。

## 离线和隐私

下载并解压整个项目，保留目录结构，直接用浏览器打开 `index.html`。不需要安装软件或启动服务器。进度、收藏、再练列表和 Markdown 笔记通过浏览器本地存储保存，清空站点数据会删除记录。离线版和在线版的记录各自保存。

“教材对照”显示纸质页码，也可选择自己有权使用的本地 PDF。它只生成本地文件链接，不上传文件。默认正文第 1 页是文件第 9 页，若版本不同可自行改偏移。能否直接跳页取决于浏览器的 PDF 阅读器。

## 维护与复算

网页使用静态 HTML、CSS、JavaScript 与本地字体，适合直接部署到 GitHub Pages。讲义和题库在 `data/`，实验、关系矩阵和题图分别在 `assets/labs.js`、`assets/relations.js` 与 `assets/diagrams.js`。

入门题、先修关系、实验参数和读图提示在 `data/first-steps.js`。以下测试用于维护，不影响日常浏览。第一项使用 Node.js 检查章节、题号、知识点引用、KaTeX 与实验参数。后两项需要已有的 Python、Playwright 与 Chrome，分别验证第一课、错题回练、图表联动及全部 67 组入门题参数，以及桌面和手机宽度下的讲义、题解及关键交互。

```sh
node tests/verify.cjs
python tests/first_steps.py 1420 390 320
python tests/check_ui.py 1420 390 320
```

`tests/` 中另有关系、环、布尔代数、图与树的计算脚本，可分别用 Python 运行。公式渲染依赖 KaTeX，笔记解析使用 markdown-it，图标、脚本和字体的第三方许可见 [vendor](vendor/)。原创代码许可见 [LICENSE](LICENSE)。
