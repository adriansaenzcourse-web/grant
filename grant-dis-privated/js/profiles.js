/* js/profiles.js */
(function(){

  var editingId = null;

  function skeleton(){
    var root = document.getElementById('page-content');
    root.innerHTML = '<div class="card card-pad">' + window.GWUI.skeletonLine(30) + window.GWUI.skeletonBlock(160) + '</div>';
  }

  function render(){
    var root = document.getElementById('page-content');
    root.innerHTML = '<div class="card card-pad">' + window.GWUI.skeletonLine(30) + window.GWUI.skeletonBlock(200) + '</div>';
    setTimeout(actualRender, 240);
  }

  function fieldTpl(id, labelKey, name, value, required, placeholder){
    return '<div class="field">' +
      '<label for="' + id + '" data-i18n="' + labelKey + '"></label>' +
      '<input class="input" id="' + id + '" name="' + name + '" value="' + window.GWUI.escapeHtml(value || '') + '"' + (required ? ' required' : '') + (placeholder ? ' placeholder="' + window.GWUI.escapeHtml(placeholder) + '"' : '') + '>' +
      '</div>';
  }

  function actualRender(){
    var root = document.getElementById('page-content');
    var t = window.GWTranslator.t;
    var profiles = window.GWStorage.getProfiles();
    var activeId = window.GWStorage.getActiveProfileId();

    var rows = profiles.map(function(p){
      var totals = window.GWStorage.computeTotals(p);
      var isActive = p.id === activeId;
      return '<tr' + (isActive ? ' style="background:var(--color-primary-light);"' : '') + '>' +
        '<td>' + window.GWUI.escapeHtml(p.fullName) + (isActive ? ' <span class="badge badge-approved" data-i18n="profiles.active"></span>' : '') + '</td>' +
        '<td>' + window.GWUI.escapeHtml(p.account.bank_name || '') + '</td>' +
        '<td class="num" data-no-translate="true">' + totals.count + '</td>' +
        '<td class="table-actions">' +
          (!isActive ? '<button class="btn btn-sm btn-secondary" data-act="activate" data-id="' + p.id + '" data-i18n="profiles.setActive"></button>' : '') +
          '<button class="btn btn-sm btn-ghost btn-icon" data-act="edit" data-id="' + p.id + '" title="Edit">' + window.GWUI.icons.edit + '</button>' +
          '<button class="btn btn-sm btn-ghost btn-icon" data-act="delete" data-id="' + p.id + '" title="Delete">' + window.GWUI.icons.delete + '</button>' +
        '</td>' +
      '</tr>';
    }).join('') || '<tr><td colspan="4" class="empty-state" data-i18n="common.noData"></td></tr>';

    var editing = editingId ? window.GWStorage.getProfile(editingId) : null;
    var acc = editing ? editing.account : {};

    root.innerHTML =
      '<div class="page-header"><div><h1 data-i18n="profiles.title"></h1><p data-i18n="profiles.subtitle"></p></div></div>' +

      '<div class="card profiles-list-card">' +
        '<div class="card-header"><h3 data-i18n="profiles.existing"></h3></div>' +
        '<div class="table-wrap" style="border:none;border-radius:0;">' +
          '<table class="gw-table">' +
            '<thead><tr><th data-i18n="profiles.fullName"></th><th data-i18n="profiles.bankName"></th><th data-i18n="profiles.grantsCount"></th><th data-i18n="common.actions"></th></tr></thead>' +
            '<tbody>' + rows + '</tbody>' +
          '</table>' +
        '</div>' +
      '</div>' +

      '<div class="card card-pad form-card">' +
        '<div class="form-section-title">' + (editing ? t('common.edit') + ': ' + window.GWUI.escapeHtml(editing.fullName) : '') + '<span data-i18n="profiles.createNew"></span></div>' +
        '<form id="profile-form">' +
          fieldTpl('f-name', 'profiles.fullName', 'fullName', editing ? editing.fullName : '', true) +
          '<div class="divider"></div>' +
          '<div class="form-section-title" data-i18n="profiles.accountDetails"></div>' +
          '<div class="form-row">' +
            fieldTpl('f-bank', 'profiles.bankName', 'bank_name', acc.bank_name, true) +
            fieldTpl('f-accname', 'profiles.accountName', 'account_name', acc.account_name, true) +
          '</div>' +
          '<div class="form-row">' +
            fieldTpl('f-accnum', 'profiles.accountNumber', 'account_number_or_iban', acc.account_number_or_iban, true) +
            fieldTpl('f-routing', 'profiles.routing', 'routing_or_swift', acc.routing_or_swift, false) +
          '</div>' +
          '<div class="form-row">' +
            fieldTpl('f-country', 'profiles.country', 'country', acc.country, true) +
            fieldTpl('f-payout', 'profiles.payoutMethod', 'payout_method_label', acc.payout_method_label, false) +
          '</div>' +
          '<div class="form-actions">' +
            (editing ? '<button type="button" class="btn btn-secondary" id="cancel-edit" data-i18n="common.cancel"></button>' : '') +
            '<button type="submit" class="btn btn-primary" data-i18n="common.save"></button>' +
          '</div>' +
        '</form>' +
      '</div>';

    window.GWTranslator.apply();
    wireEvents();
  }

  function wireEvents(){
    var root = document.getElementById('page-content');

    root.querySelectorAll('[data-act="activate"]').forEach(function(btn){
      btn.addEventListener('click', function(){
        window.GWStorage.setActiveProfileId(btn.getAttribute('data-id'));
        window.GWUI.toast('Active profile updated', 'success');
        setTimeout(function(){ location.reload(); }, 300);
      });
    });

    root.querySelectorAll('[data-act="edit"]').forEach(function(btn){
      btn.addEventListener('click', function(){
        editingId = btn.getAttribute('data-id');
        actualRender();
        window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
      });
    });

    root.querySelectorAll('[data-act="delete"]').forEach(function(btn){
      btn.addEventListener('click', function(){
        var id = btn.getAttribute('data-id');
        window.GWUI.confirm({
          title: 'Delete profile',
          message: window.GWTranslator.t('profiles.deleteConfirm'),
          confirmText: window.GWTranslator.t('common.delete'),
          danger: true
        }).then(function(ok){
          if(!ok) return;
          window.GWStorage.deleteProfile(id);
          window.GWStorage.logAudit('profile_deleted', { profileId: id });
          window.GWUI.toast('Profile deleted', 'success');
          editingId = null;
          actualRender();
        });
      });
    });

    var cancelBtn = document.getElementById('cancel-edit');
    if(cancelBtn){
      cancelBtn.addEventListener('click', function(){ editingId = null; actualRender(); });
    }

    var form = document.getElementById('profile-form');
    form.addEventListener('submit', function(e){
      e.preventDefault();
      var fd = new FormData(form);
      var fullName = (fd.get('fullName') || '').trim();
      var bank_name = (fd.get('bank_name') || '').trim();
      var account_name = (fd.get('account_name') || '').trim();
      var account_number_or_iban = (fd.get('account_number_or_iban') || '').trim();
      var country = (fd.get('country') || '').trim();

      if(!fullName || !bank_name || !account_name || !account_number_or_iban || !country){
        window.GWUI.toast('Please fill in all required fields', 'error');
        return;
      }

      var account = {
        bank_name: bank_name,
        account_name: account_name,
        account_number_or_iban: account_number_or_iban,
        routing_or_swift: (fd.get('routing_or_swift') || '').trim(),
        country: country,
        payout_method_label: (fd.get('payout_method_label') || '').trim()
      };

      if(editingId){
        var profile = window.GWStorage.getProfile(editingId);
        profile.fullName = fullName;
        profile.account = account;
        window.GWStorage.saveProfile(profile);
        window.GWStorage.logAudit('profile_updated', { profileId: profile.id });
        window.GWUI.toast('Profile updated', 'success');
        editingId = null;
      }else{
        var newProfile = {
          id: window.GWStorage.uid('p'),
          fullName: fullName,
          createdAt: Date.now(),
          account: account,
          grants: []
        };
        window.GWStorage.saveProfile(newProfile);
        window.GWStorage.logAudit('profile_created', { profileId: newProfile.id });
        if(!window.GWStorage.getActiveProfileId()){
          window.GWStorage.setActiveProfileId(newProfile.id);
        }
        window.GWUI.toast('Profile created', 'success');
      }
      actualRender();
    });
  }

  window.GWPageRefresh = render;
  document.addEventListener('DOMContentLoaded', render);
})();
