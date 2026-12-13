/* js/translator.js - applies translations from GW_I18N using data-i18n attributes */
(function(){

  function getLang(){
    var s = window.GWStorage ? window.GWStorage.getSettings() : null;
    return (s && s.language) ? s.language : 'en';
  }

  function setLang(lang){
    var s = window.GWStorage.getSettings();
    s.language = lang;
    window.GWStorage.saveSettings(s);
    apply(lang);
  }

  function t(key){
    var lang = getLang();
    var dict = window.GW_I18N[lang] || window.GW_I18N.en;
    return dict[key] || (window.GW_I18N.en[key]) || key;
  }

  function apply(lang){
    lang = lang || getLang();
    document.documentElement.setAttribute('lang', lang);
    var dict = window.GW_I18N[lang] || window.GW_I18N.en;

    document.querySelectorAll('[data-i18n]').forEach(function(el){
      var key = el.getAttribute('data-i18n');
      if(dict[key] !== undefined){ el.textContent = dict[key]; }
    });
    document.querySelectorAll('[data-i18n-placeholder]').forEach(function(el){
      var key = el.getAttribute('data-i18n-placeholder');
      if(dict[key] !== undefined){ el.setAttribute('placeholder', dict[key]); }
    });
    document.querySelectorAll('[data-i18n-title]').forEach(function(el){
      var key = el.getAttribute('data-i18n-title');
      if(dict[key] !== undefined){ el.setAttribute('title', dict[key]); }
    });

    document.querySelectorAll('.gw-lang-toggle .toggle-btn').forEach(function(btn){
      btn.classList.toggle('is-active', btn.getAttribute('data-lang') === lang);
    });
  }

  window.GWTranslator = { getLang: getLang, setLang: setLang, apply: apply, t: t };
})();
