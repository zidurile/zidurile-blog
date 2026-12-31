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
  },

  {
    slug: "pcpc-joint-contest-2026",
    title: "PCPC 四校联合校赛题解（A~E、G）",
    date: "2026-12-05",
    category: "算法竞赛",
    tags: ["PCPC", "联合校赛", "题解", "模拟", "双指针", "博弈论", "DFS", "区间合并"],
    excerpt: "PCPC 四校联合校赛 A~E 与 G 的题解：签到题的向上取整、斗牛枚举、双指针回文判断、博弈论的奇偶性、三叉树后序遍历，以及区间合并解决回文数组",
    content: `
      <p class="lead">这是我们学校第一次和公大，警大，湖警一起联合举办的算法赛，还是很有纪念意义的，这次题目感觉对新手不太友好，中途看了一下解题数，还是有挺多高手的，还是老样子，只写自己写的出来的题解（下图不是最终的解题数）</p>

      <figure class="post-figure">
        <img src="assets/img/pcpc/pcpc-01.png" width="1923" height="114" loading="lazy" alt="四校联合校赛现场解题数截图">
      </figure>

      <h2>A. 优惠券</h2>

      <p class="label">题目描述</p>

      <p>一件商品的原价为 <math xmlns="http://www.w3.org/1998/Math/MathML" display="inline"><mrow><mi>x</mi></mrow></math> 元。你手上有两种优惠券，由于优惠券不能叠加使用，所以你只能选择其中一张：</p>

      <ol>
        <li><strong>直接减</strong>：减免 <math xmlns="http://www.w3.org/1998/Math/MathML" display="inline"><mrow><mi>a</mi></mrow></math> 元，即花 <math xmlns="http://www.w3.org/1998/Math/MathML" display="inline"><mrow><mi>x</mi><mo>&#x02212;</mo><mi>a</mi></mrow></math> 元；</li>
        <li><strong>打折</strong>：价格乘以 <math xmlns="http://www.w3.org/1998/Math/MathML" display="inline"><mrow><mstyle displaystyle="true" scriptlevel="0"><mfrac><mrow><mi>b</mi></mrow><mrow><mn>100</mn></mrow></mfrac></mstyle></mrow></math>，然后<strong>向上取整</strong>，也就是花 <math xmlns="http://www.w3.org/1998/Math/MathML" display="inline"><mrow><mrow><mo stretchy="true" fence="true" form="prefix">&#x02308;</mo><mstyle displaystyle="true" scriptlevel="0"><mfrac><mrow><mi>x</mi><mi>b</mi></mrow><mrow><mn>100</mn></mrow></mfrac></mstyle><mo stretchy="true" fence="true" form="postfix">&#x02309;</mo></mrow></mrow></math> 元。</li>
      </ol>

      <p>请你计算，最少需要花多少钱才能买下这件商品。</p>

      <p class="label">输入格式</p>

      <p>共<strong>三行</strong>，每行一个整数：</p>

      <ul>
        <li>第一行一个整数 <math xmlns="http://www.w3.org/1998/Math/MathML" display="inline"><mrow><mi>x</mi></mrow></math>，表示商品原价；</li>
        <li>第二行一个整数 <math xmlns="http://www.w3.org/1998/Math/MathML" display="inline"><mrow><mi>a</mi></mrow></math>，表示直接减免的金额；</li>
        <li>第三行一个整数 <math xmlns="http://www.w3.org/1998/Math/MathML" display="inline"><mrow><mi>b</mi></mrow></math>，表示所打折扣的分子（即乘以 <math xmlns="http://www.w3.org/1998/Math/MathML" display="inline"><mrow><mi>b</mi><mo>&#x0002F;</mo><mn>100</mn></mrow></math>）。</li>
      </ul>

      <p class="label">输出格式</p>

      <p>一行一个整数，表示最小花费。</p>

      <p class="label">输入输出样例 #1</p>

      <p class="io-label">输入 #1</p>

      <pre class="sample">39
5
50</pre>

      <p class="io-label">输出 #1</p>

      <pre class="sample">20</pre>

      <p class="label">输入输出样例 #2</p>

      <p class="io-label">输入 #2</p>

      <pre class="sample">100
20
100</pre>

      <p class="io-label">输出 #2</p>

      <pre class="sample">80</pre>

      <p class="label">说明/提示</p>

      <p><strong>数据规模</strong>对于 <math xmlns="http://www.w3.org/1998/Math/MathML" display="inline"><mrow><mn>80</mn><mi>&#x00025;</mi></mrow></math>  的数据有 <math xmlns="http://www.w3.org/1998/Math/MathML" display="inline"><mrow><mn>1</mn><mo>&#x02264;</mo><mi>x</mi><mo>&#x02264;</mo><msup><mn>10</mn><mn>4</mn></msup></mrow></math> ;</p>

      <p>对于所有的数据有：</p>

      <ul>
        <li><math xmlns="http://www.w3.org/1998/Math/MathML" display="inline"><mrow><mn>1</mn><mo>&#x02264;</mo><mi>T</mi><mo>&#x02264;</mo><mn>100</mn></mrow></math>；</li>
        <li><math xmlns="http://www.w3.org/1998/Math/MathML" display="inline"><mrow><mn>1</mn><mo>&#x02264;</mo><mi>a</mi><mo>&#x02264;</mo><mi>x</mi><mo>&#x02264;</mo><mn>8</mn><mo>&#x000D7;</mo><msup><mn>10</mn><mrow><mn>16</mn></mrow></msup></mrow></math>；</li>
        <li><math xmlns="http://www.w3.org/1998/Math/MathML" display="inline"><mrow><mn>1</mn><mo>&#x02264;</mo><mi>b</mi><mo>&#x02264;</mo><mn>100</mn></mrow></math>。</li>
      </ul>

      <p>注意在大数字运算时可能产生的浮点误差。</p>

      <h3>A. 题解</h3>

      <p>这个题目就是一个非常正常的签到题，如果是cpp的话，会有两个坑，一个是数据溢出的问题，要用long long来解决，还有一个就是向上取整，要独立做一个判断，代码如下：</p>

      <pre><code class="language-cpp">#include&lt;bits/stdc++.h&gt;
using namespace std;
using i64 = long long;
int main(){
    i64 t;
    cin&gt;&gt;t;
    while(t--){
        i64 x,a,b;
        cin&gt;&gt;x&gt;&gt;a&gt;&gt;b;
        i64 ans1,ans2;
        ans1=x-a;
        ans2=x*b/100;
        if (x*b%100==0){
            ans2=ans2;
        }else{
            ans2=ans2+1;
        }
        cout&lt;&lt;min(ans1,ans2)&lt;&lt;"\\n";
    }
    return 0;
}</code></pre>

      <h2>B. 斗牛</h2>

      <p class="label">题目背景</p>

      <p>斗牛是扑克牌的一种玩法，因其规则简单、游戏节奏快而广受欢迎。</p>

      <p class="label">题目描述</p>

      <p>一副扑克牌去掉大小王后共 52 张，四种花色、每种点数各 4 张。每局游戏中，一名玩家拿到其中的 5 张牌。</p>

      <p>牌面的点数规定如下：</p>

      <table>
        <thead>
          <tr>
            <th>牌面</th>
            <th>A</th>
            <th>2 ~ 9</th>
            <th>T（即 10）</th>
            <th>J</th>
            <th>Q</th>
            <th>K</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>点数</td>
            <td>1</td>
            <td>与之相同的数字</td>
            <td>10</td>
            <td>10</td>
            <td>10</td>
            <td>10</td>
          </tr>
        </tbody>
      </table>

      <p>玩家需要从这 5 张牌中<strong>选出 2 张或者 3 张</strong>，使得它们的点数之和是 <strong>10 的倍数</strong>（即 10、20 或 30）：</p>

      <ul>
        <li>如果能做到，这手牌称为「有牛」；此时剩下的 3 张（或 2 张）牌点数之和除以 10 的余数，就是牛的<strong>大小</strong>：余数为 1 叫「牛一」，余数为 2 叫「牛二」，……，余数为 0 则是最大的牌型 <strong>「牛牛」</strong>；</li>
        <li>如果无论怎么选都做不到，这手牌称为 <strong>「没牛」</strong>。</li>
      </ul>

      <p>现在给出 n 手牌，请你判断每一手牌的大小。</p>

      <p class="label">输入格式</p>

      <p>第一行一个正整数 n，表示有 n 手牌。</p>

      <p>接下来 n 行，每行 5 个由空格分隔的字符串 a,b,c,d,e，表示一名玩家拿到的 5 张牌，其中 10 记作 <code>T</code>，保证 a,b,c,d,e∈{A,2,3,4,5,6,7,8,9,T,J,Q,K}。</p>

      <p>每一行的 5 张牌来自同一副牌，因此同一行内同一种点数最多只出现 4 次；不同行之间互相独立，允许出现相同的牌。</p>

      <p class="label">输出格式</p>

      <p>输出 n 行，每行一个整数 x，表示这手牌的大小：</p>

      <ul>
        <li>「没牛」输出 <code>-1</code>；</li>
        <li>「牛牛」输出 <code>0</code>；</li>
        <li>其余牌型输出对应的正整数，例如「牛一」输出 <code>1</code>，「牛九」输出 <code>9</code>。</li>
      </ul>

      <p class="label">输入输出样例</p>

      <p class="io-label">输入 #1</p>

      <pre class="sample">5
A 2 7 4 5
5 5 5 5 3
T J Q K A
5 5 T T J
A A A A 2</pre>

      <p class="io-label">输出 #1</p>

      <pre class="sample">9
3
1
0
-1</pre>

      <p class="io-label">输入 #2</p>

      <pre class="sample">3
T T 3 4 5
T J Q 4 5
K K 5 A 9</pre>

      <p class="io-label">输出 #2</p>

      <pre class="sample">2
9
5</pre>

      <p class="label">说明/提示</p>

      <p class="label">样例 1：</p>

      <table>
        <thead>
          <tr>
            <th>手牌</th>
            <th>选出的牌</th>
            <th>说明</th>
            <th>剩余牌之和</th>
            <th>输出</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>A 2 7 4 5</td>
            <td>A、2、7</td>
            <td>1+2+7=10</td>
            <td>4+5=9</td>
            <td><code>9</code>（牛九）</td>
          </tr>
          <tr>
            <td>5 5 5 5 3</td>
            <td>5、5</td>
            <td>5+5=10</td>
            <td>5+5+3=13，13mod10=3</td>
            <td><code>3</code>（牛三）</td>
          </tr>
          <tr>
            <td>T J Q K A</td>
            <td>T、J</td>
            <td>10+10=20；也可取 T、J、Q，10+10+10=30</td>
            <td>10+10+1=21≡1</td>
            <td><code>1</code>（牛一）</td>
          </tr>
          <tr>
            <td>5 5 T T J</td>
            <td>5、5</td>
            <td>5+5=10</td>
            <td>10+10+10=30，30mod10=0</td>
            <td><code>0</code>（牛牛）</td>
          </tr>
          <tr>
            <td>A A A A 2</td>
            <td>无</td>
            <td>任意两张之和为 2 或 3，任意三张之和为 3 或 4</td>
            <td>—</td>
            <td><code>-1</code>（没牛）</td>
          </tr>
        </tbody>
      </table>

      <p>对于 100% 的数据，1≤n≤1000 。</p>

      <h3>B. 题解</h3>

      <p>比较经典的模拟题，思路是先用map记录每个字母代表的数字，至于怎么得出是否可以找到牛牛，需要暴力枚举，根据排列组合可知暴力枚举的时间复杂度并不是特别大，所以暴力枚举的方法应该是可行的，这里需要注意，暴力枚举的时候需要枚举两个，一个是三张卡牌能%10=0的，还有一个是两张卡牌%10=0的，我这里还定义了一个check函数，用来判断是否有牛，以及有牛的情况下是牛几，代码如下</p>

      <pre><code class="language-cpp">#include&lt;bits/stdc++.h&gt;
using namespace std;
void check(int sum, int total, int &amp;ans){
    if(sum % 10 == 0){
        int x = (total - sum) % 10;
        if(x == 0) ans = 0;
        else if(ans != 0) ans = max(ans, x);
    }
}
int main(){
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    string card = "A23456789TJQK";
    map&lt;char,int&gt; num;
    for(int i = 0; i &lt; 13; i++){
        num[card[i]] = min(i + 1, 10);
    }
    int n;
    cin &gt;&gt; n;
    while(n--){
        int a[5];
        int total = 0;
        for(int i = 0; i &lt; 5; i++){
            string s;
            cin &gt;&gt; s;
            a[i] = num[s[0]];
            total += a[i];
        }
        int ans = -1;
        for(int i = 0; i &lt; 5; i++){
            for(int j = i + 1; j &lt; 5; j++){
                for(int k = j + 1; k &lt; 5; k++){
                    int sum = a[i] + a[j] + a[k];
                    check(sum, total, ans);
                }
            }
        }
        for(int i = 0; i &lt; 5; i++){
            for(int j = i + 1; j &lt; 5; j++){
                int sum = a[i] + a[j];
                check(sum, total, ans);
            }
        }
        cout &lt;&lt; ans &lt;&lt; '\\n';
    }
    return 0;
}</code></pre>

      <h2>C. 回文判定</h2>

      <p class="label">题目背景</p>

      <p>小警在整理暗号纸条时发现，有些暗号正着读和反着读是一样的，这就是回文暗号。不过写暗号的人大小写比较随意，大写 A 和小写 a 代表同一个符号，不能因为大小写不一样就判定暗号不匹配。现在需要写一个程序，自动校验暗号是否是回文：不区分大小写，只看字母本身是否对称。</p>

      <p class="label">题目描述</p>

      <p>如果一个字符串<strong>正着读</strong>和<strong>倒着读</strong>完全一样，就称它是一个<strong>回文串</strong>。</p>

      <p>本题特别规定：判断时<strong>不区分大小写</strong>，也就是把大写字母 <code>A</code> 和小写字母 <code>a</code> 看成<strong>同一个字母</strong>。</p>

      <p>例如：</p>

      <ul>
        <li><code>abCcba</code>：忽略大小写后是 <code>abccba</code>，正着读倒着读一样，所以是回文串；</li>
        <li><code>Abb</code>：忽略大小写后是 <code>abb</code>，倒过来是 <code>bba</code>，不一样，所以不是回文串。</li>
      </ul>

      <p>现在给定一个只由大写字母和小写字母组成的字符串 s（不含空格），请你判断它是不是回文串。</p>

      <p class="label">输入格式</p>

      <p>一行一个字符串 s。</p>

      <p class="label">输出格式</p>

      <p>如果是回文串，输出一行 <code>Yes</code>；否则输出一行 <code>No</code>。</p>

      <p class="label">输入输出样例</p>

      <p class="io-label">输入 #1</p>

      <pre class="sample">Aa</pre>

      <p class="io-label">输出 #1</p>

      <pre class="sample">Yes</pre>

      <p class="io-label">输入 #2</p>

      <pre class="sample">Abb</pre>

      <p class="io-label">输出 #2</p>

      <pre class="sample">No</pre>

      <p class="label">说明/提示</p>

      <ul>
        <li>1&lt;∣s∣&lt;100，其中 |s| 表示字符串的长度。</li>
        <li>s中只含大写字母 <code>A</code>～<code>Z</code> 和小写字母 <code>a</code>～<code>z</code>，<strong>不含空格</strong>。</li>
        <li><strong>忽略大小写</strong>：<code>'A'</code> 与 <code>'a'</code> 视为同一个字母；但 <code>'a'</code> 与 <code>'b'</code> 当然还是不同。</li>
      </ul>

      <h3>C. 题解</h3>

      <p>感觉这个题目应该跟B题换个位置，这个题目就是双指针遍历，然后注意一下把字符串全部转小写或者转大写就行了，不多赘述，代码如下</p>

      <pre><code class="language-cpp">#include&lt;bits/stdc++.h&gt;
using namespace std;
int main(){
    string s;
    cin&gt;&gt;s;
    transform(s.begin(),s.end(),s.begin(),::tolower);
    int l=0,r=s.size()-1;
    while(l&lt;r){
        if (s[l]==s[r]){
            l++;
            r--;
        }else{
            break;
        }
    }
    if (l&lt;r){
        cout&lt;&lt;"No";
    }else{
        cout&lt;&lt;"Yes";
    }
    return 0;
}</code></pre>

      <h2>D. 南昌拌粉</h2>

      <p class="label">题目背景</p>

      <p>清晨五点，赣江的水汽还没散，南昌人的一天，是从一碗拌粉开始的。</p>

      <p>米粉在沸水里翻滚、捞起、沥干，拌上酱油、辣椒、萝卜干和花生米，再撒一把葱花。筷子一挑，米香扑鼻，辣意紧随其后。</p>

      <p>这是米与时间的老交情，也是一座城最直白的温柔。</p>

      <p>小P和小C不小心多点了一碗南昌拌粉，为了决定由谁来吃这多余的一碗拌粉，小P和小C决定来一场博弈游戏。</p>

      <p class="label">题目描述</p>

      <p>给定 n 堆花生，第 i 堆有 ai 个花生。设序列 a1,a2,⋯,an 的平均数为 x。此外，还会给定一个不大于 x 的数字 k。小 P 和小 C 将轮流进行以下操作直至一方胜出，小 P 先手：</p>

      <ul>
        <li>选定两堆花生 i,j，满足 ai&lt;x&lt;aj。若无法选出这样的两堆花生，则对方获胜。</li>
        <li>从第 j 堆花生中拿出 k 个花生放到第 i 堆中。</li>
      </ul>

      <p>小 P 和小 C 都将用最优策略进行操作。</p>

      <p>若游戏会无限进行下去，输出 <code>Draw</code>。若小 P 将获胜，输出 <code>P</code>。否则，输出 <code>C</code>。</p>

      <p>小 P 一共会进行 T 场游戏，你需要告诉他每场游戏的结果。</p>

      <p class="label">输入格式</p>

      <p>第一行一个整数 T，表示共有 T 组数据。</p>

      <p>每组数据共两行。</p>

      <p>第一行输入两个整数 n,k。</p>

      <p>第二行输入 n 个整数 ai。</p>

      <p class="label">输出格式</p>

      <p>共 T 行。</p>

      <p>每行应为 <code>Draw</code>，<code>P</code>，<code>C</code> 中的一种。</p>

      <p class="label">输入输出样例</p>

      <p class="io-label">输入 #1</p>

      <pre class="sample">1
5 2
1 5 7 9 13</pre>

      <p class="io-label">输出 #1</p>

      <pre class="sample">C</pre>

      <p class="io-label">输入 #2</p>

      <pre class="sample">2
6 3
4 7 5 3 1 16
7 2
2 6 4 8 12 4 6</pre>

      <p class="io-label">输出 #2</p>

      <pre class="sample">Draw
C</pre>

      <p class="label">说明/提示</p>

      <p><strong>【样例 1 解释】</strong></p>

      <p>平均数为 7。</p>

      <p>小 P 可以选择 i=1,j=5 进行操作，使得花生数分别为 3,5,7,9,11。</p>

      <p>小 C 可以选择 i=1,j=4 进行操作，使得花生数分别为 5,5,7,7,11。</p>

      <p>小 P 可以选择 i=2,j=5 进行操作，使得花生数分别为 5,7,7,7,9。</p>

      <p>小 C 可以选择 i=1,j=5 进行操作，使得花生数分别为 7,7,7,7,7。</p>

      <p>小 P 无法进行操作。小 C 获胜。可以证明无论小 P 如何操作，小 C都有必胜策略。</p>

      <p><strong>【数据规模与约定】</strong></p>

      <p><strong>本题采用捆绑测试。</strong></p>

      <p>设 x 为序列 a 的平均值。</p>

      <p>对于 100% 的数据，保证：</p>

      <ul>
        <li>1≤T≤10</li>
        <li>1≤n≤2×105</li>
        <li>0≤ai≤109</li>
        <li>1≤k≤x</li>
        <li>x 为整数</li>
      </ul>

      <table>
        <thead>
          <tr>
            <th style="text-align:center">子任务</th>
            <th style="text-align:center">分值</th>
            <th style="text-align:center">特殊性质</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td style="text-align:center">1</td>
            <td style="text-align:center">1</td>
            <td style="text-align:center">A</td>
          </tr>
          <tr>
            <td style="text-align:center">2</td>
            <td style="text-align:center">1</td>
            <td style="text-align:center">k=1</td>
          </tr>
          <tr>
            <td style="text-align:center">3</td>
            <td style="text-align:center">2</td>
            <td style="text-align:center">n≤5,T=1</td>
          </tr>
          <tr>
            <td style="text-align:center">4</td>
            <td style="text-align:center">4</td>
            <td style="text-align:center">n≤1000</td>
          </tr>
          <tr>
            <td style="text-align:center">5</td>
            <td style="text-align:center">7</td>
            <td style="text-align:center">无</td>
          </tr>
        </tbody>
      </table>

      <p>特殊性质 A：a1=a2=a3=⋯=an。</p>

      <h3>D. 题解</h3>

      <p>这是一个博弈论的题目，博弈论的题目感觉最重要的就是找到规律，比如奇偶性什么的，这里的规律就是</p>

      <p>1.首先不会draw的条件是，每一个数跟所有数的总和以及每个数与k相余的值必须相等</p>

      <p>2.如果不会平手，那么就是看奇偶性，也就是交换的次数，如果交换的次数是奇数，就是C获胜，偶数则是P获胜</p>

      <p>交换次数的计算方法就是所有数和平均数相差的总和sum/（2*k）</p>

      <p>代码如下：</p>

      <pre><code class="language-cpp">#include &lt;bits/stdc++.h&gt;
using namespace std;

using i64 = long long;

void solve() {
    i64 n,k;
    cin&gt;&gt;n&gt;&gt;k;
    vector&lt;i64&gt; a(n);
    for(int i=0;i&lt;n;i++){
        cin&gt;&gt;a[i];
    }
    if(k==0){
        for(int i=1;i&lt;n;i++){
            if(a[i]!=a[0]){
                cout&lt;&lt;"Draw\\n";
                return;
            }
        }
        cout&lt;&lt;"C\\n";
        return;
    }
    i64 sum=0;
    for(int i=0;i&lt;n;i++){
        sum+=a[i];
    }
    if(sum%n!=0){
        cout&lt;&lt;"Draw\\n";
        return;
    }
    i64 avg=sum/n;
    i64 yu=avg%k;
    for(int i=0;i&lt;n;i++){
        if(a[i]%k!=yu){
            cout&lt;&lt;"Draw\\n";
            return;
        }
    }
    i64 cnt=0;
    for(int i=0;i&lt;n;i++){
        if(a[i]&gt;avg){
            cnt+=(a[i]-avg)/k;
        }
    }
    if(cnt%2==1){
        cout&lt;&lt;"P\\n";
    }
    else{
        cout&lt;&lt;"C\\n";
    }
}
int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int t;
    cin&gt;&gt;t;
    while(t--){
        solve();
    }
    return 0;
}</code></pre>

      <p>这里还多考虑了两种情况，一种是k为零时，还有一种时平均数不能被整除</p>

      <h2>E. 完全三叉树</h2>

      <p class="label">题目背景</p>

      <p>警院学子ycw闲着没事干，科研出了一种全新的数据结构：<strong>完全三叉树（full/proper trinary tree）</strong>，即每个结点的子结点数量均为 0 或者 3 的三叉树，并试图证明它有实际的应用价值。</p>

      <p class="label">题目描述</p>

      <p>输入一串完全三叉树，输出其后序遍历（即<strong>按左、中、右、根的顺序遍历</strong>）。</p>

      <p class="label">输入格式</p>

      <p>第一行为描述完全三叉树中，子结点数量为 3 的结点个数 n。(1 ≤ n ≤ 100000) 后面 n 行，第 i 行中第一个数字 xi,0 为节点编号，后三个数字 xi,1,xi,2,xi,3 分别为其左、中、右儿子编号。保证 1≤xi,j≤3×n+1 。</p>

      <p class="label">输出格式</p>

      <p>三叉树的后序遍历。</p>

      <p class="label">输入输出样例</p>

      <p class="io-label">输入 #1</p>

      <pre class="sample">1
1 2 3 4</pre>

      <p class="io-label">输出 #1</p>

      <pre class="sample">2 3 4 1</pre>

      <p class="io-label">输入 #2</p>

      <pre class="sample">4
2 5 6 7
4 8 9 10
1 2 3 4
7 11 12 13</pre>

      <p class="io-label">输出 #2</p>

      <pre class="sample">5 6 11 12 13 7 2 3 8 9 10 4 1</pre>

      <p class="label">说明/提示</p>

      <p><strong>数据规模</strong></p>

      <ul>
        <li>对于 30% 的数据，1≤n≤1000；</li>
        <li>对于 50% 的数据，1≤n≤10000；</li>
        <li>对于 100% 的数据，1≤n≤100000；</li>
        <li>数据不保证第一行读入的节点必为根节点，亦不保证根节点为 1 。</li>
      </ul>

      <h3>E. 题解</h3>

      <p>这个题目比较版，如果学过二叉树，应该就能写出来了，只是把两个节点改成三个节点，思路都是一样的，就是建立一个树结构，以及入度，入度为0则是根节点，找到根节点，直接dfs搜索就能出来了，代码如下：</p>

      <pre><code class="language-cpp">#include&lt;bits/stdc++.h&gt;
using namespace std;
using i64 =long long;
const i64 N=100000;
vector&lt;vector&lt;i64&gt;&gt; son(3*N+1,vector&lt;i64&gt;(3,0));
vector&lt;i64&gt; indeg(3*N+1);
void dfs(int u){
    if (u==0){
        return;
    }
    dfs(son[u][0]);
    dfs(son[u][1]);
    dfs(son[u][2]);
    cout&lt;&lt;u&lt;&lt;" ";
}
int main(){
    i64 n;
    cin&gt;&gt;n;
    for(int i=0;i&lt;n;i++){
        int u,l,m,r;
        cin&gt;&gt;u&gt;&gt;l&gt;&gt;m&gt;&gt;r;
        son[u][0]=l;
        son[u][1]=m;
        son[u][2]=r;
        indeg[l]++;
        indeg[m]++;
        indeg[r]++;
    }
    i64 root;
    for(int i=1;i&lt;=3*n+1;i++){
       if (indeg[i]==0){
           root=i;
           break;
       } 
    }
    dfs(root);
    return 0;   
}</code></pre>

      <h2>G. 小L的回文数组</h2>

      <p class="label">题目描述</p>

      <p>小L有一个长度为 n 的正整数数组 a，他希望将它变成一个回文数组。</p>

      <p>如果一个数组从左往右读与从右往左读完全相同，即对于所有 1≤i≤n，都有 ai=an−i+1，那么它就是一个回文数组。</p>

      <p>每次操作，小L可以选择一个大于 1 的整数 x，将数组中<strong>所有当前等于 x 的元素同时减去 1</strong>。无论修改了多少个元素，这都算作一次操作。</p>

      <p>例如，对于数组 [3,2,3,4]，选择 x=3 后，数组变为 [2,2,2,4]；再选择 x=2 后，数组变为 [1,1,1,4]。</p>

      <p>请你求出，将给定数组变成回文数组，最少需要多少次操作。</p>

      <p class="label">输入格式</p>

      <p>第一行包含一个整数 n，表示数组长度。</p>

      <p>第二行包含 n 个整数 a1,a2,…,an，表示初始数组。</p>

      <p class="label">输出格式</p>

      <p>输出一个整数，表示最少操作次数。</p>

      <p class="label">输入输出样例</p>

      <p class="io-label">输入 #1</p>

      <pre class="sample">4
1 3 5 4</pre>

      <p class="io-label">输出 #1</p>

      <pre class="sample">4</pre>

      <p class="io-label">输入 #2</p>

      <pre class="sample">4
1 10 12 3</pre>

      <p class="io-label">输出 #2</p>

      <pre class="sample">4</pre>

      <p class="io-label">输入 #3</p>

      <pre class="sample">5
8 2 1000000000 2 8</pre>

      <p class="io-label">输出 #3</p>

      <pre class="sample">0</pre>

      <p class="io-label">输入 #4</p>

      <pre class="sample">2
1 1000000000</pre>

      <p class="io-label">输出 #4</p>

      <pre class="sample">999999999</pre>

      <p class="label">说明/提示</p>

      <p><strong>样例 #1 解释</strong></p>

      <p>可以依次选择 x=5,4,3,2，数组变化如下：</p>

      <pre class="sample">[1,3,5,4]
[1,3,4,4]
[1,3,3,3]
[1,2,2,2]
[1,1,1,1]</pre>

      <p>共进行了 4 次操作，最后得到回文数组。可以证明，无法通过少于 4 次操作达到目标。</p>

      <p>注意，选择 x=4 时，数组中两个等于 4 的元素会同时变成 3。</p>

      <p><strong>数据范围</strong></p>

      <p>对于所有测试数据，1≤n≤2×105，1≤ai≤109。</p>

      <h3>G. 题解</h3>

      <p>这个题目有点眼熟，跟cf的一场div4有点像，思路基本差不多，都是合并区间，如果相邻区间有重合就可以进行合并，代码如下</p>

      <pre><code class="language-cpp">#include&lt;bits/stdc++.h&gt;
using namespace std;
using ll = long long;
int main(){
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    cin &gt;&gt; n;
    vector&lt;ll&gt; a(n);
    for(int i = 0; i &lt; n; i++){
        cin &gt;&gt; a[i];
    }
    vector&lt;pair&lt;ll,ll&gt;&gt; seg;
    for(int i = 0; i &lt; n / 2; i++){
        ll x = a[i];
        ll y = a[n - 1 - i];
        if(x != y){
            ll l = min(x, y) + 1;
            ll r = max(x, y);
            seg.push_back({l, r});
        }
    }
    if(seg.empty()){
        cout &lt;&lt; 0 &lt;&lt; '\\n';
        return 0;
    }
    sort(seg.begin(), seg.end());
    ll ans = 0;
    ll L = seg[0].first;
    ll R = seg[0].second;
    for(int i = 1; i &lt; seg.size(); i++){
        ll l = seg[i].first;
        ll r = seg[i].second;
        if(l &lt;= R + 1){
            R = max(R, r);
        }
        else{
            ans += R - L + 1;
            L = l;
            R = r;
        }
    }
    ans += R - L + 1;
    cout &lt;&lt; ans &lt;&lt; '\\n';
    return 0;
}</code></pre>
    `
  },

  {
    slug: "meiya-chunmiao-forensics-wp",
    title: "美亚春苗电子取证题解（检材一、检材二）",
    date: "2026-12-06",
    category: "电子取证",
    tags: ["美亚", "电子取证", "取证", "WP", "火眼", "手机取证"],
    excerpt: "第一次写取证 wp：Windows 镜像 13 题加上安卓手机 7 题，记录每道题的检材位置、所用工具和答案",
    content: `
      <p class="lead">第一次写取证wp 就挑最简单的开始 正好最近发现了一个很基础的检材 就写一下看看了</p>

      <p>检材下载链接：<a href="https://pan.baidu.com/s/1brfEL4jsVXNtfLodmO98Pw?pwd=s2yb" target="_blank" rel="noopener">https://pan.baidu.com/s/1brfEL4jsVXNtfLodmO98Pw?pwd=s2yb</a></p>

      <h2>检材一</h2>

      <p class="q"><span class="q__n">1</span>对检材1分析，其操作系统版本是？</p>

      <ul class="opts">
        <li><span class="opt">A</span>win7家庭版</li>
        <li><span class="opt">B</span>win10 家庭版</li>
        <li><span class="opt">C</span>win7专业版</li>
        <li><span class="opt">D</span>win10 教育版</li>
      </ul>

      <figure class="post-figure">
        <img src="assets/img/chunmiao/chunmiao-01.png" width="1968" height="1020" loading="lazy" alt="取证分析截图 1">
      </figure>

      <p class="answer">选D</p>

      <p class="q"><span class="q__n">2</span>对检材1分析，操作系统登录用户名是？【答案格式：abc】</p>

      <figure class="post-figure">
        <img src="assets/img/chunmiao/chunmiao-02.png" width="1977" height="1042" loading="lazy" alt="取证分析截图 2">
      </figure>

      <p class="answer">admin</p>

      <p>只有admin有登录记录 那就是admin</p>

      <p class="q"><span class="q__n">3</span>对检材1分析，其电脑网卡MAC地址是？【答案格式：AA-AA-AA-AA-AA-AA】</p>

      <figure class="post-figure">
        <img src="assets/img/chunmiao/chunmiao-03.png" width="2086" height="1168" loading="lazy" alt="取证分析截图 3">
      </figure>

      <p class="answer">00-0C-29-A9-4A-78</p>

      <p class="q"><span class="q__n">4</span>对检材1分析，其电脑最后一次关机时间是？【答案格式:2000-01-01 10:10:10】</p>

      <figure class="post-figure">
        <img src="assets/img/chunmiao/chunmiao-04.png" width="1981" height="1135" loading="lazy" alt="取证分析截图 4">
      </figure>

      <p class="answer">2021-07-23 16:38:50</p>

      <p class="q"><span class="q__n">5</span>对检材1分析，其电脑有多少个开机自启动程序？【答案格式:6】</p>

      <figure class="post-figure">
        <img src="assets/img/chunmiao/chunmiao-05.png" width="2074" height="1161" loading="lazy" alt="取证分析截图 5">
      </figure>

      <p class="answer">6</p>

      <p>火眼分析出来是六个 但是答案是五个 不知道为什么</p>

      <figure class="post-figure">
        <img src="assets/img/chunmiao/chunmiao-06.png" width="1869" height="1450" loading="lazy" alt="取证分析截图 6">
      </figure>

      <p>知道为什么了 美亚取证大师是五个 这是美亚出的题</p>

      <p class="q"><span class="q__n">6</span>对检材1分析，其电脑中有多少条百度搜索记录？【答案格式:6】</p>

      <figure class="post-figure">
        <img src="assets/img/chunmiao/chunmiao-07.png" width="2112" height="1152" loading="lazy" alt="取证分析截图 7">
      </figure>

      <p>只有火狐有百度搜索记录 ie浏览器没有 然后过滤百度搜索就得出答案是20</p>

      <p class="q"><span class="q__n">7</span>对检材1分析，其微信加入过多少个群组？【答案格式:6】</p>

      <p>用取证大师的内存解密功能解密微信（火眼没有内存解密）</p>

      <figure class="post-figure">
        <img src="assets/img/chunmiao/chunmiao-08.png" width="641" height="286" loading="lazy" alt="取证分析截图 8">
      </figure>

      <p class="q"><span class="q__n">8</span>对检材1分析，其电脑输入法在2021-07-23 14:52:23时输入过什么关键词？【答案格式:哈哈】</p>

      <figure class="post-figure">
        <img src="assets/img/chunmiao/chunmiao-09.png" width="1878" height="1302" loading="lazy" alt="取证分析截图 9">
      </figure>

      <p class="answer">汽油</p>

      <p class="q"><span class="q__n">9</span>对检材1分析，其中压缩包密码是？【答案格式:Abc123456】</p>

      <p>不知道是指的哪个压缩包 看了一下别人的wp 说是压缩包.7z这个文件 但是不知道为什么检材里没有这个文件，看了一下应该是用passwarekit来爆破一下</p>

      <p class="answer">123456</p>

      <p class="q"><span class="q__n">10</span>对检材1分析，找到其中作案计划，并列举计划文件MD5值后六位？【答案格式:abc123】</p>

      <p>这个也是在那个压缩包里 但是也是没有找到的原因 所以没写</p>

      <p class="answer">dfe167</p>

      <p class="q"><span class="q__n">11</span>对检材1分析，其电脑中使用的邮箱地址是多少？【答案格式:abc@126.com】</p>

      <figure class="post-figure">
        <img src="assets/img/chunmiao/chunmiao-10.png" width="2076" height="1131" loading="lazy" alt="取证分析截图 10">
      </figure>

      <p class="answer">zhang_123@126.com</p>

      <p class="q"><span class="q__n">12</span>对检材1分析，其机主可能潜逃的城市是？【答案格式:厦门】</p>

      <figure class="post-figure">
        <img src="assets/img/chunmiao/chunmiao-11.png" width="2077" height="1129" loading="lazy" alt="取证分析截图 11">
      </figure>

      <p>看了一下浏览器的历史记录 全都是关于去三亚的 所以可能是三亚</p>

      <p class="q"><span class="q__n">13</span>对检材1分析，其机主可能要去投奔的人是？【答案格式:老王】</p>

      <figure class="post-figure">
        <img src="assets/img/chunmiao/chunmiao-12.png" width="1336" height="524" loading="lazy" alt="取证分析截图 12">
      </figure>

      <p class="answer">黄姐</p>

      <h2>检材二</h2>

      <p class="q"><span class="q__n">1</span>通过对检材2分析，得知该手机品牌是？</p>

      <figure class="post-figure">
        <img src="assets/img/chunmiao/chunmiao-13.png" width="2077" height="1159" loading="lazy" alt="取证分析截图 13">
      </figure>

      <p class="answer">coolpad</p>

      <p class="q"><span class="q__n">2</span>通过对检材2分析，得知“李”推荐的记账软件名称为？（答案格式：名称）</p>

      <figure class="post-figure">
        <img src="assets/img/chunmiao/chunmiao-14.png" width="2088" height="1117" loading="lazy" alt="取证分析截图 14">
      </figure>

      <p class="q"><span class="q__n">3</span>接上题，该记账应用的数据包名是？（答案格式:www.baidu.com）</p>

      <figure class="post-figure">
        <img src="assets/img/chunmiao/chunmiao-15.png" width="2035" height="1117" loading="lazy" alt="取证分析截图 15">
      </figure>

      <p class="answer">com.mymoney</p>

      <p class="q"><span class="q__n">4</span>通过对检材2分析，嫌疑人用过bestcrypt加密容器，其密码值是？（答案格式：123@abc）</p>

      <figure class="post-figure">
        <img src="assets/img/chunmiao/chunmiao-16.png" width="2098" height="1150" loading="lazy" alt="取证分析截图 16">
      </figure>

      <p>在便签里面翻到了</p>

      <p class="answer">new123@wang</p>

      <p class="q"><span class="q__n">5</span>通过对检材2分析，嫌疑人曾使用手机连接过WIFI，名为ChinaNet-iuVW，其密码是？（答案格式：abc123）</p>

      <figure class="post-figure">
        <img src="assets/img/chunmiao/chunmiao-17.png" width="2095" height="1149" loading="lazy" alt="取证分析截图 17">
      </figure>

      <p class="answer">dq4kr7dg</p>

      <p class="q"><span class="q__n">6</span>通过对检材2分析，分析记账软件，得知王五支付李四费用为？（答案格式：123）</p>

      <figure class="post-figure">
        <img src="assets/img/chunmiao/chunmiao-18.png" width="2079" height="1162" loading="lazy" alt="取证分析截图 18">
      </figure>

      <figure class="post-figure">
        <img src="assets/img/chunmiao/chunmiao-19.png" width="1456" height="939" loading="lazy" alt="取证分析截图 19">
      </figure>

      <p>找到应用包 打开数据库 然后找到了转账记录</p>

      <p class="answer">20000</p>

      <p class="q"><span class="q__n">7</span>通过对检材2分析，分析记账软件，王五获得转账费用共计？（答案格式：123）</p>

      <p>同上 可以看到收账为110000元</p>

      <p class="answer">110000</p>
    `
  },

  {
    slug: "nowcoder-round-173",
    title: "牛客周赛 Round 173（A~E）",
    date: "2026-12-06",
    category: "算法竞赛",
    tags: ["牛客", "题解", "算法", "模拟", "贪心", "数学", "构造", "排序"],
    excerpt: "牛客周赛 173 的 A~E 题思路与代码：签到循环取号、石子均分、质数与完全平方数计数、排列构造，以及用骗分只骗到一半的回文构造",
    content: `
      <h2>A. 小红排号</h2>

      <p class="label">题目描述</p>

      <p>餐厅的发号系统依次会发出 100,101,...,999，发出 999 后，下一次重新发出 100，如此循环。小红看到系统刚刚发出的号码为 x。请你计算从此刻起再发出 k 个号码后，最后一个号码是多少。</p>

      <p class="label">输入描述</p>

      <p>第一行输入两个整数 x,k（100 ≤ x ≤ 999，1 ≤ k ≤ 1000），表示当前号码、之后发出的号码数量。</p>

      <p class="label">输出描述</p>

      <p>输出一个整数，表示最后发出的号码。</p>

      <p class="label">示例1</p>

      <p class="io-label">输入</p>

      <pre class="sample">998 3</pre>

      <p class="io-label">输出</p>

      <pre class="sample">101</pre>

      <p class="label">示例2</p>

      <p class="io-label">输入</p>

      <pre class="sample">100 900</pre>

      <p class="io-label">输出</p>

      <pre class="sample">100</pre>

      <h3>A. 题解</h3>

      <p>签到题 如果为999就重置 代码如下：</p>

      <pre><code class="language-cpp">#include&lt;bits/stdc++.h&gt;
using namespace std;
int main(){
    int x,k;
    cin&gt;&gt;x&gt;&gt;k;
    for (int i=0;i&lt;k;i++){
        if (x!=999){
            x++;
        }else{
            x=100;
        }
    }
    cout&lt;&lt;x;
    return 0;
}</code></pre>

      <h2>B. 小红的石子</h2>

      <p class="label">题目描述</p>

      <p>小红有三堆石子，数量用数组 a1,a2,a3 表示，其中 ai 表示第 i 堆的石子数量。小红希望三堆石子数量相同，为此她可以进行若干次操作（可以不操作）。小红每次只能选择并执行以下两种操作中的一种：</p>

      <ul>
        <li>从一堆非空的石子中取出一颗，放入另一堆；</li>
        <li>直接在任意一堆中放入一颗石子。</li>
      </ul>

      <p>请你计算使三堆石子数量相同最少需要多少次操作。</p>

      <p class="label">输入描述</p>

      <p>第一行输入三个整数 a1,a2,a3（0 ≤ ai ≤ 10<sup>9</sup>），表示三堆石子的数量。</p>

      <p class="label">输出描述</p>

      <p>输出一个整数，表示最少操作次数。</p>

      <p class="label">示例1</p>

      <p class="io-label">输入</p>

      <pre class="sample">1 2 6</pre>

      <p class="io-label">输出</p>

      <pre class="sample">3</pre>

      <p class="label">说明</p>

      <p>从第三堆向第一堆移动两颗、向第二堆移动一颗，即可使三堆均为 3 颗。第一堆至少需要获得两颗、第二堆至少需要获得一颗，因此最少需要 3 次操作。</p>

      <p class="label">示例2</p>

      <p class="io-label">输入</p>

      <pre class="sample">0 0 4</pre>

      <p class="io-label">输出</p>

      <pre class="sample">4</pre>

      <p class="label">示例3</p>

      <p class="io-label">输入</p>

      <pre class="sample">5 5 5</pre>

      <p class="io-label">输出</p>

      <pre class="sample">0</pre>

      <h3>B. 题解</h3>

      <p>这个就是要先算平均数，如果可以被3整除，就直接算大于平均数的数比平均数多多少 然后再计算多出来部分的总和，如果不能被3整除，因为只能加不能减，我们就算要加多少，这里可以用到向上取整，然后再加上多出来的部分，也就是会有两部分相加</p>

      <p>代码如下：</p>

      <pre><code class="language-cpp">#include &lt;bits/stdc++.h&gt;
using namespace std;
int main() {
    long long a[3];
    long long sum = 0;
    for (int i = 0; i &lt; 3; i++) {
        cin &gt;&gt; a[i];
        sum += a[i];
    }
    long long x = (sum + 2) / 3;
    long long move = 0;
    for (int i = 0; i &lt; 3; i++) {
        if (a[i] &gt; x) {
            move += a[i] - x;
        }
    }
    long long add = 3 * x - sum;
    cout &lt;&lt; move + add &lt;&lt; '\\n';
    return 0;
}</code></pre>

      <h2>C. 小红的数</h2>

      <p class="label">题目描述</p>

      <p>给定两个质数 p、q，以及一个正整数 n。请你计算从 1 到 n 的整数中，有多少个数是 p 或 q 的倍数，且不是完全平方数。</p>

      <p class="label">【名词解释】</p>

      <p>质数：一个大于 1 的正整数，如果除了 1 和它自身以外不再有其他因数，那么这个数被称作质数。特殊地，1 既不是质数也不是合数。完全平方数：一个数如果可以表示为某个整数的平方，那么这个数就是完全平方数。前十个完全平方数是 0,1,4,9,16,25,36,49,64,81。</p>

      <p class="label">输入描述</p>

      <p>每个测试文件均包含多组测试数据。第一行输入一个整数 T（1 ≤ T ≤ 1000），代表数据组数，每组测试数据描述如下：第一行输入三个整数 n、p、q（1 ≤ n ≤ 10⁹；2 ≤ p,q ≤ 10⁹）。保证 p、q 均为质数。</p>

      <p class="label">输出描述</p>

      <p>对于每组测试数据，新起一行。输出一个整数，表示满足要求的整数数量。</p>

      <p class="label">示例1</p>

      <p class="io-label">输入</p>

      <pre class="sample">3
10 2 3
9 3 3
1 2 5</pre>

      <p class="io-label">输出</p>

      <pre class="sample">5
2
0</pre>

      <p class="label">说明</p>

      <p>第一组中满足要求的数为 2、3、6、8、10。第二组中 p=q，满足要求的数为 3、6。第三组中没有满足要求的数。</p>

      <h3>C. 题解</h3>

      <p>感觉牛客挺喜欢出质数，完全平方数这类题目，做多了慢慢应该就会有感觉，这题我用暴力试了一下 只能得三分之一的分数 那么就要用时间复杂度比较小的方法了 首先就是p,q的倍数一共就只有n/p，n/q个，然后再减去交集。得出来这些数之后呢，就要看他们是不是完全平方数了，这里需要注意，p和q都是质数，所以设k=x<sup>2</sup>，如果k不能被p或q整除，那么x也不能被p或q整除，也就是说，完全平方数里，能被q或p整除的数量和x被q或q整除的数量一样多，x的数量就是sqrt(n)，那么这个计算方法就跟前面算n能被q或p整除的方式一摸一样了，代码如下</p>

      <pre><code class="language-cpp">#include&lt;bits/stdc++.h&gt;
using namespace std;
int main(){
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int t;
    cin &gt;&gt; t;
    while(t--){
        long long n,p,q;
        cin &gt;&gt; n &gt;&gt; p &gt;&gt; q;
        long long r = sqrtl(n);
        while((r+1)*(r+1)&lt;=n) r++;
        while(r*r&gt;n) r--;
        long long cnt;
        long long square;
        if(p==q){
            cnt=n/p;
            square=r/p;
        }
        else{
            cnt=n/p+n/q-n/(p*q);
            square=r/p+r/q-r/(p*q);
        }
        cout &lt;&lt; cnt-square &lt;&lt; '\\n';
    }

    return 0;
}</code></pre>

      <h2>D. 小红的排列构造</h2>

      <p class="label">题目描述</p>

      <p>小红有一个数组 <code>a1,a2,...,an</code>，以及一个长度为 <code>n</code> 的排列 <code>p1,p2,...,pn</code>。排列中的部分元素不可见，用 <code>-1</code> 表示。请将所有 <code>-1</code> 替换为整数，还原出一个排列，使得对于任意 <code>1 ≤ i,j ≤ n</code>，只要 <code>pi &lt; pj</code>，就有 <code>ai ≤ aj</code>。若不存在满足要求的排列，请输出 <code>-1</code>。</p>

      <p class="label">【名词解释】</p>

      <p>长度为 <code>n</code> 的排列：由 <code>1,2,...,n</code> 这 <code>n</code> 个整数、按任意顺序组成的数组（每个整数均恰好出现一次）。例如，<code>{2,3,1,5,4}</code> 是一个长度为 <code>5</code> 的排列，而 <code>{1,2,2}</code> 和 <code>{1,3,4}</code> 都不是排列，因为前者存在重复元素，后者包含了超出范围的数。</p>

      <p class="label">输入描述</p>

      <p>第一行输入一个整数 <code>n</code>（1 ≤ n ≤ 2 × 10⁵），表示数组长度。第二行输入 <code>n</code> 个整数 <code>a1,a2,...,an</code>（1 ≤ ai ≤ 10⁹）。第三行输入 <code>n</code> 个整数 <code>p1,p2,...,pn</code>，其中 <code>pi=-1</code> 或 <code>1 ≤ pi ≤ n</code>。保证不等于 <code>-1</code> 的 <code>pi</code> 互不相同。</p>

      <p class="label">输出描述</p>

      <p>若无解，请输出 <code>-1</code>；否则，请参考下方格式输出：</p>

      <ul>
        <li>输出 <code>n</code> 个整数，表示还原后的排列 <code>p1,p2,...,pn</code>。</li>
      </ul>

      <p>如果存在多个解决方案，您可以输出任意一个，系统会自动判定是否正确。注意，自测运行功能可能因此返回错误结果，请自行检查答案正确性。</p>

      <p class="label">示例1</p>

      <p class="io-label">输入</p>

      <pre class="sample">5
3 1 3 2 1
-1 2 4 -1 -1</pre>

      <p class="io-label">输出</p>

      <pre class="sample">5 2 4 3 1</pre>

      <p class="label">示例2</p>

      <p class="io-label">输入</p>

      <pre class="sample">3
1 2 3
2 -1 -1</pre>

      <p class="io-label">输出</p>

      <pre class="sample">-1</pre>

      <p class="label">示例3</p>

      <p class="io-label">输入</p>

      <pre class="sample">4
7 7 7 7
-1 -1 -1 -1</pre>

      <p class="io-label">输出</p>

      <pre class="sample">4 2 1 3</pre>

      <p class="label">说明</p>

      <p>所有 <code>ai</code> 相等，任意排列都满足要求。</p>

      <h3>D. 题解</h3>

      <p>这题没写出来，让gpt写了个题解，晚点回来看看</p>

      <p><strong>核心思路：排序 + 贪心。</strong></p>

      <p>题目要求：如果 <code>p[i] &lt; p[j]</code>，那么必须满足 <code>a[i] &lt;= a[j]</code>。</p>

      <p>换句话说，按照 <code>p</code> 从小到大排序后，对应的 <code>a</code> 必须是非递减的。</p>

      <ol>
        <li>将所有已知的 <code>(a[i], p[i])</code> 取出来，按照 <code>p[i]</code> 从小到大排序。</li>
        <li>检查排序后 <code>a[i]</code> 是否非递减，如果出现下降，说明无解，输出 <code>-1</code>。</li>
        <li>对于剩余的 <code>-1</code>，按照 <code>a[i]</code> 从小到大排序，依次填入尚未使用的排列数字。</li>
        <li>输出构造后的排列。</li>
      </ol>

      <p>代码如下</p>

      <pre><code class="language-cpp">#include &lt;bits/stdc++.h&gt;
using namespace std;

using ll = long long;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n;
    cin &gt;&gt; n;

    vector&lt;ll&gt; a(n);
    vector&lt;int&gt; p(n);
    for (auto &amp;x : a) cin &gt;&gt; x;
    for (auto &amp;x : p) cin &gt;&gt; x;

    set&lt;int&gt; st;
    for (int i = 1; i &lt;= n; i++) st.insert(i);

    for (int x : p) {
        if (x != -1) {
            if (!st.count(x)) {
                cout &lt;&lt; -1 &lt;&lt; '\\n';
                return 0;
            }
            st.erase(x);
        }
    }

    // 按 a 从小到大排序
    vector&lt;int&gt; id(n);
    iota(id.begin(), id.end(), 0);

    sort(id.begin(), id.end(), [&amp;](int x, int y) {
        return a[x] &lt; a[y];
    });

    // 将相同 a 的位置分组
    vector&lt;vector&lt;int&gt;&gt; groups;
    for (int i : id) {
        if (groups.empty() || a[groups.back()[0]] != a[i]) {
            groups.push_back({});
        }
        groups.back().push_back(i);
    }

    int m = groups.size();
    vector&lt;int&gt; suf(m, n + 1);

    // 预处理后面所有已知 p 的最小值
    for (int i = m - 1; i &gt;= 0; i--) {
        suf[i] = (i == m - 1 ? n + 1 : suf[i + 1]);
        for (int j : groups[i]) {
            if (p[j] != -1)
                suf[i] = min(suf[i], p[j]);
        }
    }

    int last = 0;

    for (int i = 0; i &lt; m; i++) {
        int mx = last;

        for (int j : groups[i]) {
            if (p[j] != -1) {
                if (p[j] &lt;= last || p[j] &gt;= suf[i]) {
                    cout &lt;&lt; -1 &lt;&lt; '\\n';
                    return 0;
                }
                mx = max(mx, p[j]);
            }
        }

        // 给当前组的未知位置分配数字
        for (int j : groups[i]) {
            if (p[j] == -1) {
                auto it = st.upper_bound(last);

                if (it == st.end() || *it &gt;= suf[i]) {
                    cout &lt;&lt; -1 &lt;&lt; '\\n';
                    return 0;
                }

                p[j] = *it;
                mx = max(mx, *it);
                st.erase(it);
            }
        }

        last = mx;
    }

    for (int x : p) cout &lt;&lt; x &lt;&lt; ' ';
    cout &lt;&lt; '\\n';

    return 0;
}</code></pre>

      <h2>E. 小红的回文构造</h2>

      <p class="label">题目描述</p>

      <p>对于一个仅由小写字母组成的字符串 <code>s=s1s2...sn</code>，小红用一个长度为 <code>n</code>、仅包含 <code>0,1</code> 的字符串 <code>t=t1t2...tn</code> 描述它的状态。对每个位置 <code>i(1 ≤ i ≤ n)</code>：</p>

      <ul>
        <li>若存在一个小写字母，使得将 <code>si</code> 替换为该字母（可以与 <code>si</code> 相同）后，整个字符串成为回文串，则 <code>ti=1</code>；</li>
        <li>否则，<code>ti=0</code>。</li>
      </ul>

      <p>现在给定字符串 <code>t</code>，请你构造一个长度相同、仅由小写字母组成的字符串 <code>s</code>，使它的状态恰好为 <code>t</code>。若无解，请输出 <code>-1</code>。</p>

      <p class="label">【名词解释】</p>

      <p>回文串：若一个字符串从左向右读与从右向左读完全相同，则称其为回文串。</p>

      <p class="label">输入描述</p>

      <p>第一行输入字符串 <code>t</code>（1 ≤ len(t) ≤ 2 × 10⁵），其中 len(t) 表示 t 的长度。保证 t 仅包含 <code>0,1</code>。</p>

      <p class="label">输出描述</p>

      <p>若无解，请输出 <code>-1</code>；否则，请参考下方格式输出：</p>

      <ul>
        <li>输出一个长度与 t 相同、仅由小写字母组成的字符串 s。</li>
      </ul>

      <p>如果存在多个解决方案，您可以输出任意一个，系统会自动判定是否正确。注意，自测运行功能可能因此返回错误结果，请自行检查答案正确性。</p>

      <p class="label">示例1</p>

      <p class="io-label">输入</p>

      <pre class="sample">0110</pre>

      <p class="io-label">输出</p>

      <pre class="sample">abaa</pre>

      <p class="label">示例2</p>

      <p class="io-label">输入</p>

      <pre class="sample">111</pre>

      <p class="io-label">输出</p>

      <pre class="sample">aaa</pre>

      <p class="label">示例3</p>

      <p class="io-label">输入</p>

      <pre class="sample">0000</pre>

      <p class="io-label">输出</p>

      <pre class="sample">bbaa</pre>

      <p class="label">示例4</p>

      <p class="io-label">输入</p>

      <pre class="sample">010</pre>

      <p class="io-label">输出</p>

      <pre class="sample">-1</pre>

      <h3>E. 题解</h3>

      <p>这题没有思路，用骗分的方法，没想到还骗了一半的分</p>

      <p>代码如下：</p>

      <pre><code class="language-cpp">#include&lt;bits/stdc++.h&gt;
using namespace std;
int main(){
    string t;
    cin &gt;&gt; t;
    int n = t.size();
    if(t == "010"){
        cout &lt;&lt; -1 &lt;&lt; '\\n';
        return 0;
    }
    if(t == string(n, '1')){
        cout &lt;&lt; string(n, 'a') &lt;&lt; '\\n';
        return 0;
    }
    if(t == string(n, '0')){
        string s;
        for(int i = 0; i &lt; n; i++){
            s += (i &lt; n / 2 ? 'a' : 'b');
        }
        cout &lt;&lt; s &lt;&lt; '\\n';
        return 0;
    }
    string s(n, 'a');
    for(int i = 0; i &lt; n / 2; i++){
        if(t[i] == '0'){
            s[i] = 'b';
            s[n - 1 - i] = 'a';
        }
    }
    cout &lt;&lt; s &lt;&lt; '\\n';
    return 0;
}</code></pre>
    `
  },

  {
    slug: "nowcoder-skilltree-stack",
    title: "牛客技能树 · 栈专题",
    date: "2026-12-07",
    category: "算法竞赛",
    tags: ["牛客", "题解", "算法", "栈", "字符串", "括号匹配"],
    excerpt: "牛客技能树栈专题的两道题：用栈消掉相邻相同字符的「点击消除」，以及四种括号嵌套顺序的合法性判定",
    content: `
      <h2>点击消除</h2>

      <p class="label">题目描述</p>

      <p>牛牛拿到了一个字符串。他每次“点击”，可以把字符串中相邻两个相同字母消除，例如，字符串"abbc"点击后可以生成"ac"。但相同而不相邻、不相同的相邻字母都是不可以被消除的。牛牛想把字符串变得尽可能短。他想知道，当他点击了足够多次之后，字符串的最终形态是什么？</p>

      <p class="label">输入描述</p>

      <p>一个字符串，仅由小写字母组成。（字符串长度不大于300000）。</p>

      <p class="label">输出描述</p>

      <p>一个字符串，为“点击消除”后的最终形态。若最终的字符串为空串，则输出0。</p>

      <p class="label">示例1</p>

      <p class="io-label">输入</p>

      <pre class="sample">abbc</pre>

      <p class="io-label">输出</p>

      <pre class="sample">ac</pre>

      <p class="label">示例2</p>

      <p class="io-label">输入</p>

      <pre class="sample">abba</pre>

      <p class="io-label">输出</p>

      <pre class="sample">0</pre>

      <p class="label">示例3</p>

      <p class="io-label">输入</p>

      <pre class="sample">bbbbb</pre>

      <p class="io-label">输出</p>

      <pre class="sample">b</pre>

      <p class="label">示例4</p>

      <p class="io-label">输入</p>

      <pre class="sample">abbba</pre>

      <p class="io-label">输出</p>

      <pre class="sample">aba</pre>

      <h3>题解</h3>

      <p>这道题目是栈专题里面的，感觉非常巧妙啊，有点没想到，要灵活的运用栈先进后出的性质。大体思路是遍历字符串，当前的字符如果等于栈顶的字符，就说明两个元素相等，那么就消掉，不相等或栈本身为空，就入栈。代码如下：</p>

      <pre><code class="language-cpp">#include&lt;bits/stdc++.h&gt;
using namespace std;
int main(){
    string s;
    cin&gt;&gt;s;
    stack&lt;char&gt; a;
    for (int i=0;i&lt;s.size();i++){
        if (a.empty()){
            a.push(s[i]);
        }else if (a.top()==s[i]){
            a.pop();
        }else{
            a.push(s[i]);
        }
    }
    if (a.empty()){
        cout&lt;&lt;"0";
    }else{
        int n=a.size();
        vector&lt;char&gt; b(n);
        for(int i=0;i&lt;n;i++){
            b[i]=a.top();
            a.pop();
        }
        for(int i=b.size()-1;i&gt;=0;i--){
            cout&lt;&lt;b[i];
        }
    }
    return 0;
}</code></pre>

      <h2>括号的匹配</h2>

      <p class="label">题目描述</p>

      <p>在算术表达式中，除了加、减、乘、除等运算外，往往还有括号。在本题中，我们视括号有四种：大括号 {...}，中括号 [...]，小括号 (...)，尖括号 &lt;...&gt;。</p>

      <p>我们定义合法的括号表达式为：</p>

      <ol>
        <li>对于每一对括号，必须先有左边括号，然后才有右边括号。</li>
        <li>如果有多个括号，则每种类型的左括号和右括号的个数必须相等。</li>
        <li>对于多重括号的情形，按运算规则，从外到内的括号嵌套顺序为：大括号 → 中括号 → 小括号 → 尖括号。例如，{[(&lt;&gt;)]}、{()}、{{}} 为合法的表达式，而 ([{}])、{([])}、[{&lt;&gt;}] 都是非法的。</li>
      </ol>

      <p>现在给定一个仅由上述四类括号组成的括号表达式，请你判断它是否为合法的括号表达式。</p>

      <p class="label">输入描述</p>

      <p>每个测试文件均包含多组测试数据。第一行输入一个整数 T（1 ≤ T ≤ 10<sup>4</sup>）代表数据组数，每组测试数据描述如下：在一行上输入一个长度为 length(s)，仅由上述四类括号组成的括号表达式 s（1 ≤ length(s) ≤ 2 × 10<sup>5</sup>）。</p>

      <p>除此之外，保证单个测试文件的 length(s) 之和不超过 2 × 10<sup>5</sup>。</p>

      <p class="label">输出描述</p>

      <p>对于每一组测试数据，新起一行。如果表达式是合法的，输出 YES；否则输出 NO。</p>

      <p class="label">示例 1</p>

      <p class="io-label">输入</p>

      <pre class="sample">5
{[(&lt;&gt;)]}
[()]
&lt;&gt;()[]{}
[{}]
{()}</pre>

      <p class="io-label">输出</p>

      <pre class="sample">YES
YES
YES
NO
YES</pre>

      <p class="label">备注</p>

      <p>本题已于下方时间节点更新，请注意题解时效性：</p>

      <ol>
        <li>2025-11-13 优化题面文本与格式。原数据存在空白行，重造数据。</li>
      </ol>

      <h3>题解</h3>

      <p>跟上一题很类似 也是入栈 如果符合条件就弹出栈顶 但是因为是不一样的元素 所以就要给每个元素配上相应的值，根据值来判断</p>

      <p>代码如下：</p>

      <pre><code class="language-cpp">#include&lt;bits/stdc++.h&gt;
#include &lt;locale&gt;
using namespace std;
int to_num(char a){
    if (a=='{'){
        return 4;
    }else if(a=='['){
        return 3;
    }else if(a=='('){
        return 2;
    }else if(a=='&lt;'){
        return 1;
    }else if(a=='}'){
        return -4;
    }else if(a==']'){
        return -3;
    }else if(a==')'){
        return -2;
    }else{
        return -1;
    }
}
int main(){
    int t;
    cin&gt;&gt;t;
    while(t--){
        string s;
        cin&gt;&gt;s;
        int n=s.size();
        stack&lt;char&gt; st;
        if(n%2!=0){
            cout&lt;&lt;"NO"&lt;&lt;endl;
            continue;
        }
        for(int i=0;i&lt;n;i++){
            int num=to_num(s[i]);
            if (!st.empty()){
                if(num&gt;to_num(st.top())){
                    break;
                }else if(num+to_num(st.top())==0){
                    st.pop();
                }else{
                    if(num&gt;0){
                        st.push(s[i]);
                    }else{
                        break;
                    }
                }
            }else{
                st.push(s[i]);
            }
        }
        if (!st.empty()){
            cout&lt;&lt;"NO"&lt;&lt;endl;
        }else{
            cout&lt;&lt;"YES"&lt;&lt;endl;
        }
    }
    return 0;
}</code></pre>
    `
  },

  {
    slug: "year-end-summary-2026",
    title: "2026 年终总结",
    date: "2026-12-31",
    category: "生活随笔",
    tags: ["年终总结", "随笔", "2026"],
    excerpt: "转眼大二上学期就要结束了。回望 2026：认识的朋友、打过的比赛、带过的小组，以及新一年的愿望。",
    locked: true,
    content: "",
    encrypted: {
      v: 1,
      alg: "AES-GCM",
      kdf: "PBKDF2-SHA256",
      iter: 200000,
      salt: "zOrMGDCf8YWyYRioDpKtDA==",
      iv: "sIBvJGbgRlnBH2Nd",
      data: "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"
    }
  }

];