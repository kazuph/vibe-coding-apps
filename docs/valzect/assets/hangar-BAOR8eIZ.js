var e=`    <main>
      <canvas id="view" aria-label="ヴァルゼクト 3Dモデル"></canvas>
      <section id="hud">
        <header>
          <a id="back" href="./">‹ TITLE</a>
          <div>
            <span>裂界合体 ヴァルゼクト</span>
            <h1>VALZECT</h1>
          </div>
          <div class="status">HANGAR &nbsp; / &nbsp; 01 <b>● ONLINE</b></div>
        </header>
        <nav>
          <small>01 &nbsp; / &nbsp; FORM</small>
          <div id="forms"></div>
        </nav>
        <aside>
          <small>02 &nbsp; / &nbsp; LIGHT</small>
          <div id="lights"></div>
        </aside>
        <footer>
          <div class="row">
            <button id="spin">自動旋回</button><button id="reset">視点リセット</button
            ><span id="caption"></span><button id="hide">全画面鑑賞</button>
          </div>
          <div class="row controls">
            <button id="play">▶　再生</button
            ><input type="range" aria-label="変形位置" id="time" min="0" max="1000" value="0" /><output
              >000%</output
            ><i>2.00 SEC</i>
          </div>
        </footer>
      </section>
      <button id="show" hidden>操作を表示</button>
    </main>
`;export{e as default};