/* js/grant-create.js */
(function(){

  function render(){
    var root = document.getElementById('page-content');
    root.innerHTML = '<div class="card card-pad">' + window.GWUI.skeletonLine(30) + window.GWUI.skeletonBlock(260) + '</div>';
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

    root.innerHTML =
      '<div class="page-header"><div><h1 data-i18n="grantCreate.title"></h1><p data-i18n="grantCreate.subtitle"></p></div></div>' +
      '<div class="card card-pad form-card">' +
        '<form id="grant-form">' +
          '<div class="form-row">' +
            '<div class="field"><label data-i18n="grantCreate.program"></label><input class="input" name="program" required></div>' +
            '<div class="field"><label data-i18n="grantCreate.purpose"></label><input class="input" name="purpose" required></div>' +
          '</div>' +
          '<div class="form-row">' +
            '<div class="field"><label data-i18n="grantCreate.date"></label><input class="input" type="date" name="date" required></div>' +
            '<div class="field"><label data-i18n="grantCreate.requestedAmount"></label><input class="input" type="number" min="0" step="0.01" name="requestedAmount" required></div>' +
          '</div>' +

          '<div class="checkbox-row" style="margin-bottom:10px;">' +
            '<input type="checkbox" id="approved-toggle" name="approved">' +
            '<label for="approved-toggle" data-i18n="grantCreate.markApproved"></label>' +
          '</div>' +

          '<fieldset class="approved-fields" id="approved-fields" disabled>' +
            '<legend data-i18n="grants.approved"></legend>' +
            '<div class="form-row-3">' +
              '<div class="field"><label data-i18n="grantCreate.approvedAmount"></label><input class="input" type="number" min="0" step="0.01" name="approvedAmount"></div>' +
              '<div class="field"><label data-i18n="grantCreate.fee"></label><input class="input" type="number" min="0" step="0.01" name="fee" value="0"></div>' +
              '<div class="field"><label data-i18n="grantCreate.taxRatePct"></label><input class="input" type="number" min="0" max="100" step="0.1" name="taxRatePct" value="0"></div>' +
            '</div>' +
          '</fieldset>' +

          '<div class="field" id="status-field">' +
            '<label data-i18n="grantCreate.statusIfNotApproved"></label>' +
            '<select class="select" name="statusIfNotApproved">' +
              '<option value="pending">Pending</option>' +
              '<option value="rejected">Rejected</option>' +
            '</select>' +
          '</div>' +

          '<div class="form-actions">' +
            '<a href="grants.html" class="btn btn-secondary" data-i18n="grantCreate.cancel"></a>' +
            '<button type="submit" class="btn btn-primary" data-i18n="grantCreate.submit"></button>' +
          '</div>' +
        '</form>' +
      '</div>';

    window.GWTranslator.apply();
    wireEvents(profile);
  }

  function wireEvents(profile){
    var toggle = document.getElementById('approved-toggle');
    var fields = document.getElementById('approved-fields');
    var statusField = document.getElementById('status-field');

    toggle.addEventListener('change', function(){
      fields.disabled = !toggle.checked;
      statusField.style.display = toggle.checked ? 'none' : '';
    });

    var form = document.getElementById('grant-form');
    form.addEventListener('submit', function(e){
      e.preventDefault();
      var fd = new FormData(form);
      var program = (fd.get('program') || '').trim();
      var purpose = (fd.get('purpose') || '').trim();
      var date = fd.get('date');
      var requestedAmount = parseFloat(fd.get('requestedAmount'));
      var isApproved = !!fd.get('approved');

      if(!program || !purpose || !date || isNaN(requestedAmount) || requestedAmount < 0){
        window.GWUI.toast('Please complete all required fields correctly', 'error');
        return;
      }

      var grant = {
        program: program,
        purpose: purpose,
        date: date,
        requestedAmount: requestedAmount,
        approved: isApproved,
        approvedAmount: null,
        fee: 0,
        taxRate: 0,
        status: isApproved ? 'approved' : (fd.get('statusIfNotApproved') || 'pending')
      };

      if(isApproved){
        var approvedAmount = parseFloat(fd.get('approvedAmount'));
        if(isNaN(approvedAmount) || approvedAmount < 0){
          window.GWUI.toast('Approved amount is required when marked as approved', 'error');
          return;
        }
        grant.approvedAmount = approvedAmount;
        grant.fee = parseFloat(fd.get('fee')) || 0;
        grant.taxRate = (parseFloat(fd.get('taxRatePct')) || 0) / 100;
      }

      window.GWStorage.addGrant(profile.id, grant);
      window.GWStorage.logAudit('grant_added', { profileId: profile.id, program: program });
      window.GWUI.toast('Grant saved', 'success');
      setTimeout(function(){ window.location.href = 'grants.html'; }, 500);
    });
  }

  window.GWPageRefresh = render;
  document.addEventListener('DOMContentLoaded', render);
})();
