/* js/withdrawal.js */
(function(){

  function render(){
    var root = document.getElementById('page-content');
    root.innerHTML = '<div class="card card-pad">' + window.GWUI.skeletonLine(30) + window.GWUI.skeletonBlock(200) + '</div>';
    setTimeout(actualRender, 240);
  }

  function actualRender(){
    var root = document.getElementById('page-content');
    var profile = window.GWStorage.getActiveProfile();

    if(!profile){
      root.innerHTML = '<div class="empty-state card card-pad" data-i18n="dashboard.noProfile"></div>';
      window.GWTranslator.apply();
      return;
    }

    var totals = window.GWStorage.computeTotals(profile);
    var fmt = window.GWCurrency.format;
    var acc = profile.account;

    root.innerHTML =
      '<div class="page-header"><div><h1 data-i18n="withdrawal.title"></h1><p data-i18n="withdrawal.subtitle"></p></div></div>' +

      '<div class="notice-box">' + window.GWUI.icons.info + '<span data-i18n="withdrawal.notice"></span></div>' +

      '<div class="balance-strip">' +
        '<span class="label" data-i18n="dashboard.availableBalance"></span>' +
        '<span class="amount" data-no-translate="true">' + fmt(totals.available) + '</span>' +
      '</div>' +

      '<div class="card account-card">' +
        '<div class="card-header"><h3 data-i18n="withdrawal.accountDetails"></h3></div>' +
        '<div class="card-pad">' +
          '<div class="detail-list">' +
            '<div class="detail-row"><span class="k" data-i18n="profiles.bankName"></span><span class="v">' + window.GWUI.escapeHtml(acc.bank_name || '—') + '</span></div>' +
            '<div class="detail-row"><span class="k" data-i18n="profiles.accountName"></span><span class="v">' + window.GWUI.escapeHtml(acc.account_name || '—') + '</span></div>' +
            '<div class="detail-row"><span class="k" data-i18n="profiles.accountNumber"></span><span class="v">' + window.GWUI.escapeHtml(acc.account_number_or_iban || '—') + '</span></div>' +
            '<div class="detail-row"><span class="k" data-i18n="profiles.routing"></span><span class="v">' + window.GWUI.escapeHtml(acc.routing_or_swift || '—') + '</span></div>' +
            '<div class="detail-row"><span class="k" data-i18n="profiles.country"></span><span class="v">' + window.GWUI.escapeHtml(acc.country || '—') + '</span></div>' +
            '<div class="detail-row"><span class="k" data-i18n="profiles.payoutMethod"></span><span class="v">' + window.GWUI.escapeHtml(acc.payout_method_label || '—') + '</span></div>' +
          '</div>' +
        '</div>' +
      '</div>' +

      '<div style="margin-top:16px;">' +
        '<button class="btn btn-primary" id="withdraw-btn" data-i18n="withdrawal.withdrawBtn"></button>' +
      '</div>';

    window.GWTranslator.apply();
    document.getElementById('withdraw-btn').addEventListener('click', function(){ onWithdraw(profile); });
  }

  function onWithdraw(profile){
    window.GWStorage.logAudit('withdrawal_initiated', { profileId: profile.id });
    var settings = window.GWStorage.getSettings();
    var modals = settings.withdrawalModals || { list: [], activeId: null };
    var active = modals.list.find(function(m){ return m.id === modals.activeId; });

    if(active && active.enabled){
      window.GWUI.openModal({
        title: active.title,
        bodyHTML: '<p>' + window.GWUI.escapeHtml(active.body).replace(/\n/g, '<br>') + '</p>',
        footerHTML: '<button class="btn btn-primary" data-act="close-withdraw-modal" data-i18n="common.close"></button>'
      });
      window.GWTranslator.apply();
    }else{
      window.GWUI.toast('Withdrawal request submitted', 'success');
    }
  }

  document.addEventListener('click', function(e){
    if(e.target.closest && e.target.closest('[data-act="close-withdraw-modal"]')){
      window.GWUI.closeModal();
    }
  });

  window.GWPageRefresh = render;
  document.addEventListener('DOMContentLoaded', render);
})();
