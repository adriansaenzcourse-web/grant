/* js/navigation.js - shared sidebar + topbar shell, mobile drawer, profile switcher */
(function(){

  var NAV_ITEMS = [
    { page: 'dashboard', href: 'dashboard.html', icon: 'assets/icons/dashboard.svg', key: 'nav.dashboard' },
    { page: 'profiles', href: 'profiles.html', icon: 'assets/icons/profiles.svg', key: 'nav.profiles' },
    { page: 'grants', href: 'grants.html', icon: 'assets/icons/grants.svg', key: 'nav.grants' },
    { page: 'grant-create', href: 'grant-create.html', icon: 'assets/icons/grant-create.svg', key: 'nav.grantCreate' },
    { page: 'withdrawal', href: 'withdrawal.html', icon: 'assets/icons/withdrawal.svg', key: 'nav.withdrawal' },
    { page: 'server', href: 'server.html', icon: 'assets/icons/server.svg', key: 'nav.server' },
    { page: 'settings', href: 'settings.html', icon: 'assets/icons/settings.svg', key: 'nav.settings' }
  ];

  function buildNavLinks(currentPage){
    return NAV_ITEMS.map(function(item){
      var active = item.page === currentPage ? ' is-active' : '';
      return '<a class="gw-nav-link' + active + '" href="' + item.href + '" data-page="' + item.page + '">' +
        '<img src="' + item.icon + '" alt="">' +
        '<span data-i18n="' + item.key + '"></span>' +
        '</a>';
    }).join('');
  }

  function buildProfileOptions(){
    var profiles = window.GWStorage.getProfiles();
    var activeId = window.GWStorage.getActiveProfileId();
    if(!profiles.length){
      return '<option value="">--</option>';
    }
    return profiles.map(function(p){
      var sel = p.id === activeId ? ' selected' : '';
      return '<option value="' + p.id + '"' + sel + '>' + window.GWUI.escapeHtml(p.fullName) + '</option>';
    }).join('');
  }

  function currentCurrencyBadge(){
    var code = window.GWCurrency.getActive();
    return code;
  }

  function render(){
    var currentPage = document.body.getAttribute('data-page') || '';
    var shell = document.getElementById('shell');
    if(!shell) return;

    shell.innerHTML =
      '<div class="gw-overlay" id="gw-overlay"></div>' +
      '<aside class="gw-sidebar" id="gw-sidebar">' +
        '<div class="gw-sidebar-header"><span class="gw-brand-mark">GD</span><span>Disbursement Portal</span></div>' +
        '<nav class="gw-nav">' + buildNavLinks(currentPage) + '</nav>' +
        '<div class="gw-sidebar-footer">Staff Console &middot; v1.0</div>' +
      '</aside>' +
      '<header class="gw-topbar">' +
        '<div class="gw-topbar-left">' +
          '<button class="gw-hamburger" id="gw-hamburger" aria-label="Menu"><img src="assets/icons/menu.svg" alt=""></button>' +
          '<div class="gw-brand"><span class="gw-brand-mark">GD</span><span class="gw-brand-text">Grant Disbursement</span></div>' +
        '</div>' +
        '<div class="gw-topbar-right">' +
          '<select class="select" id="gw-profile-switch" style="max-width:180px;" data-i18n-title="topbar.activeProfile" title="Active profile">' +
            buildProfileOptions() +
          '</select>' +
          '<button class="btn btn-secondary btn-sm" id="gw-currency-badge" data-i18n-title="settings.activeCurrency" title="Active currency">' + currentCurrencyBadge() + '</button>' +
          '<div class="gw-lang-toggle" style="display:flex;gap:4px;">' +
            '<button class="toggle-btn btn-sm" data-lang="en">EN</button>' +
            '<button class="toggle-btn btn-sm" data-lang="es">ES</button>' +
          '</div>' +
          '<button class="btn btn-ghost btn-icon" id="gw-refresh-btn" data-refresh data-i18n-title="topbar.refresh" title="Refresh data">' + window.GWUI.icons.refresh + '</button>' +
        '</div>' +
      '</header>';

    wireEvents();
    window.GWTranslator.apply();
  }

  function wireEvents(){
    var hamburger = document.getElementById('gw-hamburger');
    var sidebar = document.getElementById('gw-sidebar');
    var overlay = document.getElementById('gw-overlay');

    function closeDrawer(){ sidebar.classList.remove('is-open'); overlay.classList.remove('is-open'); }
    function openDrawer(){ sidebar.classList.add('is-open'); overlay.classList.add('is-open'); }

    if(hamburger){
      hamburger.addEventListener('click', function(){
        sidebar.classList.contains('is-open') ? closeDrawer() : openDrawer();
      });
    }
    if(overlay){ overlay.addEventListener('click', closeDrawer); }

    var profileSwitch = document.getElementById('gw-profile-switch');
    if(profileSwitch){
      profileSwitch.addEventListener('change', function(){
        window.GWStorage.setActiveProfileId(profileSwitch.value || null);
        window.GWUI.toast('Active profile updated', 'success');
        setTimeout(function(){ location.reload(); }, 350);
      });
    }

    var currencyBadge = document.getElementById('gw-currency-badge');
    if(currencyBadge){
      currencyBadge.addEventListener('click', function(){
        window.location.href = 'settings.html';
      });
    }

    document.querySelectorAll('.gw-lang-toggle .toggle-btn').forEach(function(btn){
      btn.addEventListener('click', function(){
        window.GWTranslator.setLang(btn.getAttribute('data-lang'));
        if(typeof window.GWPageRefresh === 'function') window.GWPageRefresh();
      });
    });

    var refreshBtn = document.getElementById('gw-refresh-btn');
    if(refreshBtn){
      refreshBtn.addEventListener('click', function(){
        if(typeof window.GWPageRefresh === 'function'){ window.GWPageRefresh(); }
        else{ location.reload(); }
        window.GWUI.toast('Refreshed', 'info');
      });
    }
  }

  window.GWNav = { init: render };
})();
