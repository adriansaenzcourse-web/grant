/* js/grants.js */
(function(){

  function statusBadge(status){
    var cls = status === 'approved' ? 'badge-approved' : (status === 'rejected' ? 'badge-rejected' : 'badge-pending');
    return '<span class="badge ' + cls + '">' + window.GWUI.escapeHtml(status) + '</span>';
  }

  function render(){
    var root = document.getElementById('page-content');
    root.innerHTML =
      '<div class="page-header"><div>' + window.GWUI.skeletonLine(40) + '</div></div>' +
      '<div class="table-wrap"><table class="gw-table"><tbody>' + window.GWUI.skeletonTableRows(5, 6) + '</tbody></table></div>';
    setTimeout(actualRender, 260);
  }

  function actualRender(){
    var root = document.getElementById('page-content');
    var t = window.GWTranslator.t;
    var profile = window.GWStorage.getActiveProfile();

    if(!profile){
      root.innerHTML = '<div class="empty-state card card-pad" data-i18n="dashboard.noProfile"></div>';
      window.GWTranslator.apply();
      return;
    }

    var fmt = window.GWCurrency.format;
    var totals = window.GWStorage.computeTotals(profile);
    var grants = (profile.grants || []).slice().sort(function(a,b){ return new Date(b.date) - new Date(a.date); });

    var rows = grants.map(function(g){
      var m = window.GWStorage.computeGrantMath(g);
      return '<tr>' +
        '<td>' + window.GWUI.escapeHtml(g.date) + '</td>' +
        '<td>' + window.GWUI.escapeHtml(g.program) + '</td>' +
        '<td>' + window.GWUI.escapeHtml(g.purpose) + '</td>' +
        '<td class="num" data-no-translate="true">' + fmt(g.requestedAmount || 0) + '</td>' +
        '<td class="num" data-no-translate="true">' + (m.isApproved ? fmt(g.approvedAmount || 0) : '&mdash;') + '</td>' +
        '<td class="num" data-no-translate="true">' + (m.isApproved ? fmt(g.fee || 0) : '&mdash;') + '</td>' +
        '<td class="num" data-no-translate="true">' + (m.isApproved ? ((g.taxRate||0)*100).toFixed(1) + '%' : '&mdash;') + '</td>' +
        '<td class="num" data-no-translate="true">' + (m.isApproved ? fmt(m.tax) : '&mdash;') + '</td>' +
        '<td class="num" data-no-translate="true">' + (m.isApproved ? fmt(m.gross) : '&mdash;') + '</td>' +
        '<td class="num" data-no-translate="true">' + (m.isApproved ? fmt(m.net) : '&mdash;') + '</td>' +
        '<td>' + statusBadge(g.status) + '</td>' +
        '<td class="table-actions">' +
          '<button class="btn btn-sm btn-ghost btn-icon" data-act="view" data-id="' + g.id + '" title="View">' + window.GWUI.icons.eye + '</button>' +
          '<button class="btn btn-sm btn-ghost btn-icon" data-act="delete" data-id="' + g.id + '" title="Delete">' + window.GWUI.icons.delete + '</button>' +
        '</td>' +
      '</tr>';
    }).join('') || ('<tr><td colspan="12" class="empty-state">' + t('grants.noGrants') + '</td></tr>');

    root.innerHTML =
      '<div class="page-header">' +
        '<div><h1 data-i18n="grants.title"></h1><p data-i18n="grants.subtitle"></p></div>' +
        '<div class="page-actions"><a href="grant-create.html" class="btn btn-primary">' + window.GWUI.icons.add + '<span data-i18n="grants.addGrant"></span></a></div>' +
      '</div>' +

      '<div class="grants-toolbar">' +
        '<div class="grants-summary">' +
          '<span data-i18n="dashboard.availableBalance"></span>: <b data-no-translate="true">' + fmt(totals.available) + '</b>' +
          '<span data-i18n="dashboard.numberOfGrants"></span>: <b data-no-translate="true">' + totals.count + '</b>' +
        '</div>' +
      '</div>' +

      '<div class="table-wrap">' +
        '<table class="gw-table">' +
          '<thead><tr>' +
            '<th data-i18n="grants.date"></th><th data-i18n="grants.program"></th><th data-i18n="grants.purpose"></th>' +
            '<th class="num" data-i18n="grants.requested"></th><th class="num" data-i18n="grants.approved"></th>' +
            '<th class="num" data-i18n="grants.fee"></th><th class="num" data-i18n="grants.taxRate"></th>' +
            '<th class="num" data-i18n="grants.tax"></th><th class="num" data-i18n="grants.gross"></th>' +
            '<th class="num" data-i18n="grants.net"></th><th data-i18n="common.status"></th><th data-i18n="common.actions"></th>' +
          '</tr></thead>' +
          '<tbody>' + rows + '</tbody>' +
        '</table>' +
      '</div>';

    window.GWTranslator.apply();
    wireEvents(profile);
  }

  function showDetail(profile, grantId){
    var g = (profile.grants || []).find(function(x){ return x.id === grantId; });
    if(!g) return;
    var m = window.GWStorage.computeGrantMath(g);
    var fmt = window.GWCurrency.format;

    var rowsHtml = [
      ['grants.program', window.GWUI.escapeHtml(g.program)],
      ['grants.purpose', window.GWUI.escapeHtml(g.purpose)],
      ['grants.date', window.GWUI.escapeHtml(g.date)],
      ['common.status', g.status],
      ['grants.requested', fmt(g.requestedAmount || 0)],
      ['grants.approved', m.isApproved ? fmt(g.approvedAmount || 0) : '—'],
      ['grants.fee', m.isApproved ? fmt(g.fee || 0) : '—'],
      ['grants.taxRate', m.isApproved ? ((g.taxRate||0)*100).toFixed(1) + '%' : '—'],
      ['grants.tax', m.isApproved ? fmt(m.tax) : '—'],
      ['grants.gross', m.isApproved ? fmt(m.gross) : '—'],
      ['grants.net', m.isApproved ? fmt(m.net) : '—']
    ];

    var body = '<div class="detail-list">' + rowsHtml.map(function(r){
      return '<div class="detail-row"><span class="k">' + window.GWTranslator.t(r[0]) + '</span><span class="v" data-no-translate="true">' + r[1] + '</span></div>';
    }).join('') + '</div>';

    window.GWUI.openModal({
      title: window.GWTranslator.t('common.details') + ' — ' + window.GWUI.escapeHtml(g.program),
      bodyHTML: body,
      footerHTML: '<button class="btn btn-secondary" data-act="close-detail" data-i18n="common.close"></button>'
    });
  }

  function wireEvents(profile){
    var root = document.getElementById('page-content');

    root.querySelectorAll('[data-act="view"]').forEach(function(btn){
      btn.addEventListener('click', function(){ showDetail(profile, btn.getAttribute('data-id')); });
    });

    root.querySelectorAll('[data-act="delete"]').forEach(function(btn){
      btn.addEventListener('click', function(){
        var id = btn.getAttribute('data-id');
        window.GWUI.confirm({
          title: 'Delete grant',
          message: window.GWTranslator.t('grants.deleteConfirm'),
          confirmText: window.GWTranslator.t('common.delete'),
          danger: true
        }).then(function(ok){
          if(!ok) return;
          window.GWStorage.deleteGrant(profile.id, id);
          window.GWStorage.logAudit('grant_deleted', { profileId: profile.id, grantId: id });
          window.GWUI.toast('Grant deleted', 'success');
          actualRender();
        });
      });
    });
  }

  document.addEventListener('click', function(e){
    if(e.target.closest && e.target.closest('[data-act="close-detail"]')){
      window.GWUI.closeModal();
    }
  });

  window.GWPageRefresh = render;
  document.addEventListener('DOMContentLoaded', render);
})();
