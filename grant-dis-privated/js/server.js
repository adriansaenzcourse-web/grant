/* js/server.js */
(function(){

  function render(){
    var root = document.getElementById('page-content');
    root.innerHTML = '<div class="card card-pad">' + window.GWUI.skeletonLine(30) + window.GWUI.skeletonBlock(220) + '</div>';
    setTimeout(actualRender, 220);
  }

  function actualRender(){
    var root = document.getElementById('page-content');
    var profile = window.GWStorage.getActiveProfile();

    if(!profile){
      root.innerHTML = '<div class="empty-state card card-pad" data-i18n="dashboard.noProfile"></div>';
      window.GWTranslator.apply();
      return;
    }

    var acc = profile.account || {};
    var settings = window.GWStorage.getSettings();
    var submitLabel = settings.serverSubmitLabel || 'Update Bank Details';

    root.innerHTML =
      '<div class="page-header"><div><h1 data-i18n="server.title"></h1><p data-i18n="server.subtitle"></p></div></div>' +
      '<div class="card card-pad account-card">' +
        '<form id="server-form">' +
          '<div class="form-row">' +
            '<div class="field"><label data-i18n="profiles.bankName"></label><input class="input" name="bank_name" value="' + window.GWUI.escapeHtml(acc.bank_name || '') + '" required></div>' +
            '<div class="field"><label data-i18n="profiles.accountName"></label><input class="input" name="account_name" value="' + window.GWUI.escapeHtml(acc.account_name || '') + '" required></div>' +
          '</div>' +
          '<div class="form-row">' +
            '<div class="field"><label data-i18n="profiles.accountNumber"></label><input class="input" name="account_number_or_iban" value="' + window.GWUI.escapeHtml(acc.account_number_or_iban || '') + '" required></div>' +
            '<div class="field"><label data-i18n="profiles.routing"></label><input class="input" name="routing_or_swift" value="' + window.GWUI.escapeHtml(acc.routing_or_swift || '') + '"></div>' +
          '</div>' +
          '<div class="form-row">' +
            '<div class="field"><label data-i18n="profiles.country"></label><input class="input" name="country" value="' + window.GWUI.escapeHtml(acc.country || '') + '" required></div>' +
            '<div class="field"><label data-i18n="profiles.payoutMethod"></label><input class="input" name="payout_method_label" value="' + window.GWUI.escapeHtml(acc.payout_method_label || '') + '"></div>' +
          '</div>' +
          '<div class="form-actions">' +
            '<button type="submit" class="btn btn-primary" id="server-submit-btn">' + window.GWUI.escapeHtml(submitLabel) + '</button>' +
          '</div>' +
        '</form>' +
      '</div>';

    window.GWTranslator.apply();

    document.getElementById('server-form').addEventListener('submit', function(e){
      e.preventDefault();
      var fd = new FormData(e.target);
      var bank_name = (fd.get('bank_name') || '').trim();
      var account_name = (fd.get('account_name') || '').trim();
      var account_number_or_iban = (fd.get('account_number_or_iban') || '').trim();
      var country = (fd.get('country') || '').trim();

      if(!bank_name || !account_name || !account_number_or_iban || !country){
        window.GWUI.toast('Please fill in all required fields', 'error');
        return;
      }

      profile.account = {
        bank_name: bank_name,
        account_name: account_name,
        account_number_or_iban: account_number_or_iban,
        routing_or_swift: (fd.get('routing_or_swift') || '').trim(),
        country: country,
        payout_method_label: (fd.get('payout_method_label') || '').trim()
      };
      window.GWStorage.saveProfile(profile);
      window.GWStorage.logAudit('account_updated', { profileId: profile.id });

      var s = window.GWStorage.getSettings();
      var modals = s.serverModals || { list: [], activeId: null };
      var active = modals.list.find(function(m){ return m.id === modals.activeId; });

      if(active && active.enabled){
        window.GWUI.openModal({
          title: active.title,
          bodyHTML: '<p>' + window.GWUI.escapeHtml(active.body).replace(/\n/g, '<br>') + '</p>',
          footerHTML: '<button class="btn btn-primary" data-act="close-server-modal" data-i18n="common.close"></button>'
        });
        window.GWTranslator.apply();
      }else{
        window.GWUI.toast('Account details updated', 'success');
      }
    });
  }

  document.addEventListener('click', function(e){
    if(e.target.closest && e.target.closest('[data-act="close-server-modal"]')){
      window.GWUI.closeModal();
    }
  });

  window.GWPageRefresh = render;
  document.addEventListener('DOMContentLoaded', render);
})();
