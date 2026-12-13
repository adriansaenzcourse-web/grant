/* js/dashboard.js */
(function(){

  function initials(name){
    return (name || '?').split(' ').map(function(p){ return p[0]; }).slice(0,2).join('').toUpperCase();
  }

  function statusBadge(status){
    var cls = status === 'approved' ? 'badge-approved' : (status === 'rejected' ? 'badge-rejected' : 'badge-pending');
    return '<span class="badge ' + cls + '">' + status + '</span>';
  }

  function render(){
    var root = document.getElementById('page-content');
    root.innerHTML =
      '<div class="page-header"><div>' + window.GWUI.skeletonLine(40) + '</div></div>' +
      window.GWUI.skeletonStatCards(5) +
      '<div class="card card-pad">' + window.GWUI.skeletonLine(25) + window.GWUI.skeletonBlock(160) + '</div>';

    setTimeout(actualRender, 280);
  }

  function actualRender(){
    var root = document.getElementById('page-content');
    var profile = window.GWStorage.getActiveProfile();
    var t = window.GWTranslator.t;

    if(!profile){
      root.innerHTML = '<div class="empty-state card card-pad"><p data-i18n="dashboard.noProfile"></p></div>';
      window.GWTranslator.apply();
      return;
    }

    var totals = window.GWStorage.computeTotals(profile);
    var fmt = window.GWCurrency.format;

    var recent = (profile.grants || []).slice().sort(function(a,b){
      return new Date(b.date) - new Date(a.date);
    }).slice(0,5);

    var recentRows = recent.map(function(g){
      var m = window.GWStorage.computeGrantMath(g);
      return '<tr>' +
        '<td>' + window.GWUI.escapeHtml(g.date) + '</td>' +
        '<td>' + window.GWUI.escapeHtml(g.program) + '</td>' +
        '<td>' + statusBadge(g.status) + '</td>' +
        '<td class="num" data-no-translate="true">' + fmt(m.net) + '</td>' +
        '</tr>';
    }).join('') || ('<tr><td colspan="4" class="empty-state">' + t('grants.noGrants') + '</td></tr>');

    root.innerHTML =
      '<div class="page-header">' +
        '<div><h1 data-i18n="dashboard.title"></h1><p data-i18n="dashboard.subtitle"></p></div>' +
      '</div>' +

      '<div class="card card-pad profile-summary-card" style="margin-bottom:14px;">' +
        '<div class="profile-meta">' +
          '<div class="profile-avatar">' + window.GWUI.escapeHtml(initials(profile.fullName)) + '</div>' +
          '<div>' +
            '<h2>' + window.GWUI.escapeHtml(profile.fullName) + '</h2>' +
            '<div class="sub">' + window.GWUI.escapeHtml(profile.account.bank_name || '') + ' &middot; ' + window.GWUI.escapeHtml(profile.account.country || '') + '</div>' +
          '</div>' +
        '</div>' +
        '<span class="pill">ID: ' + window.GWUI.escapeHtml(profile.id) + '</span>' +
      '</div>' +

      '<div class="stat-grid">' +
        '<div class="stat-card accent"><div class="label" data-i18n="dashboard.availableBalance"></div><div class="value" data-no-translate="true">' + fmt(totals.available) + '</div></div>' +
        '<div class="stat-card"><div class="label" data-i18n="dashboard.totalApproved"></div><div class="value" data-no-translate="true">' + fmt(totals.approvedTotal) + '</div></div>' +
        '<div class="stat-card"><div class="label" data-i18n="dashboard.totalRequested"></div><div class="value" data-no-translate="true">' + fmt(totals.requestedTotal) + '</div></div>' +
        '<div class="stat-card"><div class="label" data-i18n="dashboard.taxWithheld"></div><div class="value" data-no-translate="true">' + fmt(totals.taxWithheld) + '</div></div>' +
        '<div class="stat-card"><div class="label" data-i18n="dashboard.numberOfGrants"></div><div class="value" data-no-translate="true">' + totals.count + '</div></div>' +
      '</div>' +

      '<div class="section-title" data-i18n="dashboard.quickActions"></div>' +
      '<div class="quick-actions">' +
        '<a class="quick-action" href="grant-create.html"><span class="qa-icon">' + window.GWUI.icons.add + '</span><span class="qa-label" data-i18n="dashboard.addGrant"></span></a>' +
        '<a class="quick-action" href="grants.html"><span class="qa-icon">' + window.GWUI.icons.eye + '</span><span class="qa-label" data-i18n="dashboard.viewHistory"></span></a>' +
        '<a class="quick-action" href="withdrawal.html"><span class="qa-icon">' + window.GWUI.icons.refresh + '</span><span class="qa-label" data-i18n="dashboard.withdrawal"></span></a>' +
        '<a class="quick-action" href="server.html"><span class="qa-icon">' + window.GWUI.icons.edit + '</span><span class="qa-label" data-i18n="dashboard.serverDetails"></span></a>' +
      '</div>' +

      '<div class="card">' +
        '<div class="card-header"><h3 data-i18n="dashboard.recentGrants"></h3></div>' +
        '<div class="table-wrap" style="border:none;border-radius:0;">' +
          '<table class="gw-table">' +
            '<thead><tr><th data-i18n="grants.date"></th><th data-i18n="grants.program"></th><th data-i18n="common.status"></th><th class="num" data-i18n="grants.net"></th></tr></thead>' +
            '<tbody>' + recentRows + '</tbody>' +
          '</table>' +
        '</div>' +
      '</div>';

    window.GWTranslator.apply();
  }

  window.GWPageRefresh = render;
  document.addEventListener('DOMContentLoaded', render);
})();
