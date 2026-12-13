/* js/ui.js - toast, modal, confirm dialog, skeleton helpers */
(function(){

  function escapeHtml(str){
    if(str === null || str === undefined) return '';
    return String(str)
      .replace(/&/g,'&amp;')
      .replace(/</g,'&lt;')
      .replace(/>/g,'&gt;')
      .replace(/"/g,'&quot;')
      .replace(/'/g,'&#39;');
  }

  var ICONS = {
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="6" y1="6" x2="18" y2="18"/><line x1="18" y1="6" x2="6" y2="18"/></svg>',
    add: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>',
    delete: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>',
    edit: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>',
    refresh: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="23 4 23 10 17 10"/><polyline points="1 20 1 14 7 14"/><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/></svg>',
    eye: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8Z"/><circle cx="12" cy="12" r="3"/></svg>',
    info: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>'
  };

  function toast(message, type, ms){
    type = type || 'info';
    ms = ms || 3200;
    var root = document.getElementById('toast-root');
    if(!root) return;
    var el = document.createElement('div');
    el.className = 'toast toast-' + type;
    el.textContent = message;
    root.appendChild(el);
    setTimeout(function(){
      el.style.transition = 'opacity .2s ease';
      el.style.opacity = '0';
      setTimeout(function(){ if(el.parentNode) el.parentNode.removeChild(el); }, 220);
    }, ms);
  }

  var activeModalCleanup = null;

  function trapFocus(container, evt){
    if(evt.key !== 'Tab') return;
    var focusable = container.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
    if(!focusable.length) return;
    var first = focusable[0], last = focusable[focusable.length-1];
    if(evt.shiftKey && document.activeElement === first){ evt.preventDefault(); last.focus(); }
    else if(!evt.shiftKey && document.activeElement === last){ evt.preventDefault(); first.focus(); }
  }

  function closeModal(){
    if(activeModalCleanup){ activeModalCleanup(); activeModalCleanup = null; }
  }

  function openModal(opts){
    closeModal();
    opts = opts || {};
    var overlay = document.createElement('div');
    overlay.className = 'modal-overlay';
    var modal = document.createElement('div');
    modal.className = 'modal';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');

    var header = document.createElement('div');
    header.className = 'modal-header';
    var h3 = document.createElement('h3');
    h3.textContent = opts.title || '';
    var closeBtn = document.createElement('button');
    closeBtn.className = 'modal-close';
    closeBtn.setAttribute('aria-label', 'Close');
    closeBtn.innerHTML = ICONS.close;
    header.appendChild(h3);
    header.appendChild(closeBtn);

    var body = document.createElement('div');
    body.className = 'modal-body';
    body.innerHTML = opts.bodyHTML || '';

    modal.appendChild(header);
    modal.appendChild(body);

    if(opts.footerHTML){
      var footer = document.createElement('div');
      footer.className = 'modal-footer';
      footer.innerHTML = opts.footerHTML;
      modal.appendChild(footer);
    }

    overlay.appendChild(modal);
    document.body.appendChild(overlay);

    var previouslyFocused = document.activeElement;

    function onKeydown(e){
      if(e.key === 'Escape'){ e.preventDefault(); doClose(); }
      trapFocus(modal, e);
    }
    function onOverlayClick(e){
      if(e.target === overlay){ doClose(); }
    }
    function doClose(){
      document.removeEventListener('keydown', onKeydown, true);
      overlay.removeEventListener('click', onOverlayClick);
      if(overlay.parentNode) overlay.parentNode.removeChild(overlay);
      if(previouslyFocused && previouslyFocused.focus) previouslyFocused.focus();
      if(typeof opts.onClose === 'function') opts.onClose();
    }

    closeBtn.addEventListener('click', doClose);
    overlay.addEventListener('click', onOverlayClick);
    document.addEventListener('keydown', onKeydown, true);

    activeModalCleanup = doClose;

    setTimeout(function(){ closeBtn.focus(); }, 10);

    return { close: doClose, root: modal, footerEl: modal.querySelector('.modal-footer') };
  }

  function confirmDialog(opts){
    opts = opts || {};
    return new Promise(function(resolve){
      var footerHTML =
        '<button class="btn btn-secondary" data-act="cancel">' + escapeHtml(opts.cancelText || 'Cancel') + '</button>' +
        '<button class="btn ' + (opts.danger ? 'btn-danger' : 'btn-primary') + '" data-act="confirm">' + escapeHtml(opts.confirmText || 'Confirm') + '</button>';

      var handle = openModal({
        title: opts.title || 'Please confirm',
        bodyHTML: '<p>' + escapeHtml(opts.message || 'Are you sure?') + '</p>',
        footerHTML: footerHTML,
        onClose: function(){ resolve(false); }
      });

      var settled = false;
      handle.footerEl.addEventListener('click', function(e){
        var btn = e.target.closest('[data-act]');
        if(!btn) return;
        settled = true;
        var result = btn.getAttribute('data-act') === 'confirm';
        handle.close();
        resolve(result);
      });
    });
  }

  function skeletonLine(widthPct){
    return '<div class="skeleton skeleton-line" style="width:' + (widthPct || 100) + '%"></div>';
  }

  function skeletonBlock(height){
    return '<div class="skeleton skeleton-block" style="height:' + (height || 60) + 'px"></div>';
  }

  function skeletonStatCards(count){
    var html = '<div class="stat-grid">';
    for(var i=0;i<count;i++){
      html += '<div class="stat-card">' + skeletonLine(50) + skeletonLine(70) + '</div>';
    }
    html += '</div>';
    return html;
  }

  function skeletonTableRows(rows, cols){
    var html = '';
    for(var r=0;r<rows;r++){
      html += '<tr class="skeleton-row">';
      for(var c=0;c<cols;c++){ html += '<td>' + skeletonLine(70) + '</td>'; }
      html += '</tr>';
    }
    return html;
  }

  window.GWUI = {
    icons: ICONS,
    escapeHtml: escapeHtml,
    toast: toast,
    openModal: openModal,
    closeModal: closeModal,
    confirm: confirmDialog,
    skeletonLine: skeletonLine,
    skeletonBlock: skeletonBlock,
    skeletonStatCards: skeletonStatCards,
    skeletonTableRows: skeletonTableRows
  };
})();
