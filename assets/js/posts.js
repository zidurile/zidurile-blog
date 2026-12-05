/* =========================================================
   zidurile 博客数据文件
   新增 / 编辑 / 删除文章，只需要改这个文件里的 POSTS 数组。
   ========================================================= */

window.SITE = {
  name: "zidurile",
  title: "zidurile",
  tagline: "网络安全 · 电子取证 · 大数据",
  description: "记录网络攻防、电子取证、大数据学习记录",
  avatar: "assets/img/avatar.jpg",
  startDate: "2026-12-03T00:00:00",
  heroSubtitles: [
    "在日志与内存之间寻找真相",
    "记录网络攻防、电子取证与大数据学习",
    "把零散的线索，串成一条时间线",
    "记录学习、复现与一点胡思乱想"
  ],
  email: "1796411259@qq.com",
  social: [
    { icon: "github", label: "GitHub", url: "https://github.com/zidurile" },
    { icon: "mail", label: "邮箱", url: "mailto:1796411259@qq.com" }
  ]
};

window.POSTS = [
  {
    slug: "nowcoder-round-172",
    title: "牛客周赛 Round 172（A~D）",
    date: "2026-12-03",
    category: "算法竞赛",
    tags: ["牛客", "题解", "算法", "动态规划", "字符串", "思维", "数学", "模拟", "矩阵", "奇偶性"],
    excerpt: "牛客周赛 172 的 A~D 题思路与代码，能力有限，暂时还没摸到 E、F，先把这四题的过程记录下来",
    content: `
      <p class="lead">因本人精力和能力实在有限，周赛的题目目前最多只能做到 D 题，等自己能力更强了应该会渐渐进击 E 和 F。此次周赛就先写一个 A~D 的 wp，记录题意、思路和代码。</p>

      <h2>A. qc 的等比数列</h2>
      <p>题目链接：<a href="https://ac.nowcoder.com/acm/contest/144191/A" target="_blank" rel="noopener">牛客网 · Round 172 A</a></p>

      <h3>题意</h3>
      <p>给定两个正整数 <code>a</code>、<code>b</code>，在它们中间填入一个正整数 <code>x</code>，得到 <code>a, x, b</code>。要求每对相邻的数中，较大的数都是较小数的两倍。请计算可以填入的不同正整数 <code>x</code> 的个数。</p>
      <p>输入两个整数 <code>a, b (1 ≤ a, b ≤ 100)</code>，表示两端的数。输出一个整数，表示可以填入的不同正整数个数。</p>
      <p>例如输入 <code>6 6</code>，可以填入 3 或 12，得到 <code>6, 3, 6</code> 或 <code>6, 12, 6</code>，输出 2。输入 <code>3 12</code> 时只有 <code>x = 6</code> 满足两对相邻数的要求，输出 1；输入 <code>3 5</code> 输出 0。</p>

      <h3>思路</h3>
      <p>就是一个很正常的模拟签到题，不过要稍微进行一些分类讨论，判断余数与奇偶。</p>
      <ul>
        <li><strong>a = b 且为偶数</strong>：<code>x</code> 可以取 <code>a/2</code>，也可以取 <code>2a</code>，共 2 种。</li>
        <li><strong>a = b 且为奇数</strong>：<code>x</code> 只能取 <code>2a</code>，共 1 种。</li>
        <li><strong>a ≠ b</strong>：设较大数为 <code>max</code>、较小数为 <code>min</code>。要让两对都满足“大 = 2 × 小”，必须有 <code>max = 4 × min</code>，此时 <code>x = 2 × min</code>，只有 1 种；否则为 0 种。</li>
      </ul>

      <h3>代码</h3>
      <pre><code class="language-cpp">#include&lt;bits/stdc++.h&gt;
using namespace std;
using i64 =long long;
int main(){
    i64 a,b;
    cin&gt;&gt;a&gt;&gt;b;
    if (a==b){
        if (a%2==0){
            cout&lt;&lt;"2";
        }else{
            cout&lt;&lt;"1";
        }
    }else{
        i64 mid,temp;
        if (a&gt;b){
            mid=a/b;
            temp=a%b;
        }else{
            mid=b/a;
            temp=b%a;
        }
        if (temp!=0){
            cout&lt;&lt;"0";
        }else if(mid%2==0&amp;&amp;mid==4){
            cout&lt;&lt;"1";
        }else{
            cout&lt;&lt;"0";
        }
    }
    return 0;
}</code></pre>

      <h2>B. qc 的乘号</h2>
      <p>题目链接：<a href="https://ac.nowcoder.com/acm/contest/144191/B" target="_blank" rel="noopener">牛客网 · Round 172 B</a></p>

      <h3>题意</h3>
      <p>给定一个数字串 <code>s</code>，请在两个相邻数字之间填入一个乘号，将左右两段各读作一个十进制整数。两段都必须非空，允许前导零。请计算有多少个填入位置能使两个整数的乘积为奇数。</p>
      <p>输入一个只包含数字 0 至 9 的字符串 <code>s</code>，其中 <code>2 ≤ len(s) ≤ 2 × 10^5</code>。输出一个整数，表示满足条件的位置数。</p>
      <p>例如输入 <code>10305</code>，两种填法为 <code>1 × 0305</code> 和 <code>103 × 05</code>，输出 2。</p>

      <h3>思路</h3>
      <p>因为允许前导零，如果要算整个数的话，前面有零会很麻烦，所以就直接不管前面的数字了，只单纯判断两个数字的末尾数字是否为奇数，如果是奇数就满足条件。</p>
      <p>两个整数相乘为奇数，当且仅当两个整数都是奇数。假设乘号插在 <code>s[i]</code> 和 <code>s[i+1]</code> 之间，左半段的最后一位是 <code>s[i]</code>，右半段的最后一位固定是 <code>s[n-1]</code>。因此如果整个字符串的最后一位是偶数，答案直接为 0；否则统计所有 <code>i</code> 中 <code>s[i]</code> 为奇数的位置个数即可。这里有一个减少时间复杂度的方法，就是先判断最末尾是否为奇数，如果不是奇数就直接结束。</p>

      <h3>代码</h3>
      <pre><code class="language-cpp">#include&lt;bits/stdc++.h&gt;
using namespace std;
int main(){
    string s;
    cin&gt;&gt;s;
    int ans=0;
    int n=s.size();
    if ((s[n-1]-'0')%2==1){
        for (int i=0;i&lt;n-1;i++){
            if ((s[i]-'0')%2==1){
                ans++;
            }
        }
    } 
    cout&lt;&lt;ans;     
}</code></pre>

      <h2>C. qc 的矩阵</h2>
      <p>题目链接：<a href="https://ac.nowcoder.com/acm/contest/144191/C" target="_blank" rel="noopener">牛客网 · Round 172 C</a></p>

      <h3>题意</h3>
      <p>给定一个 <code>n</code> 行 <code>m</code> 列的矩阵，每个格子中是 0 或 1。你需要选择两个不同的格子，将其中的 0 变成 1、1 变成 0。请计算有多少种选法，能使每一行、每一列中 1 的个数都变成偶数。</p>
      <p>第一行输入两个整数 <code>n, m (1 ≤ n, m ≤ 1000；2 ≤ n × m)</code>，表示矩阵的行数、列数。此后 <code>n</code> 行，第 <code>i</code> 行输入一个长度为 <code>m</code> 的仅包含 0、1 的字符串 <code>s_i</code>，表示矩阵的第 <code>i</code> 行。输出一个整数，表示选法数量。</p>
      <p>例如输入 <code>2 2 / 10 / 01</code>，选择两个 1，或选择两个 0，均能使所有行、列中 1 的个数变成偶数，输出 2。输入 <code>2 1 / 0 / 0</code> 输出 0。</p>

      <h3>思路</h3>
      <p>这道题感觉就非常的牛客了，比较考察思维。因为我们会发现，如果只单纯调整一个 0 或 1，即两个都不在同一行或者同一列，那么这个 0 或 1 所在行和列的奇偶性就会发生改变；如果在同一行或同一列，那么就可以单独让列或行的奇偶性发生变化。那么就可以根据这个性质来进行分类讨论。</p>
      <p><strong>情况 1：两个格子在同一行。</strong>两个格子在同一行，所以这一行的奇偶性改变两次，最终不变；两个不同的列各自改变一次奇偶性。因此要想最终全部变成偶数，原矩阵必须满足：所有行本来就是偶数，且恰好有两列是奇数列。这两列已经确定，但我们可以在任意一行选择这两个格子，答案为 <code>n</code>。</p>
      <p><strong>情况 2：两个格子在同一列。</strong>与情况 1 完全对称。这一列的奇偶性改变两次，最终不变；两个不同的行各自改变一次奇偶性。因此必须满足：恰好有两行是奇数行，所有列本来就是偶数列。两个奇数行已经确定，我们可以在任意一列选择这两个格子，答案为 <code>m</code>。</p>
      <p><strong>情况 3：两个格子既不在同一行，也不在同一列。</strong>此时两个不同的行、两个不同的列各自改变一次奇偶性。因此必须满足：恰好有两行是奇数行，恰好有两列是奇数列。两个奇数行、两个奇数列都已经确定，配对方式有 2 种，答案为 2。</p>
      <p>其余情况无解，输出 0。注意第三种情况不是 4 种：一旦选定两个奇数行和两个奇数列，只有两条对角线式的配对能让每行每列各翻转一次。</p>

      <h3>代码</h3>
      <pre><code class="language-cpp">#include&lt;bits/stdc++.h&gt;
using namespace std;
int main(){
    int n,m;
    cin&gt;&gt;n&gt;&gt;m;
    vector&lt;string&gt; mp(n);
    for (int i=0;i&lt;n;i++){
        cin&gt;&gt;mp[i];
    }
    vector&lt;int&gt; colnum(m);
    vector&lt;int&gt; linnum(n);
    for(int i=0;i&lt;n;i++){
        for(int j=0;j&lt;m;j++){
            if (mp[i][j]=='1'){
                colnum[j]++;
                linnum[i]++;
            }
        }
    }
    int colsum=0,linsum=0;
    for (int i=0;i&lt;m;i++){
        if (colnum[i]%2==1){
            colsum++;
        }
    }
    for(int i=0;i&lt;n;i++){
        if (linnum[i]%2==1){
            linsum++;
        }
    }
    if (colsum==2&amp;&amp;linsum==0){
        cout&lt;&lt;n&lt;&lt;endl;
    }else if(colsum==0&amp;&amp;linsum==2){
        cout&lt;&lt;m&lt;&lt;endl;
    }else if(colsum==2&amp;&amp;linsum==2){
        cout&lt;&lt;"2"&lt;&lt;endl;
    }else{
        cout&lt;&lt;"0"&lt;&lt;endl;
    }
    return 0;
}</code></pre>

      <h2>D. qc 的字符串</h2>
      <p>题目链接：<a href="https://ac.nowcoder.com/acm/contest/144191/D" target="_blank" rel="noopener">牛客网 · Round 172 D</a></p>

      <h3>题意</h3>
      <p>给定一个仅包含小写字母的字符串 <code>s</code>，你需要将整个字符串切成若干个非空连续段，对于每一段，其中出现过的每一种字母都至少出现两次。请计算你最多能将 <code>s</code> 切成多少段；若无合法分法，请输出 -1。</p>
      <p>第一行输入一个整数 <code>n (1 ≤ n ≤ 5000)</code>，表示字符串的长度。第二行输入一个长度为 <code>n</code>、仅包含小写字母的字符串 <code>s</code>。</p>
      <p>例如输入 <code>6 / aabbaa</code>，可以切成 <code>aa, bb, aa</code> 三段，输出 3。输入 <code>6 / aabbab</code> 输出 1。输入 <code>5 / aabcc</code> 输出 -1。</p>

      <h3>思路</h3>
      <p>一开始因为 C 题的缘故，感觉还是考察思维题，没有往动态规划上面想。后来发现，其实就是一个很经典的动态规划题：双层循环加 <code>dp</code> 数组。独特的点在于需要统计区间 <code>[i, j]</code> 内每种字符的数量是否都 ≥ 2，只要满足就可以划分，且 <code>dp[j]</code> 是合法的，就可以进行 <code>dp[i+1] = max(dp[j] + 1, dp[i+1])</code> 的比较。</p>
      <p>设 <code>dp[i]</code> 表示前 <code>i</code> 个字符最多能切成的段数，无法划分时记为负无穷，初始 <code>dp[0] = 0</code>。枚举当前段的起点 <code>j</code>，从 <code>j</code> 开始向右扩展终点 <code>i</code>，同时维护区间中“只出现一次”的字母种类数 <code>once</code>：某个字母第一次出现时 <code>once</code> 加一，第二次出现时 <code>once</code> 减一。当 <code>once == 0</code> 时说明当前区间合法，可以用 <code>dp[j] + 1</code> 更新 <code>dp[i+1]</code>。复杂度 <code>O(n^2)</code>，在 <code>n ≤ 5000</code> 时可以通过。最后 <code>dp[n]</code> 仍为负无穷则输出 -1。</p>

      <h3>代码</h3>
      <pre><code class="language-cpp">#include&lt;bits/stdc++.h&gt;
using namespace std;
const int INF=1e9;
int main(){
    int n;
    string s;
    cin&gt;&gt;n;
    cin&gt;&gt;s;
    vector&lt;int&gt; dp(n+1,-INF);
    dp[0]=0;
    for (int j=0;j&lt;n;j++){
        int once=0;
        int cnt[26]={};
        for(int i=j;i&lt;n;i++){
            cnt[s[i]-'a']++;
            if (cnt[s[i]-'a']==1){
                once++;
            }else if (cnt[s[i]-'a']==2){
                once--;
            }
            if (dp[j]!=-INF&amp;&amp;once==0){
                dp[i+1]=max(dp[i+1],dp[j]+1);
            }
        }
    }
    if (dp[n]!=-INF){
        cout&lt;&lt;dp[n];
    }else{
        cout&lt;&lt;"-1";
    }
    return 0;
}</code></pre>

      <h2>小结</h2>
      <p>A、B 是签到与奇偶性观察，C 考的是把行列翻转拆开分类讨论，D 则是标准的区间 DP。等能力再强一些，再回来补 E、F。</p>
    `
  },
  {
    slug: "nowcoder-monthly-141",
    title: "牛客小白月赛 141（A~C）",
    date: "2026-12-04",
    category: "算法竞赛",
    tags: ["牛客", "题解", "算法", "BFS", "位运算", "思维", "模拟", "奇偶性"],
    excerpt: "牛客小白月赛 141 的 A~C 题思路与代码，从签到模拟到位运算构造，再到带昼夜状态的三维 BFS",
    content: `
      <p class="lead">这次比赛的排名不算理想，感觉月赛的题目目前最多做到 C 题，就先写一个 A~C 的题解，把题意、思路和代码记录下来。</p>

      <figure class="post-figure">
        <img src="assets/img/nowcoder-141-rank.png" width="1498" height="193" loading="lazy" alt="牛客小白月赛 141 排名榜，第 198 名 zidurile，通过 3 题，罚时 82">
        <figcaption>本场排名：第 198 名，通过 3 题，罚时 82</figcaption>
      </figure>

      <h2>A. 竹林系昵称</h2>
      <p>题目链接：<a href="https://ac.nowcoder.com/acm/contest/144700/A" target="_blank" rel="noopener">牛客网 · 小白月赛 141 A</a></p>

      <h3>题意</h3>
      <p>给定 <code>n</code> 个拼音。如果一个字的拼音以 <code>zh</code> 开头，称它为竹系字；如果以 <code>l</code> 开头，称它为林系字。竹林系昵称指的是第一个字为竹系字、第二个字为林系字的两字词语。</p>
      <p>需要从给定的 <code>n</code> 个字中选择两个下标 <code>i, j</code>（<code>1 ≤ i &lt; j ≤ n</code>），要求第 <code>i</code> 个字是竹系字、第 <code>j</code> 个字是林系字，求满足条件的组合数量。</p>
      <p>第一行输入一个正整数 <code>n (1 ≤ n ≤ 100)</code>，此后 <code>n</code> 行每行一个长度不超过 20、仅由小写字母组成的拼音。输出一个整数表示组合数。</p>
      <p>例如输入 <code>zha / lie / zhu / lin / qian / wai / he / xie</code>，满足条件的下标对有 <code>(1,2)</code>、<code>(1,4)</code>、<code>(3,4)</code>，输出 3。</p>

      <h3>思路</h3>
      <p>很正常的签到题，直接双重循环枚举下标对即可。外层找到以 <code>zh</code> 开头的字，内层统计它后面有多少个以 <code>l</code> 开头的字。</p>

      <h3>代码</h3>
      <pre><code class="language-cpp">#include&lt;bits/stdc++.h&gt;
using namespace std;
int main(){
    int n;
    cin&gt;&gt;n;
    vector&lt;string&gt; a(n);
    for (int i=0;i&lt;n;i++){
        cin&gt;&gt;a[i];
    }
    int cnt=0;
    for (int i=0;i&lt;n;i++){
        if(a[i].substr(0,2) =="zh"){
            for(int j=i+1;j&lt;n;j++){
                if (a[j][0]=='l'){
                    cnt++;
                }
            }
        }
    }
    cout&lt;&lt;cnt;
    return 0;
}</code></pre>

      <h2>B. 竹林的竹简</h2>
      <p>题目链接：<a href="https://ac.nowcoder.com/acm/contest/144700/B" target="_blank" rel="noopener">牛客网 · 小白月赛 141 B</a></p>

      <h3>题意</h3>
      <p>有 <code>2 × n</code> 枚竹简，编号为 <code>0, 1, ..., 2n-1</code>，要把它们分成两条长度均为 <code>n</code> 的序列 <code>a</code> 和 <code>b</code>，每个号恰好用一次，要求：</p>
      <ul>
        <li>两个序列都严格递增；</li>
        <li>对每个 <code>i</code>，满足 <code>a_i ⊕ b_i = 1</code>。</li>
      </ul>
      <p>输入一个正整数 <code>n (1 ≤ n ≤ 10⁴)</code>，输出任意一组满足条件的两个序列。</p>

      <h3>思路</h3>
      <p>关键在于异或的性质：如果两个数只差最低位，即 <code>(2i) ⊕ (2i+1) = 1</code>，那么它们正好满足异或为 1。于是把编号两两配对，所有偶数按顺序放进 <code>a</code>，所有奇数按顺序放进 <code>b</code>，两个序列都严格递增，每个位置上的异或也都为 1。</p>

      <h3>代码</h3>
      <pre><code class="language-cpp">#include &lt;bits/stdc++.h&gt;
using namespace std;
int main() {
    int n;
    cin &gt;&gt; n;
    for (int i = 0; i &lt; n; i++) {
        cout &lt;&lt; 2 * i &lt;&lt; " ";
    }
    cout &lt;&lt; '\\n';
    for (int i = 0; i &lt; n; i++) {
        cout &lt;&lt; 2 * i + 1 &lt;&lt; " ";
    }
    cout &lt;&lt; '\\n';
    return 0;
}</code></pre>

      <h2>C. 梦境地图</h2>
      <p>题目链接：<a href="https://ac.nowcoder.com/acm/contest/144700/C" target="_blank" rel="noopener">牛客网 · 小白月赛 141 C</a></p>

      <h3>题意</h3>
      <p>给定一个 <code>n</code> 行 <code>m</code> 列的网格，每个格子是以下字符之一：</p>
      <ul>
        <li><code>S</code>、<code>E</code>：起点、出口，两种状态下均可通过；</li>
        <li><code>.</code>：普通区域，两种状态下均可通过；</li>
        <li><code>0</code>：仅白日状态下可通过；</li>
        <li><code>1</code>：仅黑夜状态下可通过；</li>
        <li><code>#</code>：障碍物，任何状态下都不可通过。</li>
      </ul>
      <p>初始时处于白日、位于起点。每次行动前，状态都会从白日切换为黑夜或从黑夜切换为白日。每次行动耗时 1 分钟，可以向上、下、左、右移动一格，也可以原地等待。移动时只要求目标格在切换后的状态下可通过，等待时当前格必须在切换后的状态下可通过。求到达出口的最少时间，无法到达输出 -1。</p>
      <p>第一行输入数据组数 <code>T (1 ≤ T ≤ 100)</code>，每组第一行输入 <code>n, m (1 ≤ n, m ≤ 1000；2 ≤ n × m)</code>，此后 <code>n</code> 行每行一个长度为 <code>m</code> 的字符串。保证地图中恰有一个 <code>S</code> 和一个 <code>E</code>，且单个测试文件 <code>n × m</code> 之和不超过 <code>10⁶</code>。</p>

      <h3>思路</h3>
      <p>这题难度比前两题高一个量级。求最短路径，自然想到 BFS，但它和普通 BFS 不同的是每个格子有两种状态：白天和黑夜。因此 <code>dist</code> 不能只开二维，而要开三维 <code>dist[x][y][state]</code>，其中 <code>state</code> 表示当前处于哪种状态。</p>
      <p>用结构体 <code>node</code> 记录 <code>x, y, state</code> 入队。每次从队列取出一个状态，下一步的状态一定是 <code>state ^ 1</code>，时间加一。方向数组加入原地等待（<code>dx = dy = 0</code>），然后依次判断是否越界、是否为墙、目标格在当前切换后的状态下是否可通过、该状态是否访问过，其余与普通 BFS 一致。第一次到达出口的时间就是答案，若队列为空仍未到达则输出 -1。</p>

      <h3>代码</h3>
      <pre><code class="language-cpp">#include&lt;bits/stdc++.h&gt;
using namespace std;
struct node{
    int x,y;
    int state;
};
int dx[]={-1,1,0,0,0};
int dy[]={0,0,1,-1,0};
int main(){
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int t;
    cin&gt;&gt;t;
    while(t--){
        int n,m;
        cin&gt;&gt;n&gt;&gt;m;
        vector&lt;string&gt; g(n);
        int sx=0,sy=0;
        int ex=0,ey=0;
        for (int i=0;i&lt;n;i++){
            cin&gt;&gt;g[i];
            for(int j=0;j&lt;m;j++){
                if (g[i][j]=='S'){
                    sx=i;
                    sy=j;
                }
                if (g[i][j]=='E'){
                    ex=i;
                    ey=j;
                }
            }
        }
        vector&lt;vector&lt;vector&lt;int&gt;&gt;&gt; dist(n,vector&lt;vector&lt;int&gt;&gt;(m,vector&lt;int&gt;(2,-1)));
        queue&lt;node&gt; q;
        q.push({sx,sy,0});
        dist[sx][sy][0]=0;
        int ans=-1;
        while(!q.empty()){
            node cur=q.front();
            q.pop();
            int x=cur.x;
            int y=cur.y;
            int state=cur.state;
            int nextstate=state^1;
            int nexttime=dist[x][y][state]+1;
            for(int k=0;k&lt;5;k++){
                int nx,ny;
                nx=x+dx[k];
                ny=y+dy[k];
                if (nx&lt;0||nx&gt;=n||ny&lt;0||ny&gt;=m){
                    continue;
                }
                char c=g[nx][ny];
                if (c=='#'){
                    continue;
                }
                if (c=='0'&amp;&amp;nextstate!=0){
                    continue;
                }
                if (c=='1'&amp;&amp;nextstate!=1){
                    continue;
                }
                if (dist[nx][ny][nextstate]!=-1){
                    continue;
                }
                dist[nx][ny][nextstate]=nexttime;
                if (nx==ex&amp;&amp;ny==ey){
                    ans=nexttime;
                    break;
                }
                q.push({nx,ny,nextstate});
            }
            if (ans!=-1){
                break;
            }
        }
        cout&lt;&lt;ans&lt;&lt;endl;
    }
    return 0;
}</code></pre>

      <h2>小结</h2>
      <p>A 是签到模拟，B 考的是异或与构造的观察，C 则是把状态并入搜索维度后的三维 BFS。先把白天的状态当作起点，每次行动前状态取反，剩下的就是标准最短路径。</p>
    `
  },

  {
    slug: "moectf-web-writeup",
    title: "MoeCTF Web 全解",
    date: "2026-12-05",
    category: "CTF 题解",
    tags: ["MoeCTF", "CTF", "Web", "题解", "Flask", "AES", "WebSocket", "Python"],
    excerpt: "MoeCTF Web 方向五道题的完整记录：静态源码里的 flag、Flask session 弱密钥伪造、前端 AES-GCM 密文爆破，以及用 HTTP pipelining 一次性打满聊天室",
    content: `
      <p class="lead">MoeCTF 的 Web 方向五道题，从最朴素的「右键查看源码」到 Flask session 伪造、前端加密数据爆破，再到用 HTTP pipelining 把聊天室一次打满。下面按题目顺序记录每道题的思路和踩过的坑。</p>

      <h2>查分系统</h2>

      <figure class="post-figure">
        <img src="assets/img/moectf/moectf-01.png" width="2307" height="1125" loading="lazy" alt="查分系统题目页面">
      </figure>

      <p>既然说是静态网站 那信息就全在html里了 直接f12看源码 搜索flag</p>

      <figure class="post-figure">
        <img src="assets/img/moectf/moectf-02.png" width="1623" height="618" loading="lazy" alt="F12 查看页面源码，注释里就是 flag">
      </figure>

      <p>然后就找到了flag</p>

      <p class="flag">moectf{y0u_c@n_reAd_th3_h+nn1}</p>

      <h2>入门指北</h2>

      <p>跟查分系统是同样的题目 不多说</p>

      <figure class="post-figure">
        <img src="assets/img/moectf/moectf-03.png" width="1540" height="679" loading="lazy" alt="入门指北题目页面">
      </figure>

      <figure class="post-figure">
        <img src="assets/img/moectf/moectf-04.png" width="1669" height="582" loading="lazy" alt="源码里直接搜到 flag">
      </figure>

      <p>flag是</p>

      <p class="flag">moectf{W3Lc0me_t0_th3_W0rLd_0f_w3BseCur1ty!!}</p>

      <h2>MoeCatchTheFrogs</h2>

      <figure class="post-figure">
        <img src="assets/img/moectf/moectf-05.png" width="1012" height="372" loading="lazy" alt="MoeCatchTheFrogs 页面：要抓九只青蛙">
      </figure>

      <p>这一题因为是要抓到九个青蛙 所以就应该找到怎么直接让浏览器认为我抓到了九个青蛙的方法 先抓个包看看</p>

      <figure class="post-figure">
        <img src="assets/img/moectf/moectf-06.png" width="1192" height="588" loading="lazy" alt="抓包看到 frog_session 这个 cookie">
      </figure>

      <p>这里发现有一个cookie名为frog_session的字段 因为flask时基于cookie的session 所以就认为与flask相关 那么就先用flask-unsign这个工具把这个序列化的签名破解一下 因为我已经做出来了 所以这里直接就是九个</p>

      <figure class="post-figure">
        <img src="assets/img/moectf/moectf-07.png" width="1099" height="438" loading="lazy" alt="flask-unsign 解出 session 里的青蛙状态">
      </figure>

      <p>然后就要破解密钥 因为肯定要能做出来 所以这里大概率是一个弱密钥 用rockyou破解一下 破解出来后就可以进行相关伪造 最后把浏览器的cookie改一下就好了</p>

      <figure class="post-figure">
        <img src="assets/img/moectf/moectf-08.png" width="1089" height="181" loading="lazy" alt="用 rockyou 字典爆破 session 密钥">
      </figure>

      <figure class="post-figure">
        <img src="assets/img/moectf/moectf-09.png" width="1252" height="379" loading="lazy" alt="伪造 cookie 后拿到 flag">
      </figure>

      <p>最后的flag是</p>

      <p class="flag">moectf{F1@sk_c00k1es_w1+h_w3ak_k3y_1s_vu1n3r@bl3}</p>

      <h2>查分系统_revenge</h2>

      <figure class="post-figure">
        <img src="assets/img/moectf/moectf-10.png" width="979" height="342" loading="lazy" alt="查分系统 revenge：数据全部加密">
      </figure>

      <p>跟之前的不同的是 这个查分系统的数据全部经过加密 不过加密方式都写在了前端 通过这个看看能不能找到什么</p>

      <pre><code class="language-javascript">function b64ToBytes(s) {
    const bin = atob(s);
    const arr = new Uint8Array(bin.length);
    for (let i = 0; i &lt; bin.length; i++) arr[i] = bin.charCodeAt(i);
    return arr;
}

function esc(s) {
    return String(s)
        .replaceAll("&amp;", "&amp;amp;")
        .replaceAll("&lt;", "&amp;lt;")
        .replaceAll("&gt;", "&amp;gt;")
        .replaceAll('"', "&amp;quot;")
        .replaceAll("'", "&amp;#39;");
}

async function makeKey(password) {
    const raw = new TextEncoder().encode(password);
    const hash = await crypto.subtle.digest("SHA-256", raw);
    return crypto.subtle.importKey("raw", hash, { name: "AES-GCM" }, false, ["decrypt"]);
}

async function tryDecrypt(record, sid) {
    const key = await makeKey(sid);
    const iv = b64ToBytes(commonIv);
    const data = b64ToBytes(record["数据"]);
    const plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv }, key, data);
    const student = JSON.parse(new TextDecoder().decode(plain));
    if (String(student["学号"]) !== sid) throw new Error("mismatch");
    return student;
}

function showErr(msg) {
    const errDom = document.getElementById("error_tip");
    const resDom = document.getElementById("result_box");
    errDom.innerText = msg;
    errDom.style.display = "block";
    resDom.style.display = "none";
}

function showResult(student) {
    const errDom = document.getElementById("error_tip");
    const resDom = document.getElementById("result_box");
    let showHtml = "";
    Object.entries(student).forEach(([fieldName, val]) =&gt; {
        showHtml += \`&lt;div&gt;\${esc(fieldName)}：\${esc(val)}&lt;/div&gt;\`;
    });
    errDom.style.display = "none";
    resDom.innerHTML = showHtml;
    resDom.style.display = "block";
}

async function searchScore() {
    const sidDom = document.getElementById("input_sid");
    const btnDom = document.getElementById("btn_search");
    const sid = sidDom.value.trim();

    if (!/^\\d{8}$/.test(sid)) {
        showErr("请输入 8 位数字学号！");
        return;
    }

    btnDom.disabled = true;
    try {
        for (const record of encryptedStudentData) {
            try {
                const student = await tryDecrypt(record, sid);
                showResult(student);
                return;
            } catch (e) {}
        }
        showErr("学号错误");
    } finally {
        btnDom.disabled = false;
    }
}

document.getElementById("input_sid").addEventListener("keydown", e =&gt; {
    if (e.key === "Enter") searchScore();
});</code></pre>

      <p>因为他说这个系统是前一个改的 所以我们试一下之前的学号能得出来什么 发现除之前藏flag的学号不可以查询 其他的都可以正常查询（取前八位）那么大概率flag就在这里面 这道题有点密码学的味道 不太擅长 就让ai写了个解密脚本</p>

      <pre><code class="language-python">import re
import base64
import hashlib
from Crypto.Cipher import AES

# ==========================
# 1. 读取 HTML 文件
# ==========================

with open("system_rev.html", "r", encoding="utf-8") as f:
    html = f.read()

# 提取公共 IV
common_iv = re.search(
    r'const commonIv = "([^"]+)"',
    html
).group(1)

iv = base64.b64decode(common_iv)

# 提取所有密文
records = re.findall(
    r'"数据":\\s*"([^"]+)"',
    html
)

print("记录数量：", len(records))

# ==========================
# 2. 获取第47条密文
# ==========================

record_no = 47

data = base64.b64decode(records[record_no - 1])

# ==========================
# 3. 构造已知明文
# ==========================

known = f'{{"序号":{record_no},"学号":"'.encode("utf-8")[:16]

print("已知明文：", known)

# ==========================
# 4. 爆破学号
# ==========================

found_sid = None
found_key = None

for n in range(25000000, 26000000):

    sid = str(n)

    # SHA-256 生成 AES 密钥
    key = hashlib.sha256(
        sid.encode("utf-8")
    ).digest()

    # 创建 AES-GCM 解密器
    cipher = AES.new(
        key,
        AES.MODE_GCM,
        nonce=iv
    )

    # 解密前16字节
    head = cipher.decrypt(data[:16])

    # 判断是否匹配已知明文
    if head == known:
        found_sid = sid
        found_key = key
        print("找到学号：", sid)
        break

# ==========================
# 5. 完整解密
# ==========================

if found_sid is None:
    print("没有找到匹配的学号")
    exit()

ciphertext = data[:-16]
tag = data[-16:]

cipher = AES.new(
    found_key,
    AES.MODE_GCM,
    nonce=iv
)

plain = cipher.decrypt_and_verify(ciphertext, tag)

print("\\n解密后的完整数据：")

print(plain.decode("utf-8"))</code></pre>

      <figure class="post-figure">
        <img src="assets/img/moectf/moectf-11.png" width="1093" height="211" loading="lazy" alt="爆破脚本跑出的明文与 flag">
      </figure>

      <p>然后就跑出来了 flag是</p>

      <p class="flag">moectf{y0u_c@n_reAd_th3_htmI_Annmnd_Buwuuurp_1IllIIlIIl11llII}</p>

      <h2>当零来敲门</h2>

      <figure class="post-figure">
        <img src="assets/img/moectf/moectf-12.png" width="969" height="319" loading="lazy" alt="当零来敲门题目页面">
      </figure>

      <p>因为这个题目要从1报到500 但是会每隔十秒清零 所以要想办法把1到500一次性发出去</p>

      <figure class="post-figure">
        <img src="assets/img/moectf/moectf-13.png" width="1207" height="765" loading="lazy" alt="抓包看到 http 与 ws 两种通信">
      </figure>

      <p>抓到了一个ws和127.0.0.1 一个是http 一个是websocket 两种通信方式</p>

      <p>说明这个聊天室是基于websocket协议通信的</p>

      <figure class="post-figure">
        <img src="assets/img/moectf/moectf-14.png" width="1282" height="472" loading="lazy" alt="WebSocket 帧里的报文结构">
      </figure>

      <figure class="post-figure">
        <img src="assets/img/moectf/moectf-15.png" width="1245" height="472" loading="lazy" alt="继续看 current 字段的自增逻辑">
      </figure>

      <p>这里就是要一次性把current发到500</p>

      <p>那么就用finalshell连接这个本地服务器 使用python脚本来完成 注意 因为要一次性发送 所以要用到pipelining</p>

      <figure class="post-figure">
        <img src="assets/img/moectf/moectf-16.png" width="1057" height="630" loading="lazy" alt="FinalShell 连上本地服务器跑脚本">
      </figure>

      <pre><code class="language-python">f=open("solve.py","w")
f.write("""
import socket
import json
import time
HOST = "127.0.0.1"
PORT = 8080   
def make_request(num):
    body = json.dumps({
        "user": "测试",
        "msg": num
    }, ensure_ascii=False)
    req = (
        "POST /chat HTTP/1.1\\\\r\\\\n"
        "Host: 127.0.0.1:8080\\\\r\\\\n"
        "Content-Type: application/json\\\\r\\\\n"
        f"Content-Length: {len(body.encode())}\\\\r\\\\n"
        "Connection: keep-alive\\\\r\\\\n"
        "\\\\r\\\\n"
        f"{body}"
    )
    return req
s = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
s.connect((HOST, PORT))
payload = ""
for i in range(1, 501):
    payload += make_request(i)
print("发送500个请求")
s.sendall(payload.encode())
# 等待服务器处理
time.sleep(3)
# 持续读取响应
s.settimeout(2)
while True:
    try:
        data = s.recv(4096)
        if not data:
            break
        print(data.decode(errors="ignore"))
    except:
        break
s.close()

print("结束")
""")
f.close()
exec(open("solve.py").read())</code></pre>

      <p>然后回到页面 就能得到flag了 flag是</p>

      <p class="flag">moectf{pYtHoN_l@Ngu@GE-1s-5O_5Imp13_TH@t_w3_Can_m@ke_sOMe-small-and-practical-tools0}</p>
    `
  }

];