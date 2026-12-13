/* js/settings.js */
(function(){

  function render(){
    var root = document.getElementById('page-content');
    root.innerHTML = '<div class="card card-pad">' + window.GWUI.skeletonLine(30) + window.GWUI.skeletonBlock(220) + '</div>';
    setTimeout(actualRender, 220);
  }

  function currencyRows(settings){
    var rates = settings.currencyRates;
    return Object.keys(rates).map(function(code){
      var c = rates[code];
      var isBase = code === 'USD';
      return '<div class="rate-row">' +
        '<div class="rate-code">' + code + '</div>' +
        '<input class="input" data-rate-name="' + code + '" value="' + window.GWUI.escapeHtml(c.name) + '"' + (isBase ? ' disabled' : '') + '>' +
        '<input class="input" type="number" step="0.0001" min="0" data-rate-value="' + code + '" value="' + c.rate + '"' + (isBase ? ' disabled' : '') + '>' +
        (isBase ? '' : '<button class="btn btn-ghost btn-icon" data-act="delete-currency" data-code="' + code + '" title="Delete">' + window.GWUI.icons.delete + '</button>') +
      '</div>';
    }).join('');
  }

  function currencyOptions(settings){
    return Object.keys(settings.currencyRates).map(function(code){
      var sel = settings.activeCurrency === code ? ' selected' : '';
      return '<option value="' + code + '"' + sel + '>' + code + ' — ' + window.GWUI.escapeHtml(settings.currencyRates[code].name) + '</option>';
    }).join('');
  }

  function modalManagerHTML(context, settings){
    var group = settings[context];
    var items = group.list.map(function(m){
      var isActive = group.activeId === m.id;
      return '<div class="modal-manager-item">' +
        '<div>' +
          '<div class="mm-title">' + window.GWUI.escapeHtml(m.title) + (isActive ? ' <span class="badge badge-approved">active</span>' : '') + '</div>' +
          '<div class="mm-body">' + window.GWUI.escapeHtml(m.body) + '</div>' +
        '</div>' +
        '<div class="mm-actions">' +
          '<label class="checkbox-row" style="margin:0;"><input type="checkbox" data-act="toggle-enabled" data-context="' + context + '" data-id="' + m.id + '" ' + (m.enabled ? 'checked' : '') + '><span data-i18n="settings.enabled"></span></label>' +
          '<button class="btn btn-sm btn-secondary" data-act="set-active-modal" data-context="' + context + '" data-id="' + m.id + '" ' + (isActive ? 'disabled' : '') + ' data-i18n="settings.setActive"></button>' +
          '<button class="btn btn-sm btn-ghost btn-icon" data-act="delete-modal" data-context="' + context + '" data-id="' + m.id + '" title="Delete">' + window.GWUI.icons.delete + '</button>' +
        '</div>' +
      '</div>';
    }).join('') || '<p class="text-muted" data-i18n="common.noData"></p>';

    return items +
      '<div class="divider"></div>' +
      '<form data-create-modal="' + context + '">' +
        '<div class="field"><label data-i18n="settings.modalTitle"></label><input class="input" name="title" required></div>' +
        '<div class="field"><label data-i18n="settings.modalBody"></label><textarea class="textarea" name="body" required></textarea></div>' +
        '<button type="submit" class="btn btn-primary btn-sm">' + window.GWUI.icons.add + '<span data-i18n="settings.createModal"></span></button>' +
      '</form>';
  }

  function auditLogHTML(){
    var log = window.GWStorage.getAuditLog().slice(0, 30);
    if(!log.length) return '<p class="text-muted" data-i18n="common.noData"></p>';
    return '<div class="audit-log">' + log.map(function(l){
      var d = new Date(l.timestamp);
      return '<div class="audit-log-row"><span class="a-action">' + window.GWUI.escapeHtml(l.action) + '</span><span class="a-time">' + d.toLocaleString() + '</span></div>';
    }).join('') + '</div>';
  }

  function actualRender(){
    var root = document.getElementById('page-content');
    var settings = window.GWStorage.getSettings();
    var lang = window.GWTranslator.getLang();

    root.innerHTML =
      '<div class="page-header"><div><h1 data-i18n="settings.title"></h1><p data-i18n="settings.subtitle"></p></div></div>' +

      '<div class="settings-grid">' +
        '<div>' +
          '<div class="card card-pad settings-section">' +
            '<div class="section-title" data-i18n="settings.language"></div>' +
            '<div class="lang-toggle-group">' +
              '<button class="toggle-btn' + (lang === 'en' ? ' is-active' : '') + '" data-act="set-lang" data-lang="en" data-i18n="settings.english"></button>' +
              '<button class="toggle-btn' + (lang === 'es' ? ' is-active' : '') + '" data-act="set-lang" data-lang="es" data-i18n="settings.spanish"></button>' +
            '</div>' +
          '</div>' +

          '<div class="card card-pad settings-section">' +
            '<div class="section-title" data-i18n="settings.currency"></div>' +
            '<div id="rate-rows">' + currencyRows(settings) + '</div>' +
            '<button class="btn btn-secondary btn-sm" id="save-rates-btn" style="margin-top:6px;" data-i18n="common.save"></button>' +
            '<div class="divider"></div>' +
            '<div class="field"><label data-i18n="settings.activeCurrency"></label>' +
              '<select class="select" id="active-currency-select">' + currencyOptions(settings) + '</select>' +
            '</div>' +
            '<div class="divider"></div>' +
            '<div class="section-title" data-i18n="settings.addCurrency"></div>' +
            '<form id="add-currency-form" class="form-row-3">' +
              '<div class="field"><label data-i18n="settings.code"></label><input class="input" name="code" maxlength="6" required></div>' +
              '<div class="field"><label data-i18n="settings.name"></label><input class="input" name="name" required></div>' +
              '<div class="field"><label data-i18n="settings.rate"></label><input class="input" type="number" step="0.0001" min="0" name="rate" required></div>' +
              '<div style="grid-column:1/-1;"><button type="submit" class="btn btn-primary btn-sm">' + window.GWUI.icons.add + '<span data-i18n="settings.addCurrency"></span></button></div>' +
            '</form>' +
          '</div>' +

          '<div class="card card-pad settings-section">' +
            '<div class="section-title" data-i18n="settings.serverLabel"></div>' +
            '<form id="server-label-form" style="display:flex;gap:8px;align-items:flex-end;">' +
              '<div class="field" style="flex:1;margin-bottom:0;"><input class="input" name="label" value="' + window.GWUI.escapeHtml(settings.serverSubmitLabel) + '" required></div>' +
              '<button type="submit" class="btn btn-primary btn-sm" data-i18n="settings.saveLabel"></button>' +
            '</form>' +
          '</div>' +
        '</div>' +

        '<div>' +
          '<div class="card card-pad settings-section">' +
            '<div class="section-title" data-i18n="settings.withdrawalModals"></div>' +
            '<div id="withdrawal-modal-list">' + modalManagerHTML('withdrawalModals', settings) + '</div>' +
          '</div>' +
          '<div class="card card-pad settings-section">' +
            '<div class="section-title" data-i18n="settings.serverModals"></div>' +
            '<div id="server-modal-list">' + modalManagerHTML('serverModals', settings) + '</div>' +
          '</div>' +
          '<div class="card card-pad settings-section">' +
            '<div class="section-title" data-i18n="settings.auditLog"></div>' +
            '' + auditLogHTML() +
          '</div>' +
        '</div>' +
      '</div>';

    window.GWTranslator.apply();
    wireEvents();
  }

  function wireEvents(){
    var root = document.getElementById('page-content');

    root.querySelectorAll('[data-act="set-lang"]').forEach(function(btn){
      btn.addEventListener('click', function(){
        window.GWTranslator.setLang(btn.getAttribute('data-lang'));
        actualRender();
      });
    });

    var saveRatesBtn = document.getElementById('save-rates-btn');
    saveRatesBtn.addEventListener('click', function(){
      var rates = window.GWCurrency.getRates();
      root.querySelectorAll('[data-rate-value]').forEach(function(input){
        var code = input.getAttribute('data-rate-value');
        if(rates[code]) rates[code].rate = parseFloat(input.value) || rates[code].rate;
      });
      root.querySelectorAll('[data-rate-name]').forEach(function(input){
        var code = input.getAttribute('data-rate-name');
        if(rates[code] && !input.disabled) rates[code].name = input.value;
      });
      window.GWCurrency.saveRates(rates);
      window.GWUI.toast('Currency rates saved', 'success');
      actualRender();
    });

    root.querySelectorAll('[data-act="delete-currency"]').forEach(function(btn){
      btn.addEventListener('click', function(){
        window.GWCurrency.deleteCurrency(btn.getAttribute('data-code'));
        window.GWUI.toast('Currency removed', 'success');
        actualRender();
      });
    });

    var activeCurrencySelect = document.getElementById('active-currency-select');
    activeCurrencySelect.addEventListener('change', function(){
      window.GWCurrency.setActive(activeCurrencySelect.value);
      window.GWUI.toast('Active currency updated', 'success');
      window.GWNav.init();
      actualRender();
    });

    var addCurrencyForm = document.getElementById('add-currency-form');
    addCurrencyForm.addEventListener('submit', function(e){
      e.preventDefault();
      var fd = new FormData(addCurrencyForm);
      var code = (fd.get('code') || '').toUpperCase().trim();
      var name = (fd.get('name') || '').trim();
      var rate = parseFloat(fd.get('rate'));
      if(!code || !name || isNaN(rate) || rate <= 0){
        window.GWUI.toast('Please provide a valid code, name, and rate', 'error');
        return;
      }
      window.GWCurrency.addCurrency(code, name, rate);
      window.GWUI.toast('Currency added', 'success');
      actualRender();
    });

    var serverLabelForm = document.getElementById('server-label-form');
    serverLabelForm.addEventListener('submit', function(e){
      e.preventDefault();
      var fd = new FormData(serverLabelForm);
      var label = (fd.get('label') || '').trim();
      if(!label){ window.GWUI.toast('Label cannot be empty', 'error'); return; }
      var s = window.GWStorage.getSettings();
      s.serverSubmitLabel = label;
      window.GWStorage.saveSettings(s);
      window.GWUI.toast('Server submit label saved', 'success');
    });

    ['withdrawalModals', 'serverModals'].forEach(function(context){
      var createForm = document.querySelector('[data-create-modal="' + context + '"]');
      if(createForm){
        createForm.addEventListener('submit', function(e){
          e.preventDefault();
          var fd = new FormData(createForm);
          var title = (fd.get('title') || '').trim();
          var body = (fd.get('body') || '').trim();
          if(!title || !body){ window.GWUI.toast('Title and body are required', 'error'); return; }
          var s = window.GWStorage.getSettings();
          var id = window.GWStorage.uid('m');
          s[context].list.push({ id: id, title: title, body: body, enabled: true });
          if(!s[context].activeId) s[context].activeId = id;
          window.GWStorage.saveSettings(s);
          window.GWUI.toast('Modal created', 'success');
          actualRender();
        });
      }
    });

    root.querySelectorAll('[data-act="toggle-enabled"]').forEach(function(chk){
      chk.addEventListener('change', function(){
        var context = chk.getAttribute('data-context');
        var id = chk.getAttribute('data-id');
        var s = window.GWStorage.getSettings();
        var item = s[context].list.find(function(m){ return m.id === id; });
        if(item){ item.enabled = chk.checked; window.GWStorage.saveSettings(s); window.GWUI.toast('Modal updated', 'success'); }
      });
    });

    root.querySelectorAll('[data-act="set-active-modal"]').forEach(function(btn){
      btn.addEventListener('click', function(){
        var context = btn.getAttribute('data-context');
        var id = btn.getAttribute('data-id');
        var s = window.GWStorage.getSettings();
        s[context].activeId = id;
        window.GWStorage.saveSettings(s);
        window.GWUI.toast('Active modal set', 'success');
        actualRender();
      });
    });

    root.querySelectorAll('[data-act="delete-modal"]').forEach(function(btn){
      btn.addEventListener('click', function(){
        var context = btn.getAttribute('data-context');
        var id = btn.getAttribute('data-id');
        window.GWUI.confirm({
          title: 'Delete modal',
          message: 'This will permanently delete this modal configuration. Continue?',
          confirmText: window.GWTranslator.t('common.delete'),
          danger: true
        }).then(function(ok){
          if(!ok) return;
          var s = window.GWStorage.getSettings();
          s[context].list = s[context].list.filter(function(m){ return m.id !== id; });
          if(s[context].activeId === id) s[context].activeId = s[context].list.length ? s[context].list[0].id : null;
          window.GWStorage.saveSettings(s);
          window.GWUI.toast('Modal deleted', 'success');
          actualRender();
        });
      });
    });
  }

  window.GWPageRefresh = render;
  document.addEventListener('DOMContentLoaded', render);
})();
