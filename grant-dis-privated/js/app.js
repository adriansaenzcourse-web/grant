/* js/app.js - bootstraps every page: seed data, render shell, translations, active profile guard */
(function(){

  var PAGES_REQUIRING_PROFILE = ['dashboard', 'grants', 'grant-create', 'withdrawal', 'server'];

  function guardActiveProfile(){
    var page = document.body.getAttribute('data-page') || '';
    if(PAGES_REQUIRING_PROFILE.indexOf(page) === -1) return true;

    var profile = window.GWStorage.getActiveProfile();
    if(!profile){
      window.GWUI.toast('No active profile selected. Redirecting to Profiles...', 'error', 2200);
      setTimeout(function(){ window.location.href = 'profiles.html'; }, 900);
      return false;
    }
    return true;
  }

  function init(){
    window.GWStorage.seed();
    window.GWNav.init();
    window.GWTranslator.apply(window.GWTranslator.getLang());
    guardActiveProfile();
  }

  if(document.readyState === 'loading'){
    document.addEventListener('DOMContentLoaded', init);
  }else{
    init();
  }

  window.GWApp = { guardActiveProfile: guardActiveProfile };
})();
