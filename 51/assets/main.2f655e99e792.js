
(function(){
  "use strict";

  var toastEl = document.getElementById('toast');
  var toastTimer = null;
  function showToast(msg){
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    if(toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function(){
      toastEl.classList.remove('show');
    }, 2200);
  }

  /* 移动端导航折叠 */
  var navToggle = document.getElementById('navToggle');
  var mainNav = document.getElementById('mainNav');
  var navToggleText = document.getElementById('navToggleText');
  navToggle.addEventListener('click', function(){
    var isOpen = mainNav.classList.toggle('open');
    navToggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    navToggleText.textContent = isOpen ? '收起导航' : '展开导航';
  });
  mainNav.querySelectorAll('a').forEach(function(link){
    link.addEventListener('click', function(){
      if(window.matchMedia('(max-width:1023px)').matches){
        mainNav.classList.remove('open');
        navToggle.setAttribute('aria-expanded','false');
        navToggleText.textContent = '展开导航';
      }
    });
  });

  /* 复制链接 / 关键词 */
  function copyText(text, okMsg){
    if(navigator.clipboard && navigator.clipboard.writeText){
      navigator.clipboard.writeText(text).then(function(){
        showToast(okMsg);
      }).catch(function(){
        showToast('复制失败，请手动选择文本复制');
      });
    }else{
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly','');
      ta.style.position = 'fixed';
      ta.style.left = '-9999px';
      document.body.appendChild(ta);
      ta.select();
      try{
        document.execCommand('copy');
        showToast(okMsg);
      }catch(e){
        showToast('复制失败，请手动选择文本复制');
      }
      document.body.removeChild(ta);
    }
  }
  document.getElementById('copyLinkBtn').addEventListener('click', function(){
    copyText(window.location.href, '本页链接已复制');
  });
  document.getElementById('copyEntryBtn').addEventListener('click', function(){
    copyText('51官网首页进入', '入口关键词已复制');
  });

  /* 收藏状态切换 */
  var favBtn = document.getElementById('favBtn');
  var faved = false;
  try{ faved = localStorage.getItem('fav_51_home') === '1'; }catch(e){}
  function renderFav(){
    favBtn.classList.toggle('on', faved);
    favBtn.setAttribute('aria-pressed', faved ? 'true' : 'false');
    favBtn.textContent = faved ? '★ 已收藏' : '☆ 收藏本页';
  }
  renderFav();
  favBtn.addEventListener('click', function(){
    faved = !faved;
    try{ localStorage.setItem('fav_51_home', faved ? '1' : '0'); }catch(e){}
    renderFav();
    showToast(faved ? '已收藏本页' : '已取消收藏');
  });

  /* 点赞数字变化 */
  var likeBtn = document.getElementById('likeBtn');
  var likeCount = document.getElementById('likeCount');
  var liked = false;
  var baseLikes = 128;
  try{
    if(localStorage.getItem('like_51_home') === '1'){ liked = true; }
    var savedCount = parseInt(localStorage.getItem('like_51_count') || '0', 10);
    if(!isNaN(savedCount) && savedCount > 0){ baseLikes = savedCount; }
  }catch(e){}
  function renderLike(){
    likeCount.textContent = baseLikes + (liked ? 1 : 0);
    likeBtn.classList.toggle('on', liked);
    likeBtn.setAttribute('aria-pressed', liked ? 'true' : 'false');
  }
  renderLike();
  likeBtn.addEventListener('click', function(){
    liked = !liked;
    try{
      localStorage.setItem('like_51_home', liked ? '1' : '0');
      localStorage.setItem('like_51_count', String(baseLikes));
    }catch(e){}
    renderLike();
    showToast(liked ? '感谢反馈，已记为有用' : '已取消点赞');
  });

  /* 搜索 + 标签筛选 */
  var cards = Array.prototype.slice.call(document.querySelectorAll('#featureGrid .card'));
  var searchInput = document.getElementById('searchInput');
  var chips = Array.prototype.slice.call(document.querySelectorAll('#chipGroup .chip'));
  var resultLine = document.getElementById('resultLine');
  var emptyTip = document.getElementById('emptyTip');
  var activeChip = 'all';

  function applyFilter(){
    var kw = (searchInput.value || '').trim().toLowerCase();
    var shown = 0;
    cards.forEach(function(card){
      var text = (card.textContent + ' ' + (card.getAttribute('data-key') || '')).toLowerCase();
      var matchChip = activeChip === 'all' || text.indexOf(activeChip.toLowerCase()) > -1;
      var matchKw = kw === '' || text.indexOf(kw) > -1;
      var ok = matchChip && matchKw;
      card.style.display = ok ? '' : 'none';
      if(ok) shown++;
    });
    resultLine.textContent = '当前显示 ' + shown + ' 条内容（共 ' + cards.length + ' 条）';
    emptyTip.style.display = shown === 0 ? 'block' : 'none';
  }

  searchInput.addEventListener('input', applyFilter);
  chips.forEach(function(chip){
    chip.addEventListener('click', function(){
      chips.forEach(function(c){ c.setAttribute('aria-pressed','false'); });
      chip.setAttribute('aria-pressed','true');
      activeChip = chip.getAttribute('data-filter') || 'all';
      applyFilter();
    });
  });
  applyFilter();

  /* FAQ 展开折叠 */
  document.querySelectorAll('.faq-item').forEach(function(item){
    var btn = item.querySelector('.faq-q');
    var panel = item.querySelector('.faq-a');
    btn.addEventListener('click', function(){
      var open = item.classList.toggle('open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      panel.style.maxHeight = open ? panel.scrollHeight + 'px' : '0px';
    });
  });

  /* 弹窗 */
  function openModal(id){
    var m = document.getElementById(id);
    if(!m) return;
    m.classList.add('show');
    var first = m.querySelector('textarea, button');
    if(first) first.focus();
  }
  function closeModal(id){
    var m = document.getElementById(id);
    if(m) m.classList.remove('show');
  }
  document.getElementById('reportBtn').addEventListener('click', function(){ openModal('reportModal'); });
  document.getElementById('submitBtn').addEventListener('click', function(){ openModal('submitModal'); });
  document.getElementById('shareBtn').addEventListener('click', function(){
    showToast('可复制本页链接后分享给需要的朋友');
  });
  document.querySelectorAll('[data-close]').forEach(function(btn){
    btn.addEventListener('click', function(){
      closeModal(btn.getAttribute('data-close'));
    });
  });
  document.querySelectorAll('.modal-mask').forEach(function(mask){
    mask.addEventListener('click', function(e){
      if(e.target === mask) mask.classList.remove('show');
    });
  });
  document.addEventListener('keydown', function(e){
    if(e.key === 'Escape'){
      document.querySelectorAll('.modal-mask.show').forEach(function(m){
        m.classList.remove('show');
      });
    }
  });
  document.getElementById('reportSend').addEventListener('click', function(){
    var val = (document.getElementById('reportText').value || '').trim();
    if(!val){
      showToast('请先填写反馈内容');
      return;
    }
    document.getElementById('reportText').value = '';
    closeModal('reportModal');
    showToast('反馈已提交，感谢你的帮助');
  });
  document.getElementById('submitSend').addEventListener('click', function(){
    var val = (document.getElementById('submitText').value || '').trim();
    if(!val){
      showToast('请先填写投稿主题与联系方式');
      return;
    }
    document.getElementById('submitText').value = '';
    closeModal('submitModal');
    showToast('投稿信息已提交，我们会尽快查看');
  });

  /* 回到顶部 */
  var toTop = document.getElementById('toTop');
  function toggleTop(){
    if(window.scrollY > 320){
      toTop.classList.add('show');
    }else{
      toTop.classList.remove('show');
    }
  }
  window.addEventListener('scroll', toggleTop, {passive:true});
  toggleTop();
  toTop.addEventListener('click', function(){
    window.scrollTo({top:0, behavior:'smooth'});
  });

})();
